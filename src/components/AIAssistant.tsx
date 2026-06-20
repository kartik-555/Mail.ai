"use client";

import { useMailStore } from '@/store/mailStore';
import { useEffect, useRef, useState } from 'react';
import { FiSend, FiMinimize2, FiMaximize2, FiTrash2 } from 'react-icons/fi';
import styles from './AIAssistant.module.css';

type Message = {
  role: 'user' | 'assistant' | 'tool' | 'system';
  content?: string;
  name?: string;
  tool_calls?: Array<{
    id: string;
    type: string;
    function: { name: string; arguments: string };
  }>;
  tool_call_id?: string;
};

export function AIAssistant() {
  const { setCurrentView, setSearchQuery, updateComposeState, emails, setSelectedEmail, currentView, selectedEmail } = useMailStore();
  const [isMinimized, setIsMinimized] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInput(e.target.value);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const executeTool = (toolName: string, args: any) => {
    let output = '';
    try {
      if (toolName === 'navigateTo') {
        setCurrentView(args.view);
        output = `Navigated to ${args.view}`;
      } else if (toolName === 'fillComposeForm') {
        setCurrentView('compose');
        updateComposeState({
          to: args.to || '',
          subject: args.subject || '',
          body: args.body || '',
        });
        output = 'Opened compose form and filled fields.';
      } else if (toolName === 'filterInbox') {
        setCurrentView('inbox');
        setSearchQuery(args.query);
        output = `Applied filter: ${args.query}`;
      } else if (toolName === 'openEmail') {
        const email = emails.find(e => e.id === args.id);
        if (email) {
          setSelectedEmail(email);
          output = `Opened email from ${email.from} with subject ${email.subject}`;
        } else {
          output = `Could not find email with ID ${args.id}`;
        }
      } else {
        output = 'Unknown tool';
      }
    } catch (e) {
      output = `Error executing tool: ${e}`;
    }
    return output;
  };

  const handleChat = async (newMessages: Message[]) => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.statusText}`);
      }

      const data: Message = await response.json();
      const updatedMessages = [...newMessages, data];
      setMessages(updatedMessages);

      if (data.tool_calls && data.tool_calls.length > 0) {
        const toolMessages: Message[] = [];
        
        for (const toolCall of data.tool_calls) {
          const args = JSON.parse(toolCall.function.arguments || '{}');
          const output = executeTool(toolCall.function.name, args);
          
          toolMessages.push({
            role: 'tool',
            tool_call_id: toolCall.id,
            name: toolCall.function.name,
            content: output,
          });
        }
        
        const nextMessages = [...updatedMessages, ...toolMessages];
        setMessages(nextMessages);
        
        // Call API again with tool results
        handleChat(nextMessages);
      }
    } catch (error) {
      console.error('Error in chat:', error);
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error communicating with the server.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const customHandleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    let context = '';
    if (currentView === 'emailDetail' && selectedEmail) {
      context = `[System Context: The user is currently viewing an email from ${selectedEmail.from} with subject "${selectedEmail.subject}" and ID "${selectedEmail.id}"]\n\n`;
    } else if (currentView === 'inbox') {
      context = `[System Context: The user is viewing their inbox.]\n\n`;
    } else if (currentView === 'compose') {
      context = `[System Context: The user is composing an email.]\n\n`;
    }

    const userMessage: Message = {
      role: 'user',
      content: context + input,
    };

    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setInput('');
    
    handleChat(newMessages);
  };

  return (
    <div className={`${styles.assistantContainer} ${isMinimized ? styles.minimized : ''}`}>
      <div className={styles.header} onClick={() => setIsMinimized(!isMinimized)}>
        <div className={styles.headerTitle}>
          <span className={styles.sparkle}>✨</span> AI Assistant
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} onClick={(e) => e.stopPropagation()}>
          {!isMinimized && messages.length > 0 && (
            <button 
              className={styles.clearBtn} 
              onClick={() => setMessages([])}
              title="Clear Chat"
            >
              <FiTrash2 />
            </button>
          )}
          <button className={styles.minimizeBtn} onClick={() => setIsMinimized(!isMinimized)}>
            {isMinimized ? <FiMaximize2 /> : <FiMinimize2 />}
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          <div className={styles.messageList}>
            {messages.map((m, i) => {
              if (m.role === 'system' || m.role === 'tool') return null;
              
              let textContent = m.content || '';
              if (m.role === 'user') {
                textContent = textContent.replace(/\[System Context:.*?\]\n\n/g, '');
              }
              
              const isOnlyToolCall = !textContent && m.tool_calls && m.tool_calls.length > 0;
              
              return (
                <div key={i} className={`${styles.message} ${m.role === 'user' ? styles.user : styles.assistant}`}>
                  {textContent && (
                    <div className={styles.messageContent}>
                      {textContent}
                    </div>
                  )}
                  {m.tool_calls && m.tool_calls.map((toolCall, tIndex) => (
                    <div key={toolCall.id || tIndex} className={styles.toolCall}>
                      <span className={styles.toolIcon}>⚙️</span> Executing: {toolCall.function.name}
                    </div>
                  ))}
                  {isOnlyToolCall && !textContent && null /* Handled above */}
                </div>
              );
            })}
            {isLoading && (
              <div className={`${styles.message} ${styles.assistant}`}>
                <div className={styles.messageContent}>Thinking...</div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={customHandleSubmit} className={styles.inputArea}>
            <input
              type="text"
              value={input}
              onChange={handleInputChange}
              placeholder="Ask me to send an email, search, or navigate..."
              className={styles.input}
              disabled={isLoading}
            />
            <button type="submit" className={styles.sendBtn} disabled={!input.trim() || isLoading}>
              <FiSend />
            </button>
          </form>
        </>
      )}
    </div>
  );
}
