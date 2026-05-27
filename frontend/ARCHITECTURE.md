# TriageDesk Frontend Architecture

## Overview

The frontend provides a real-time, responsive customer support interface that communicates with the backend orchestration system. It handles session management, streaming responses, and context-aware UI updates.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│              User Interface Layer                            │
│   (React Components, State Management, Styling)            │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│              Application Layer                              │
│  (Context API/Redux, Hooks, Custom Hooks)                 │
└──────────────────────────┬──────────────────────────────────┘
                           │
    ┌──────────┬───────────┼───────────┬──────────┐
    │          │           │           │          │
┌───▼──┐  ┌───▼───┐  ┌───▼────┐ ┌───▼──┐  ┌────▼────┐
│Chat  │  │Session│  │Message │ │Form  │  │Real-    │
│Panel │  │Mgmt   │  │List    │ │Comp. │  │time     │
└──┬───┘  └───┬───┘  └───┬────┘ └───┬──┘  └────┬────┘
   │          │          │          │         │
   │      ┌───▼──────────▼──────────▼─────────▼───┐
   │      │   API Client Layer                    │
   │      │  (HTTP Requests, WebSocket, Auth)    │
   │      └───┬──────────────────────────────────┘
   │          │
   ├─────────┬┼─────────┬──────────┬──────────┐
   │         ││         │          │          │
┌──▼──┐  ┌──▼▼─┐  ┌───▼───┐  ┌──▼──┐  ┌──▼──────┐
│Local│  │State│  │WebSocket  │Cache│  │Sentiment│
│Store│  │Cache│  │Connection │     │  │Display  │
└─────┘  └─────┘  └────────┘  └─────┘  └─────────┘
   │
   ├──────────────────────┬──────────────────┐
   │                      │                  │
┌──▼──────┐  ┌──────────▼─┐  ┌───────────▼──┐
│Backend  │  │WebSocket   │  │REST API      │
│API      │  │Stream      │  │              │
│         │  │            │  │              │
└─────────┘  └────────────┘  └──────────────┘
```

---

## Core Components

### 1. Chat Interface
- Message input area
- Message display with streaming support
- Real-time sentiment indicators
- Agent response indicators
- Typing indicators

### 2. Session Management
- Session persistence (localStorage + backend)
- Context passing to backend
- Session history navigation
- Session export/download

### 3. Message Handling
- Streaming message rendering
- Markdown support
- Code syntax highlighting
- Image/file display
- Message metadata (agent, timestamp)

### 4. Real-time Communication
- WebSocket for streaming responses
- Automatic reconnection
- Message queuing during disconnection
- Connection status display

### 5. State Management
- Redux for global state
- Context API for theme/user prefs
- Local component state
- Session context sharing

### 6. API Integration
- REST for initial requests
- WebSocket for streaming
- Authentication (JWT tokens)
- Error handling and retries
- Request/response logging

---

## Component Hierarchy

```
App
├── AuthProvider
│   └── ThemeProvider
│       └── MainLayout
│           ├── Header
│           │   ├── Logo
│           │   ├── SessionInfo
│           │   └── UserMenu
│           ├── Sidebar
│           │   ├── SessionList
│           │   └── SettingsMenu
│           └── MainContent
│               ├── ChatContainer
│               │   ├── MessageList
│               │   │   ├── Message (× n)
│               │   │   │   ├── Avatar
│               │   │   │   ├── Content
│               │   │   │   └── Metadata
│               │   │   └── LoadingIndicator
│               │   ├── InputArea
│               │   │   ├── TextInput
│               │   │   ├── SendButton
│               │   │   └── AttachmentButton
│               │   └── StatusIndicator
│               └── ContextPanel
│                   ├── CustomerInfo
│                   ├── OrderInfo
│                   └── RecentActivity
```

---

## State Management

### Redux Store Structure
```javascript
// store/index.js

const initialState = {
  // Session state
  session: {
    id: "sess-123",
    customerId: "CUST-456",
    orderId: "ORD-789",
    status: "active",  // active, escalated, resolved
    createdAt: "2026-05-21T10:00:00Z",
    lastActivity: "2026-05-21T10:35:00Z"
  },
  
  // Messages
  messages: [
    {
      id: "msg-1",
      role: "user",
      content: "I want to return my laptop",
      timestamp: "2026-05-21T10:30:00Z",
      agentResponded: true
    },
    {
      id: "msg-2",
      role: "assistant",
      agent: "TriageOrchestrator",
      content: "I can help with that...",
      timestamp: "2026-05-21T10:30:05Z",
      sentiment: 0.6
    }
  ],
  
  // Loading state
  loading: false,
  streaming: false,
  
  // Context
  context: {
    customerName: "John Doe",
    customerEmail: "john@example.com",
    orderValue: 850.00,
    daysSincePurchase: 25,
    eligibleForReturn: true,
    currentAgent: "PolicyAgent",
    emotionScore: 0.6
  },
  
  // UI state
  ui: {
    theme: "light",  // light, dark
    sidebarOpen: true,
    showDebugInfo: false
  },
  
  // Error state
  error: null
};
```

### Actions
```javascript
// store/actions.js

