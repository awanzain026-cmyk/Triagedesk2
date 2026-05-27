# TriageDesk Frontend - OpenCode Implementation

## Overview

This guide shows how to build and develop the frontend using OpenCode's local-first development model, MCP servers for component management, and multi-agent patterns for feature development.

---

## Project Setup with OpenCode

### Directory Structure
```
frontend/
├── .opencode/
│   ├── agents.yml
│   ├── config.yml
│   ├── environment.yml
│   └── skills.yml
├── opencode.json
├── src/
│   ├── components/
│   │   ├── Chat/
│   │   │   ├── ChatPanel.tsx
│   │   │   ├── MessageList.tsx
│   │   │   ├── Message.tsx
│   │   │   ├── InputArea.tsx
│   │   │   └── __tests__/
│   │   ├── Session/
│   │   │   ├── SessionInfo.tsx
│   │   │   ├── SessionHistory.tsx
│   │   │   └── SessionProvider.tsx
│   │   ├── Layout/
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── MainLayout.tsx
│   │   └── Common/
│   │       ├── LoadingSpinner.tsx
│   │       ├── ErrorBoundary.tsx
│   │       └── Button.tsx
│   ├── hooks/
│   │   ├── useChat.ts
│   │   ├── useSession.ts
│   │   ├── useWebSocket.ts
│   │   └── useApi.ts
│   ├── services/
│   │   ├── api.ts
│   │   ├── storage.ts
│   │   └── analytics.ts
│   ├── store/
│   │   ├── index.ts
│   │   ├── actions.ts
│   │   └── reducers.ts
│   ├── context/
│   │   ├── SessionContext.tsx
│   │   └── ThemeContext.tsx
│   ├── types/
│   │   ├── index.ts
│   │   ├── message.ts
│   │   └── session.ts
│   ├── styles/
│   │   ├── globals.css
│   │   ├── variables.css
│   │   └── responsive.css
│   └── App.tsx
├── public/
├── tests/
├── package.json
├── tsconfig.json
├── vite.config.ts
└── .env.example
```

### OpenCode Configuration
```json
{
  "name": "triagedesk-frontend",
  "version": "1.0.0",
  "type": "frontend",
  "runtime": "node:18",
  "framework": "react",
  "language": "typescript",
  "entrypoint": "npm run dev",
  "agents": {
    "ui_agent": {
      "type": "single-agent",
      "role": "Builds UI components",
      "tools": [
        "create_component",
        "manage_state",
        "handle_events",
        "style_component"
      ]
    },
    "feature_agent": {
      "type": "multi-agent",
      "role": "Implements complete features",
      "tools": [
        "create_components",
        "integrate_api",
        "add_tests",
        "update_types"
      ]
    }
  },
  "mcp_servers": {
    "component_mcp": {
      "type": "file_system",
      "path": "src/components",
      "tools": ["list_components", "create_component", "update_component"]
    },
    "api_mcp": {
      "type": "http",
      "url": "http://localhost:8000/api/v1",
      "tools": ["call_endpoint", "get_schema"]
    }
  },
  "environment": {
    "VITE_API_URL": "http://localhost:8000/api/v1",
    "VITE_WS_URL": "ws://localhost:8000/ws",
    "VITE_APP_NAME": "TriageDesk",
    "NODE_ENV": "development"
  }
}
```

---

## Component Development with OpenCode

### React Component Template
```typescript
// File: src/components/Chat/ChatPanel.tsx

import React, { useState, useRef, useEffect } from 'react';
import { useChat } from '../../hooks/useChat';
import { useSession } from '../../hooks/useSession';
import MessageList from './MessageList';
import InputArea from './InputArea';
import './ChatPanel.css';

interface ChatPanelProps {
  sessionId: string;
}

export const ChatPanel: React.FC<ChatPanelProps> = ({ sessionId }) => {
  const { messages, sendMessage, loading } = useChat(sessionId);
  const { session, updateContext } = useSession(sessionId);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (text: string) => {
    await sendMessage(text);
    updateContext({ lastMessage: text });
  };

  return (
    <div className="chat-panel" role="main">
      <div className="messages-container" role="region" aria-live="polite">
        <MessageList messages={messages} />
        {loading && <div className="loading-indicator">Processing...</div>}
        <div ref={messagesEndRef} />
      </div>
      
      <InputArea
        onSendMessage={handleSendMessage}
        disabled={loading}
        placeholder="Type your message..."
      />
    </div>
  );
};

export default ChatPanel;
```

