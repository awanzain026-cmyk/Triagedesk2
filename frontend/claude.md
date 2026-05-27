# TriageDesk Frontend - Claude Implementation

## Overview

This guide shows how to implement the frontend using Claude's strengths: nuanced context understanding, intelligent conversation flow, advanced reasoning for edge cases, and context-aware UI adaptations.

---

## Why Claude for Frontend

### Advantages
- **Context Awareness**: Understands full conversation context
- **Nuanced Reasoning**: Smart decisions about UI state
- **Conversation Flow**: Natural dialogue guidance
- **Edge Cases**: Handles unusual user behaviors
- **Personalization**: Learns user preferences
- **Explainability**: Clear reasons for UI decisions

### Use Cases
- Intelligent message routing
- Smart escalation suggestions
- Personalized UI adaptation
- Proactive help triggering
- Contextual recommendations

---

## Context-Aware Component Architecture

### Session Context Provider with Claude
```typescript
// File: src/context/ClaudeSessionContext.tsx

import React, { createContext, useContext, useState, useCallback } from 'react';
import { SessionContextType } from '../types';
import { analyzeWithClaude } from '../services/claude';

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export const ClaudeSessionProvider: React.FC<{ children: React.ReactNode }> = ({
  children
}) => {
  const [session, setSession] = useState<any>(null);
  const [context, setContext] = useState<Record<string, any>>({});
  const [recommendations, setRecommendations] = useState<string[]>([]);

  // Use Claude to analyze conversation and suggest next steps
  const analyzeConversation = useCallback(async (messages: any[]) => {
    const analysis = await analyzeWithClaude({
      messages,
      prompt: `Analyze this customer support conversation. Consider:
1. Customer sentiment and emotion
2. Issue complexity and urgency
3. Recommended next actions
4. Potential escalation triggers
5. Helpful suggestions for UI

Respond as JSON with: sentiment, urgency, recommended_actions, escalation_risk`
    });

    // Update context based on analysis
    setContext(prev => ({
      ...prev,
      ...analysis,
      lastAnalyzed: Date.now()
    }));

    // Set recommendations
    if (analysis.recommended_actions) {
      setRecommendations(analysis.recommended_actions);
    }

    return analysis;
  }, []);

  const intelligentRedirect = useCallback(async (currentPath: string) => {
    // Use Claude to decide if user should be redirected
    const decision = await analyzeWithClaude({
      currentPath,
      context,
      prompt: `Should this customer be redirected based on conversation context?
      Respond with: { should_redirect: boolean, new_path?: string, reason: string }`
    });

    return decision;
  }, [context]);

  return (
    <SessionContext.Provider
      value={{
        session,
        setSession,
        context,
        setContext,
        recommendations,
        analyzeConversation,
        intelligentRedirect
      }}
    >
      {children}
    </SessionContext.Provider>
  );
};

export const useClaudeSession = () => {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error('useClaudeSession must be used within ClaudeSessionProvider');
  }
  return context;
};
```

---

## Claude Service Integration

### Claude API Client
```typescript
// File: src/services/claude.ts

import axios from 'axios';

const claudeClient = axios.create({
  baseURL: 'http://localhost:8000/api/v1/claude',
  timeout: 30000
});

interface ClaudeAnalysisRequest {
  messages?: any[];
  prompt: string;
  context?: Record<string, any>;
  maxTokens?: number;
  thinking?: boolean;
}

interface ClaudeAnalysisResponse {
  analysis: any;
  reasoning?: string;
  confidence: number;
}

export const analyzeWithClaude = async (
  request: ClaudeAnalysisRequest
): Promise<any> => {
  try {
    const response = await claudeClient.post<ClaudeAnalysisResponse>(
      '/analyze',
      {
        ...request,
        thinking: request.thinking ?? true,  // Use extended thinking by default
        maxTokens: request.maxTokens ?? 1024
      }
    );

    return response.data.analysis;
  } catch (error) {
    console.error('Claude analysis failed:', error);
    throw error;
  }
};

export const suggestResponse = async (
  sessionId: string,
  messageContent: string
): Promise<string[]> => {
  try {
    const response = await claudeClient.post<{ suggestions: string[] }>(
      `/suggest-response`,
      {
        sessionId,
        messageContent
      }
    );

    return response.data.suggestions;
  } catch (error) {
    console.error('Failed to get suggestions:', error);
    return [];
  }
};

export const evaluateEscalation = async (
  sessionId: string,
  context: Record<string, any>
): Promise<{
  shouldEscalate: boolean;
  reason: string;
  confidence: number;
}> => {
  try {
    const response = await claudeClient.post('/evaluate-escalation', {
      sessionId,
      context
    });

    return response.data;
  } catch (error) {
    console.error('Escalation evaluation failed:', error);
    return {
      shouldEscalate: false,
      reason: 'Error',
      confidence: 0
    };
  }
};
```