export const ACTIONS = {
  // Session
  CREATE_SESSION: 'CREATE_SESSION',
  LOAD_SESSION: 'LOAD_SESSION',
  CLOSE_SESSION: 'CLOSE_SESSION',
  
  // Messages
  ADD_MESSAGE: 'ADD_MESSAGE',
  ADD_MESSAGE_CHUNK: 'ADD_MESSAGE_CHUNK',
  UPDATE_MESSAGE: 'UPDATE_MESSAGE',
  
  // Loading
  SET_LOADING: 'SET_LOADING',
  SET_STREAMING: 'SET_STREAMING',
  
  // Context
  UPDATE_CONTEXT: 'UPDATE_CONTEXT',
  
  // UI
  TOGGLE_SIDEBAR: 'TOGGLE_SIDEBAR',
  SET_THEME: 'SET_THEME',
  
  // Error
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR'
};
```

---

## Real-time Communication

### WebSocket Connection
```javascript
// hooks/useWebSocket.js

const useWebSocket = (sessionId) => {
  const [connected, setConnected] = useState(false);
  const wsRef = useRef(null);
  const reconnectAttemptsRef = useRef(0);
  
  useEffect(() => {
    const connect = () => {
      const ws = new WebSocket(`wss://api.triagedesk.com/ws/${sessionId}`);
      
      ws.onopen = () => {
        setConnected(true);
        reconnectAttemptsRef.current = 0;
      };
      
      ws.onmessage = (event) => {
        const chunk = JSON.parse(event.data);
        handleChunk(chunk);
      };
      
      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        setConnected(false);
      };
      
      ws.onclose = () => {
        setConnected(false);
        // Attempt reconnect
        if (reconnectAttemptsRef.current < 5) {
          setTimeout(() => {
            reconnectAttemptsRef.current++;
            connect();
          }, 1000 * Math.pow(2, reconnectAttemptsRef.current));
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
  }, [sessionId]);
  
  const sendMessage = (message) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ message }));
    }
  };
  
  return { connected, sendMessage };
};
```

### Streaming Message Renderer
```javascript
// components/StreamingMessage.jsx

const StreamingMessage = ({ messageId, content, isStreaming }) => {
  const [displayedContent, setDisplayedContent] = useState("");
  
  useEffect(() => {
    if (isStreaming) {
      // Render content character by character for streaming effect
      let index = 0;
      const interval = setInterval(() => {
        if (index < content.length) {
          setDisplayedContent(content.substring(0, index + 1));
          index++;
        } else {
          clearInterval(interval);
        }
      }, 10);
      
      return () => clearInterval(interval);
    } else {
      setDisplayedContent(content);
    }
  }, [content, isStreaming]);
  
  return (
    <div className={`message streaming=${isStreaming}`}>
      <ReactMarkdown>{displayedContent}</ReactMarkdown>
      {isStreaming && <span className="cursor">|</span>}
    </div>
  );
};
```

---

## Session Management

### Session Context
```javascript
// context/SessionContext.jsx

const SessionContext = createContext();

export const SessionProvider = ({ children }) => {
  const [session, setSession] = useState(null);
  const [sessionHistory, setSessionHistory] = useState([]);
  
  const createSession = async (customerId, orderId) => {
    const response = await fetch('/api/v1/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: '', customerId, orderId })
    });
    const data = await response.json();
    setSession(data.session_id);
    return data;
  };
  
  const loadSession = async (sessionId) => {
    const response = await fetch(`/api/v1/session/${sessionId}`);
    const data = await response.json();
    setSession(data);
    return data;
  };
  
  const saveSessionLocally = () => {
    if (session) {
      localStorage.setItem(`session_${session.id}`, JSON.stringify(session));
    }
  };
  
  return (
    <SessionContext.Provider value={{
      session,
      sessionHistory,
      createSession,
      loadSession,
      saveSessionLocally
    }}>
      {children}
    </SessionContext.Provider>
  );
};

export const useSession = () => useContext(SessionContext);
```

---

## Data Flow

### User Message to Response
```
1. User types and sends message
   └─> Action: ADD_MESSAGE (optimistic)
   
2. WebSocket sends to backend
   └─> POST /api/v1/chat
   └─> Action: SET_STREAMING(true)
   
3. Backend processes through agents
   └─> Triage → Policy → Resolution → Communication
   