---

## Hook Development

### useChat Hook
```typescript
// File: src/hooks/useChat.ts

import { useState, useEffect, useCallback } from 'react';
import { useWebSocket } from './useWebSocket';
import { chatAPI } from '../services/api';
import { Message } from '../types/message';

interface UseChatOptions {
  autoScroll?: boolean;
  maxMessages?: number;
}

export const useChat = (sessionId: string, options: UseChatOptions = {}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const { connected, sendMessage: sendWebSocketMessage } = useWebSocket(sessionId);

  // Load initial messages
  useEffect(() => {
    const loadMessages = async () => {
      try {
        const response = await chatAPI.getSession(sessionId);
        setMessages(response.data.conversation_history || []);
      } catch (error) {
        console.error('Failed to load messages:', error);
      }
    };

    loadMessages();
  }, [sessionId]);

  const sendMessage = useCallback(async (text: string) => {
    // Add optimistic message
    const userMessage: Message = {
      id: `msg-${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
      agentResponded: false
    };

    setMessages(prev => [...prev, userMessage]);
    setLoading(true);

    try {
      if (connected) {
        // Use WebSocket for streaming
        sendWebSocketMessage(text);
      } else {
        // Fall back to REST API
        const response = await chatAPI.sendMessage(sessionId, text);
        
        const assistantMessage: Message = {
          id: response.data.message_id || `msg-${Date.now()}`,
          role: 'assistant',
          content: response.data.message,
          timestamp: new Date().toISOString(),
          agent: response.data.agent
        };

        setMessages(prev => [...prev, assistantMessage]);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      // Remove optimistic message on error
      setMessages(prev => prev.filter(m => m.id !== userMessage.id));
    } finally {
      setLoading(false);
    }
  }, [sessionId, connected, sendWebSocketMessage]);

  return {
    messages,
    sendMessage,
    loading,
    connected
  };
};
```

### useWebSocket Hook
```typescript
// File: src/hooks/useWebSocket.ts

import { useState, useEffect, useRef, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { addMessageChunk, setStreaming } from '../store/actions';

export const useWebSocket = (sessionId: string) => {
  const [connected, setConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectAttemptsRef = useRef(0);
  const dispatch = useDispatch();

  useEffect(() => {
    const connect = () => {
      const wsUrl = `${import.meta.env.VITE_WS_URL}/${sessionId}`;
      const ws = new WebSocket(wsUrl);

      ws.onopen = () => {
        console.log('WebSocket connected');
        setConnected(true);
        reconnectAttemptsRef.current = 0;
      };

      ws.onmessage = (event) => {
        const chunk = JSON.parse(event.data);

        if (chunk.type === 'status') {
          dispatch(setStreaming(true));
        } else if (chunk.type === 'chunk') {
          dispatch(addMessageChunk(chunk.data));
        } else if (chunk.type === 'done') {
          dispatch(setStreaming(false));
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnected(false);
      };

      ws.onclose = () => {
        setConnected(false);
        // Exponential backoff reconnection
        if (reconnectAttemptsRef.current < 5) {
          const delay = 1000 * Math.pow(2, reconnectAttemptsRef.current);
          setTimeout(() => {
            reconnectAttemptsRef.current++;
            connect();
          }, delay);
        }
      };

      wsRef.current = ws;
    };

    connect();

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [sessionId, dispatch]);

  const sendMessage = useCallback((message: string) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ message }));
    }
  }, []);

  return { connected, sendMessage };
};
```

---

## State Management

### Redux Store
```typescript
// File: src/store/index.ts

import { createSlice, configureStore } from '@reduxjs/toolkit';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  agent?: string;
  timestamp: string;
}