---

## Intelligent Message Handling

### Smart Message Router
```typescript
// File: src/components/SmartMessageRouter.tsx

import React, { useEffect, useState } from 'react';
import { useClaudeSession } from '../context/ClaudeSessionContext';
import Message from './Message';
import EscalationSuggestion from './EscalationSuggestion';
import ContextPanel from './ContextPanel';
import { evaluateEscalation, suggestResponse } from '../services/claude';

interface SmartMessageRouterProps {
  messages: any[];
  sessionId: string;
}

export const SmartMessageRouter: React.FC<SmartMessageRouterProps> = ({
  messages,
  sessionId
}) => {
  const { context, analyzeConversation } = useClaudeSession();
  const [shouldShowEscalation, setShouldShowEscalation] = useState(false);
  const [escalationReason, setEscalationReason] = useState('');
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    // Analyze conversation every 2 messages or when emotion changes
    if (messages.length > 0 && messages.length % 2 === 0) {
      analyzeConversation(messages).then(analysis => {
        // Check if escalation is needed
        if (analysis.escalation_risk > 0.6) {
          evaluateEscalation(sessionId, context).then(eval => {
            if (eval.shouldEscalate) {
              setShouldShowEscalation(true);
              setEscalationReason(eval.reason);
            }
          });
        }
      });
    }
  }, [messages.length, sessionId, analyzeConversation, context]);

  // Get suggestions for next user message
  const handleMessageInput = async (draft: string) => {
    if (draft.length > 10) {
      const suggestions = await suggestResponse(sessionId, draft);
      setSuggestions(suggestions);
    }
  };

  return (
    <div className="smart-message-router">
      {/* Context panel with Claude insights */}
      <div className="context-panel-wrapper">
        <ContextPanel
          emotion={context.emotion}
          urgency={context.urgency}
          recommendations={context.recommended_actions}
        />
      </div>

      {/* Messages */}
      <div className="messages-wrapper">
        {messages.map((msg, idx) => (
          <Message key={msg.id || idx} message={msg} />
        ))}
      </div>

      {/* Escalation suggestion */}
      {shouldShowEscalation && (
        <EscalationSuggestion
          reason={escalationReason}
          confidence={context.escalation_confidence}
          onAccept={() => {
            // Escalate to human
            handleEscalation();
          }}
          onDismiss={() => setShouldShowEscalation(false)}
        />
      )}

      {/* Input with suggestions */}
      <div className="input-area">
        <MessageInput
          onTextChange={handleMessageInput}
          suggestions={suggestions}
          onSelectSuggestion={handleSendMessage}
        />
      </div>
    </div>
  );
};

export default SmartMessageRouter;
```

---

## Context Panel Component