4. Stream response chunks via WebSocket
   └─> onmessage: { type: 'chunk', data: 'text' }
   └─> Action: ADD_MESSAGE_CHUNK
   
5. Render chunks in real-time
   └─> StreamingMessage component
   
6. Stream complete
   └─> onmessage: { type: 'done' }
   └─> Action: SET_STREAMING(false)
   └─> Save to session storage
```

---

## API Client

### Axios Configuration
```javascript
// services/api.js

import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1',
  timeout: 30000
});

// Add auth token
api.interceptors.request.use(config => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle errors
api.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Redirect to login
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const chatAPI = {
  sendMessage: (sessionId, message) => 
    api.post('/chat', { text: message, session_id: sessionId }),
  
  getSession: (sessionId) => 
    api.get(`/session/${sessionId}`),
  
  submitFeedback: (sessionId, feedback) => 
    api.post(`/session/${sessionId}/feedback`, feedback)
};
```

---

## Error Handling

### Error Boundary Component
```javascript
// components/ErrorBoundary.jsx

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error, errorInfo) {
    console.error('Error caught:', error, errorInfo);
    // Log to Sentry or similar
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <div className="error-container">
          <h2>Something went wrong</h2>
          <p>{this.state.error?.message}</p>
          <button onClick={() => window.location.reload()}>
            Reload Page
          </button>
        </div>
      );
    }
    
    return this.props.children;
  }
}
```

---

## Performance Optimization

### Code Splitting
```javascript
// App.jsx

const ChatView = React.lazy(() => import('./views/ChatView'));
const SettingsView = React.lazy(() => import('./views/SettingsView'));
const HistoryView = React.lazy(() => import('./views/HistoryView'));

export default function App() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/" element={<ChatView />} />
        <Route path="/settings" element={<SettingsView />} />
        <Route path="/history" element={<HistoryView />} />
      </Routes>
    </Suspense>
  );
}
```

### Memoization
```javascript
// components/MessageList.jsx

const MessageList = React.memo(({ messages }) => (
  <div className="message-list">
    {messages.map(msg => (
      <Message key={msg.id} message={msg} />
    ))}
  </div>
), (prevProps, nextProps) => {
  // Custom comparison
  return prevProps.messages.length === nextProps.messages.length;
});
```

---

## Sentiment Display

### Emotion Indicator
```javascript
// components/EmotionIndicator.jsx

const EmotionIndicator = ({ score, type }) => {
  const getColor = (score) => {
    if (score > 0.7) return '#d32f2f';      // angry - red
    if (score > 0.5) return '#f57c00';      // frustrated - orange
    if (score > 0.3) return '#fbc02d';      // neutral - yellow
    return '#388e3c';                       // happy - green
  };
  
  return (
    <div className="emotion-indicator" style={{ color: getColor(score) }}>
      <span>{type}</span>
      <ProgressBar value={score} />
    </div>
  );
};
```

---

## Accessibility

### ARIA Labels
```javascript
// components/ChatPanel.jsx

const ChatPanel = () => (
  <div
    role="main"
    aria-label="Customer support chat"
    className="chat-panel"
  >
    <div
      role="region"
      aria-label="Message conversation"
      aria-live="polite"
    >
      <MessageList />
    </div>
    
    <form onSubmit={handleSendMessage} aria-label="Send message">
      <input
        type="text"
        placeholder="Type your message..."
        aria-label="Message input"
      />
      <button type="submit" aria-label="Send message">
        Send
      </button>
    </form>
  </div>
);
```

---

## Responsive Design

### Breakpoints
```scss
// styles/responsive.scss

$breakpoints: (
  'mobile': 320px,
  'tablet': 768px,
  'desktop': 1024px,
  'wide': 1440px
);

@mixin respond-to($breakpoint) {
  @media (min-width: map-get($breakpoints, $breakpoint)) {
    @content;
  }
}

// Usage:
.chat-container {
  width: 100%;
  
  @include respond-to('tablet') {
    width: 80%;
  }
  
  @include respond-to('desktop') {
    width: 100%;
    display: flex;
  }
}
```

---

## Browser Support

- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+
- Mobile Safari 14+
- Chrome Mobile 90+

---

## Monitoring & Analytics

### Event Tracking
```javascript
// services/analytics.js

export const trackEvent = (eventName, properties = {}) => {
  if (window.gtag) {
    gtag('event', eventName, properties);
  }
};

// Usage:
const handleSendMessage = () => {
  trackEvent('message_sent', {
    session_id: sessionId,
    message_length: message.length
  });
};
```

---

## Version & Status

- **Version**: 1.0.0
- **Last Updated**: May 21, 2026
- **Status**: Production Ready
- **Backend API**: https://api.triagedesk.com/api/v1
- **Custom Endpoint**: https://sodeom.com/apis/ai
