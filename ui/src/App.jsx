import React, { useState, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import './App.css';

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const agentResponses = [
    "That's an interesting question! Let me help you with that.",
    "I understand what you're asking. Here's what I think...",
    "Great point! I'd be happy to assist you with this.",
    'Let me provide you with some information about that.',
    "I can definitely help you with that. Here's my response...",
  ];

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    setTimeout(() => {
      const agentMessage = {
        id: Date.now() + 1,
        role: 'agent',
        content:
          agentResponses[Math.floor(Math.random() * agentResponses.length)],
      };
      setMessages((prev) => [...prev, agentMessage]);
      setIsLoading(false);
    }, 1000);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="cm-app">
      {/* Header */}
      <div className="cm-header">
        <h1 className="cm-title">ChefMate</h1>
        <p className="cm-subtitle">Your personal chef + nutrition buddy.</p>
      </div>

      {/* Messages Container */}
      <div className="cm-messages">
        {messages.length === 0 && (
          <div className="cm-empty">
            <p>Start a conversation by sending a message below</p>
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`cm-row ${
              message.role === 'user' ? 'cm-row--user' : 'cm-row--assistant'
            }`}
          >
            <div
              className={`cm-bubble ${
                message.role === 'user'
                  ? 'cm-bubble--user'
                  : 'cm-bubble--assistant'
              }`}
            >
              <p className="cm-messageText">{message.content}</p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="cm-row cm-row--assistant">
            <div className="cm-bubble cm-bubble--assistant">
              <div className="cm-typing">
                <span className="cm-dot cm-dot--1" />
                <span className="cm-dot cm-dot--2" />
                <span className="cm-dot cm-dot--3" />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="cm-inputBar">
        <div className="cm-inputWrap">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            rows={1}
            className="cm-textarea"
            style={{ minHeight: '40px', maxHeight: '120px' }}
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="cm-sendBtn"
            aria-label="Send message"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
}