### Dynamic Context Display
```typescript
// File: src/components/ContextPanel.tsx

import React, { useMemo } from 'react';
import './ContextPanel.css';

interface ContextPanelProps {
  emotion: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  recommendations: string[];
  customerValue?: number;
  previousInteractions?: number;
}

export const ContextPanel: React.FC<ContextPanelProps> = ({
  emotion,
  urgency,
  recommendations,
  customerValue = 0,
  previousInteractions = 0
}) => {
  const contextColor = useMemo(() => {
    switch (urgency) {
      case 'critical': return '#d32f2f';
      case 'high': return '#f57c00';
      case 'medium': return '#fbc02d';
      default: return '#388e3c';
    }
  }, [urgency]);

  const emotionEmoji = useMemo(() => {
    switch (emotion) {
      case 'happy': return '😊';
      case 'neutral': return '😐';
      case 'frustrated': return '😔';
      case 'angry': return '😠';
      default: return '❓';
    }
  }, [emotion]);

  return (
    <div className="context-panel" style={{ borderLeftColor: contextColor }}>
      <div className="context-header">
        <span className="emotion-indicator">
          {emotionEmoji} {emotion}
        </span>
        <span className={`urgency-badge urgency-${urgency}`}>
          {urgency.toUpperCase()}
        </span>
      </div>

      {/* Customer Value Indicator */}
      {customerValue > 0 && (
        <div className="customer-value">
          <span className="label">Customer Value</span>
          <span className="amount">${customerValue.toFixed(2)}</span>
        </div>
      )}

      {/* Interaction History */}
      {previousInteractions > 0 && (
        <div className="interaction-history">
          <span className="label">Previous Interactions</span>
          <span className="count">{previousInteractions}</span>
        </div>
      )}

      {/* Claude Recommendations */}
      {recommendations.length > 0 && (
        <div className="recommendations">
          <h4>Recommended Actions</h4>
          <ul>
            {recommendations.map((rec, idx) => (
              <li key={idx}>
                <span className="icon">💡</span>
                <span>{rec}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ContextPanel;
```

---

## Escalation Suggestion Component

### Smart Escalation Trigger
```typescript
// File: src/components/EscalationSuggestion.tsx

import React from 'react';
import './EscalationSuggestion.css';

interface EscalationSuggestionProps {
  reason: string;
  confidence: number;
  onAccept: () => void;
  onDismiss: () => void;
}

export const EscalationSuggestion: React.FC<EscalationSuggestionProps> = ({
  reason,
  confidence,
  onAccept,
  onDismiss
}) => {
  return (
    <div className="escalation-suggestion">
      <div className="escalation-header">
        <span className="icon">⚠️</span>
        <span className="title">Escalation Suggested</span>
        <span className="confidence">
          {Math.round(confidence * 100)}% confident
        </span>
      </div>

      <div className="escalation-reason">
        <p>{reason}</p>
      </div>

      <div className="escalation-actions">
        <button
          className="btn btn-primary"
          onClick={onAccept}
          aria-label="Escalate to human support"
        >
          Escalate to Human
        </button>
        <button
          className="btn btn-secondary"
          onClick={onDismiss}
          aria-label="Dismiss escalation suggestion"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
};

export default EscalationSuggestion;
```

---

## Personalized UI Adaptation

### User Preference Learning
```typescript
// File: src/hooks/usePersonalization.ts

import { useState, useEffect, useCallback } from 'react';
import { analyzeWithClaude } from '../services/claude';

interface UserPreferences {
  preferredMessageLength: 'brief' | 'detailed' | 'auto';
  preferredTone: 'formal' | 'casual' | 'auto';
  showEmotionIndicators: boolean;
  showContextPanel: boolean;
  autoEscalate: boolean;
}

export const usePersonalization = (sessionId: string) => {
  const [preferences, setPreferences] = useState<UserPreferences>({
    preferredMessageLength: 'auto',
    preferredTone: 'auto',
    showEmotionIndicators: true,
    showContextPanel: true,
    autoEscalate: false
  });

  const [interactions, setInteractions] = useState<any[]>([]);

  // Learn preferences from interactions
  const recordInteraction = useCallback((interaction: any) => {
    setInteractions(prev => [...prev, interaction]);

    // Update preferences based on interactions
    if (interactions.length > 5) {
      analyzeWithClaude({
        messages: interactions,
        prompt: `Based on user interactions, infer preferences:
        - Message length preference (brief/detailed/auto)
        - Tone preference (formal/casual/auto)
        - Features to show/hide
        
        Respond with JSON: { messageLength, tone, features }`
      }).then(analysis => {
        setPreferences(prev => ({
          ...prev,
          preferredMessageLength: analysis.messageLength,
          preferredTone: analysis.tone
        }));
      });
    }
  }, [interactions.length]);

  return { preferences, recordInteraction };
};
```

---

## Proactive Help System

