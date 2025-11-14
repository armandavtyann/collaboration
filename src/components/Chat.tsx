'use client';

import { useState, useRef } from 'react';
import { useCurrentTime } from '@/hooks/useCurrentTime';
import type { ChatMessage } from '@/types/collaboration';

interface ChatProps {
  messages: ChatMessage[];
  currentUserId: string;
  onSendMessage: (content: string, expirationMinutes?: number) => void;
  onDeleteMessage: (messageId: string) => void;
  onTyping: () => void;
  onStopTyping: () => void;
  typingUsers: string[];
}

export default function Chat({
  messages,
  currentUserId,
  onSendMessage,
  onDeleteMessage,
  onTyping,
  onStopTyping,
  typingUsers,
}: ChatProps) {
  const [input, setInput] = useState('');
  const [expirationMinutes, setExpirationMinutes] = useState<number | undefined>(undefined);
  const [showExpirationInput, setShowExpirationInput] = useState(false);
  const currentTime = useCurrentTime();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (e.target.value.trim()) {
      onTyping();
    } else {
      onStopTyping();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSendMessage(input, expirationMinutes);
      setInput('');
      setExpirationMinutes(undefined);
      setShowExpirationInput(false);
      onStopTyping();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const formatTimestamp = (timestamp: number): string => {
    const date = new Date(timestamp);
    const now = new Date(currentTime);
    const isToday = date.toDateString() === now.toDateString();

    if (isToday) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const isExpired = (message: ChatMessage): boolean => {
    if (!message.expirationDate) return false;
    return currentTime > message.expirationDate;
  };

  const getExpirationTime = (message: ChatMessage): string | null => {
    if (!message.expirationDate) return null;
    const remaining = message.expirationDate - currentTime;
    if (remaining <= 0) return 'Expired';
    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    return `${minutes}m ${seconds}s`;
  };

  const visibleMessages = messages.filter((msg) => !isExpired(msg));

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-md border border-zinc-200 dark:border-zinc-800 flex flex-col h-[600px]">
      <div className="p-4 border-b border-zinc-200 dark:border-zinc-800">
        <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Chat</h2>
        {typingUsers.length > 0 && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 italic">
            {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
          </p>
        )}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {visibleMessages.length === 0 ? (
          <div className="text-center text-zinc-500 dark:text-zinc-400 py-8">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          visibleMessages.map((message) => {
            const isOwnMessage = message.userId === currentUserId;
            const expirationTime = getExpirationTime(message);

            return (
              <div
                key={message.id}
                className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[70%] rounded-lg p-3 ${
                    isOwnMessage
                      ? 'bg-blue-500 text-white'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50'
                  }`}
                >
                  {!isOwnMessage && (
                    <div className="text-xs font-semibold mb-1 opacity-80">
                      {message.userName}
                    </div>
                  )}
                  <div className="break-words">{message.content}</div>
                  <div className="flex items-center justify-between mt-2 gap-2">
                    <div
                      className={`text-xs opacity-70 ${
                        isOwnMessage ? 'text-blue-100' : 'text-zinc-500 dark:text-zinc-400'
                      }`}
                    >
                      {formatTimestamp(message.timestamp)}
                    </div>
                    {message.expirationDate && expirationTime && (
                      <div
                        className={`text-xs ${
                          expirationTime === 'Expired'
                            ? 'text-red-300 dark:text-red-400'
                            : isOwnMessage
                            ? 'text-blue-100'
                            : 'text-zinc-500 dark:text-zinc-400'
                        }`}
                      >
                        {expirationTime}
                      </div>
                    )}
                  </div>
                  {isOwnMessage && (
                    <button
                      onClick={() => onDeleteMessage(message.id)}
                      className="mt-2 text-xs text-blue-100 hover:text-white underline"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="p-4 border-t border-zinc-200 dark:border-zinc-800">
        {showExpirationInput && (
          <div className="mb-2 flex items-center gap-2">
            <label className="text-sm text-zinc-600 dark:text-zinc-400">
              Expires in (minutes):
            </label>
            <input
              type="number"
              min="1"
              max="60"
              value={expirationMinutes || ''}
              onChange={(e) =>
                setExpirationMinutes(e.target.value ? parseInt(e.target.value) : undefined)
              }
              className="w-20 px-2 py-1 border border-zinc-300 dark:border-zinc-600 rounded bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 text-sm"
              placeholder="Optional"
            />
            <button
              type="button"
              onClick={() => {
                setShowExpirationInput(false);
                setExpirationMinutes(undefined);
              }}
              className="text-xs text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200"
            >
              Cancel
            </button>
          </div>
        )}
        <div className="flex gap-2">
          <textarea
            ref={inputRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              if (!input.trim()) {
                onStopTyping();
              }
            }}
            placeholder="Type a message... (Enter to send, Shift+Enter for new line)"
            className="flex-1 px-4 py-2 border border-zinc-300 dark:border-zinc-600 rounded-lg resize-none bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 placeholder-zinc-400 dark:placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
            rows={2}
          />
          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={() => setShowExpirationInput(!showExpirationInput)}
              className="px-3 py-2 text-xs bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-lg transition-colors"
              title="Set message expiration"
            >
              ⏱
            </button>
            <button
              type="submit"
              disabled={!input.trim()}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:bg-zinc-300 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
            >
              Send
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