interface SessionState {
  id: string | null;
  customerId: string | null;
  messages: Message[];
  loading: boolean;
  streaming: boolean;
  error: string | null;
}

const initialState: SessionState = {
  id: null,
  customerId: null,
  messages: [],
  loading: false,
  streaming: false,
  error: null
};

const sessionSlice = createSlice({
  name: 'session',
  initialState,
  reducers: {
    setSession: (state, action) => {
      state.id = action.payload.id;
      state.customerId = action.payload.customerId;
    },
    addMessage: (state, action) => {
      state.messages.push(action.payload);
    },
    addMessageChunk: (state, action) => {
      const lastMessage = state.messages[state.messages.length - 1];
      if (lastMessage && lastMessage.role === 'assistant') {
        lastMessage.content += action.payload;
      }
    },
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setStreaming: (state, action) => {
      state.streaming = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    }
  }
});

export const store = configureStore({
  reducer: {
    session: sessionSlice.reducer
  }
});

export const {
  setSession,
  addMessage,
  addMessageChunk,
  setLoading,
  setStreaming,
  setError
} = sessionSlice.actions;

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
```

---

## API Service Layer

### API Client
```typescript
// File: src/services/api.ts

import axios, { AxiosInstance } from 'axios';

class ChatAPIClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_URL,
      timeout: 30000
    });

    // Add auth interceptor
    this.client.interceptors.request.use(config => {
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      return config;
    });

    // Add error interceptor
    this.client.interceptors.response.use(
      response => response,
      error => {
        if (error.response?.status === 401) {
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  async sendMessage(sessionId: string, text: string) {
    return this.client.post('/chat', {
      text,
      session_id: sessionId
    });
  }

  async getSession(sessionId: string) {
    return this.client.get(`/session/${sessionId}`);
  }

  async submitFeedback(sessionId: string, feedback: object) {
    return this.client.post(`/session/${sessionId}/feedback`, feedback);
  }

  async exportSession(sessionId: string) {
    return this.client.get(`/session/${sessionId}/export`, {
      responseType: 'blob'
    });
  }
}

export const chatAPI = new ChatAPIClient();
```

---

## Testing with OpenCode

### Component Tests
```typescript
// File: src/components/Chat/__tests__/ChatPanel.test.tsx

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { store } from '../../../store';
import ChatPanel from '../ChatPanel';
import * as useChat from '../../../hooks/useChat';

describe('ChatPanel', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders chat panel', () => {
    jest.spyOn(useChat, 'useChat').mockReturnValue({
      messages: [],
      sendMessage: jest.fn(),
      loading: false,
      connected: true
    });

    render(
      <Provider store={store}>
        <ChatPanel sessionId="test-123" />
      </Provider>
    );

    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('sends message on submit', async () => {
    const sendMessage = jest.fn();
    jest.spyOn(useChat, 'useChat').mockReturnValue({
      messages: [],
      sendMessage,
      loading: false,
      connected: true
    });

    render(
      <Provider store={store}>
        <ChatPanel sessionId="test-123" />
      </Provider>
    );

    const input = screen.getByPlaceholderText(/message/i);
    const sendButton = screen.getByRole('button', { name: /send/i });

    fireEvent.change(input, { target: { value: 'Test message' } });
    fireEvent.click(sendButton);

    await waitFor(() => {
      expect(sendMessage).toHaveBeenCalledWith('Test message');
    });
  });

  it('displays messages', () => {
    const mockMessages = [
      {
        id: '1',
        role: 'user' as const,
        content: 'Hello',
        timestamp: new Date().toISOString()
      },
      {
        id: '2',
        role: 'assistant' as const,
        content: 'Hi there',
        timestamp: new Date().toISOString(),
        agent: 'Triage'
      }
    ];

    jest.spyOn(useChat, 'useChat').mockReturnValue({
      messages: mockMessages,
      sendMessage: jest.fn(),
      loading: false,
      connected: true
    });

    render(
      <Provider store={store}>
        <ChatPanel sessionId="test-123" />
      </Provider>
    );

    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(screen.getByText('Hi there')).toBeInTheDocument();
  });
});
```

---

## Styling Strategy

### CSS Modules with Responsive Design
```css
/* File: src/components/Chat/ChatPanel.css */

.chat-panel {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--bg-primary);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  scroll-behavior: smooth;
}