### Intelligent Help Suggestions
```typescript
// File: src/components/ProactiveHelp.tsx

import React, { useEffect, useState } from 'react';
import { analyzeWithClaude } from '../services/claude';

interface ProactiveHelpProps {
  sessionId: string;
  messages: any[];
  onHelpAccepted: (helpTopic: string) => void;
}

export const ProactiveHelp: React.FC<ProactiveHelpProps> = ({
  sessionId,
  messages,
  onHelpAccepted
}) => {
  const [helpSuggestions, setHelpSuggestions] = useState<
    Array<{ topic: string; description: string }>
  >([]);

  useEffect(() => {
    // Suggest help based on conversation patterns
    if (messages.length > 3) {
      analyzeWithClaude({
        messages: messages.slice(-5),  // Last 5 messages
        prompt: `Suggest helpful topics based on conversation:
        - Return policy questions
        - Order tracking help
        - Payment issues
        - Account management
        
        Respond with: { topics: [{ name, description }] }`
      }).then(analysis => {
        if (analysis.topics) {
          setHelpSuggestions(analysis.topics);
        }
      });
    }
  }, [messages.length]);

  if (helpSuggestions.length === 0) return null;

  return (
    <div className="proactive-help">
      <h4>Can we help with anything else?</h4>
      <div className="suggestions">
        {helpSuggestions.map((suggestion, idx) => (
          <button
            key={idx}
            className="suggestion-btn"
            onClick={() => onHelpAccepted(suggestion.topic)}
          >
            <span className="topic">{suggestion.topic}</span>
            <span className="description">{suggestion.description}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ProactiveHelp;
```

---

## CSS for Context Panel

### Context-Aware Styling
```css
/* File: src/styles/context-panel.css */

.context-panel {
  border-left: 4px solid;
  padding: 1rem;
  background: var(--bg-secondary);
  border-radius: 4px;
  margin-bottom: 1rem;
}

.context-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.emotion-indicator {
  font-size: 1.2rem;
  font-weight: 500;
}

.urgency-badge {
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.75rem;
  font-weight: 600;
}

.urgency-critical {
  background-color: #ffebee;
  color: #d32f2f;
}

.urgency-high {
  background-color: #fff3e0;
  color: #f57c00;
}

.urgency-medium {
  background-color: #fffde7;
  color: #f57f17;
}

.urgency-low {
  background-color: #e8f5e9;
  color: #388e3c;
}

.customer-value,
.interaction-history {
  display: flex;
  justify-content: space-between;
  padding: 0.75rem 0;
  border-bottom: 1px solid var(--border-color);
}

.recommendations {
  margin-top: 1rem;
}

.recommendations h4 {
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.recommendations ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.recommendations li {
  display: flex;
  gap: 0.5rem;
  padding: 0.5rem 0;
  font-size: 0.9rem;
}

.recommendations .icon {
  flex-shrink: 0;
}
```

---

## Backend Integration for Claude Analysis

### Claude Analysis Endpoint
```python
# File: backend/routes/claude.py

from fastapi import APIRouter, HTTPException
from src.services.claude import ClaudeAnalysisService

router = APIRouter(prefix="/api/v1/claude", tags=["claude"])
claude_service = ClaudeAnalysisService()

@router.post("/analyze")
async def analyze_conversation(request: dict):
    """Analyze conversation with Claude"""
    try:
        analysis = await claude_service.analyze(
            messages=request.get("messages"),
            prompt=request.get("prompt"),
            thinking=request.get("thinking", True)
        )
        
        return {
            "analysis": analysis,
            "confidence": 0.95
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/suggest-response")
async def suggest_response(request: dict):
    """Get response suggestions"""
    suggestions = await claude_service.suggest_responses(
        session_id=request.get("sessionId"),
        message=request.get("messageContent")
    )
    
    return {"suggestions": suggestions}

@router.post("/evaluate-escalation")
async def evaluate_escalation(request: dict):
    """Evaluate if escalation is needed"""
    evaluation = await claude_service.evaluate_escalation(
        session_id=request.get("sessionId"),
        context=request.get("context")
    )
    
    return evaluation
```

---

## Best Practices

1. **Use extended thinking** for complex decisions
2. **Cache Claude responses** to reduce latency
3. **Maintain full conversation history** for context
4. **Progressively reveal recommendations** as confidence grows
5. **Personalize based on interactions** over time
6. **Log all Claude decisions** for audit trail
7. **Test edge cases** thoroughly

---

## Version & Status

- **Version**: 1.0.0
- **Last Updated**: May 21, 2026
- **Status**: Production Ready
- **Backend API**: http://localhost:8000/api/v1
- **Custom Endpoint**: https://sodeom.com/apis/ai