.loading-indicator {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  color: var(--text-secondary);
}

.loading-indicator::after {
  content: '';
  width: 1rem;
  height: 1rem;
  margin-left: 0.5rem;
  border: 2px solid var(--border);
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Responsive */
@media (max-width: 768px) {
  .chat-panel {
    height: auto;
    min-height: 400px;
  }

  .messages-container {
    max-height: 50vh;
  }
}
```

---

## TypeScript Types

### Type Definitions
```typescript
// File: src/types/index.ts

export type MessageRole = 'user' | 'assistant' | 'system';
export type SessionStatus = 'active' | 'escalated' | 'resolved' | 'archived';

export interface Message {
  id: string;
  role: MessageRole;
  content: string;
  agent?: string;
  timestamp: string;
  agentResponded?: boolean;
  sentiment?: number;
  metadata?: Record<string, any>;
}

export interface Session {
  id: string;
  customerId: string;
  orderId?: string;
  status: SessionStatus;
  createdAt: string;
  lastActivity: string;
  messages: Message[];
  context: Record<string, any>;
}

export interface ChatAPIResponse {
  sessionId: string;
  status: string;
  message: string;
  nextSteps?: string[];
  requiresEscalation: boolean;
}

export interface WebSocketChunk {
  type: 'status' | 'chunk' | 'done' | 'error';
  data?: any;
}
```

---

## Environment Configuration

### .env.example
```bash
# API Configuration
VITE_API_URL=http://localhost:8000/api/v1
VITE_WS_URL=ws://localhost:8000/ws

# Application
VITE_APP_NAME=TriageDesk
VITE_APP_VERSION=1.0.0

# Feature Flags
VITE_ENABLE_DEBUG=false
VITE_ENABLE_ANALYTICS=true

# Third-party Services
VITE_SENTRY_DSN=
VITE_GA_ID=

# Custom Endpoint
VITE_AI_ENDPOINT=https://sodeom.com/apis/ai
```

---

## Build & Development

### Vite Configuration
```typescript
// File: vite.config.ts

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        rewrite: (path) => path
      }
    }
  },
  
  build: {
    target: 'esnext',
    minify: 'terser',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor': ['react', 'react-dom'],
          'redux': ['@reduxjs/toolkit', 'react-redux']
        }
      }
    }
  }
});
```

---

## Performance Optimization

### Code Splitting
```typescript
// File: src/App.tsx

import React, { Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

const ChatView = React.lazy(() => import('./views/ChatView'));
const SettingsView = React.lazy(() => import('./views/SettingsView'));
const HistoryView = React.lazy(() => import('./views/HistoryView'));

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<LoadingSpinner />}>
        <Routes>
          <Route path="/" element={<ChatView />} />
          <Route path="/settings" element={<SettingsView />} />
          <Route path="/history" element={<HistoryView />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
```

---

## OpenCode Workflow

### Workflow: Add New Feature
```
1. Command: "Add session history sidebar with saved sessions"
2. OpenCode creates:
   - components/Session/SessionHistory.tsx
   - hooks/useSessionHistory.ts
   - tests for both
   - Type definitions
   - CSS module
3. Integrates into main layout
4. Updates Redux store
5. Adds tests (100% coverage)
6. Runs: npm run test && npm run build
```

### Workflow: Debug Issue
```
1. npm run dev (starts development server)
2. Component fails to render
3. OpenCode analyzes:
   - Component code
   - Redux state
   - API responses
   - Error logs
4. Suggests fix with explanation
5. Auto-applies fix
6. Tests pass
```

---

## Version & Status

- **Version**: 1.0.0
- **Last Updated**: May 21, 2026
- **Status**: Production Ready
- **Backend API**: http://localhost:8000/api/v1
- **Custom Endpoint**: https://sodeom.com/apis/ai
