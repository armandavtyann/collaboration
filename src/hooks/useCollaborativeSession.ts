'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useBroadcastChannel } from 'react-broadcast-sync';
import { MessageType } from '@/types/collaboration';
import type { User, ChatMessage, CounterState, BroadcastPayload } from '@/types/collaboration';

const CHANNEL_NAME = 'collaboration-dashboard';
const NAMESPACE = 'collab-app';
const TYPING_TIMEOUT = 3000; // 3 seconds

const generateUserId = (): string => {
  if (typeof window !== 'undefined') {
    const stored = sessionStorage.getItem('collab_userId');
    if (stored) return stored;
    const newId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    sessionStorage.setItem('collab_userId', newId);
    return newId;
  }
  return `user_${Date.now()}`;
};

const generateUserName = (): string => {
  if (typeof window !== 'undefined') {
    const stored = sessionStorage.getItem('collab_userName');
    if (stored) return stored;
    const adjectives = ['Swift', 'Bright', 'Clever', 'Bold', 'Calm', 'Eager', 'Gentle', 'Happy'];
    const nouns = ['Tiger', 'Eagle', 'Dolphin', 'Wolf', 'Lion', 'Fox', 'Bear', 'Hawk'];
    const adj = adjectives[Math.floor(Math.random() * adjectives.length)];
    const noun = nouns[Math.floor(Math.random() * nouns.length)];
    const newName = `${adj}${noun}`;
    sessionStorage.setItem('collab_userName', newName);
    return newName;
  }
  return 'User';
};

export const useCollaborativeSession = () => {
  const userIdRef = useRef<string>(generateUserId());
  const [userName, setUserName] = useState<string>('User');
  const typingTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const messageExpirationIntervalRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const processedMessagesRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = sessionStorage.getItem('collab_userName');
      let finalUserName: string;
      if (stored) {
        finalUserName = stored;
        setUserName(stored);
      } else {
        finalUserName = generateUserName();
        setUserName(finalUserName);
      }

      const currentUserId = userIdRef.current;
      const currentUser: User = {
        id: currentUserId,
        name: finalUserName,
        lastActivity: Date.now(),
      };

      setUsers((prev) => {
        const existing = prev.find((u) => u.id === currentUserId);
        if (existing) {
          return prev.map((u) =>
            u.id === currentUserId ? currentUser : u
          );
        }
        return [...prev, currentUser];
      });

      const sendJoinMessage = () => {
        if (postMessageRef.current) {
          postMessageRef.current(MessageType.USER_JOIN, currentUser);

          postMessageRef.current(MessageType.STATE_SYNC, { userId: currentUserId });
        } else {
          setTimeout(sendJoinMessage, 100);
        }
      };
      sendJoinMessage();
    }
  }, []);

  const { messages, postMessage } = useBroadcastChannel(CHANNEL_NAME, {
    keepLatestMessage: false,
    namespace: NAMESPACE,
    excludedBatchMessageTypes: [MessageType.USER_TYPING, MessageType.USER_STOPPED_TYPING],
  });

  const postMessageRef = useRef(postMessage);
  useEffect(() => {
    postMessageRef.current = postMessage;
  }, [postMessage]);

  const [users, setUsers] = useState<User[]>([]);
  const [messagesState, setMessagesState] = useState<ChatMessage[]>([]);
  const [counter, setCounter] = useState<CounterState>({
    value: 0,
    lastUpdatedBy: '',
    lastUpdatedAt: Date.now(),
  });
  const [isInitialized, setIsInitialized] = useState(false);

  useEffect(() => {
    if (userName === 'User') return;

    const currentUserId = userIdRef.current;

    const heartbeatInterval = setInterval(() => {
      postMessageRef.current(MessageType.USER_JOIN, {
        id: userIdRef.current,
        name: userName,
        lastActivity: Date.now(),
      });
      }, 5000);

    return () => {
      clearInterval(heartbeatInterval);
      postMessageRef.current(MessageType.USER_LEAVE, { id: currentUserId });
    };
  }, [userName]);

  useEffect(() => {
    if (messages.length === 0) return;

    const newMessages = messages.filter((message) => {
      if (!message) return false;
      const messageId = `${message.type}_${message.source}_${JSON.stringify(message.message)}`;
      if (processedMessagesRef.current.has(messageId)) {
        return false;
      }
      processedMessagesRef.current.add(messageId);
      if (processedMessagesRef.current.size > 100) {
        const first = processedMessagesRef.current.values().next().value;
        if (first) {
          processedMessagesRef.current.delete(first);
        }
      }
      return true;
    });

    if (newMessages.length === 0) return;

    newMessages.forEach((message) => {
      if (!message) return;

      try {
        const payload: BroadcastPayload = {
          type: message.type as MessageType,
          data: message.message,
        };

        switch (payload.type) {
          case MessageType.USER_JOIN: {
            const userData = payload.data as User;
            setUsers((prev) => {
              const existing = prev.find((u) => u.id === userData.id);
              if (existing) {
                if (
                  existing.lastActivity === userData.lastActivity &&
                  existing.name === userData.name
                ) {
                  return prev;
                }
                return prev.map((u) =>
                  u.id === userData.id
                    ? { ...u, lastActivity: userData.lastActivity, name: userData.name }
                    : u
                );
              }
              return [...prev, userData];
            });
            break;
          }

          case MessageType.USER_LEAVE: {
            const { id } = payload.data as { id: string };
            setUsers((prev) => prev.filter((u) => u.id !== id));
            break;
          }

          case MessageType.USER_TYPING: {
            const { userId } = payload.data as { userId: string };
            if (userId !== userIdRef.current) {
              setUsers((prev) =>
                prev.map((u) => (u.id === userId ? { ...u, isTyping: true } : u))
              );
            }
            break;
          }

          case MessageType.USER_STOPPED_TYPING: {
            const { userId } = payload.data as { userId: string };
            if (userId !== userIdRef.current) {
              setUsers((prev) =>
                prev.map((u) => (u.id === userId ? { ...u, isTyping: false } : u))
              );
            }
            break;
          }

          case MessageType.CHAT_MESSAGE: {
            const message = payload.data as ChatMessage;
            setMessagesState((prev) => {
              if (prev.find((m) => m.id === message.id)) return prev;
              return [...prev, message];
            });
            break;
          }

          case MessageType.DELETE_MESSAGE: {
            const { messageId } = payload.data as { messageId: string };
            setMessagesState((prev) => prev.filter((m) => m.id !== messageId));
            break;
          }

          case MessageType.COUNTER_UPDATE: {
            const counterData = payload.data as CounterState;
            setCounter(counterData);
            break;
          }

          case MessageType.STATE_SYNC: {
            const { userId } = payload.data as { userId: string };
            if (userId !== userIdRef.current) {
              setUsers((currentUsers) => {
                setMessagesState((currentMessages) => {
                  setCounter((currentCounter) => {
                    setTimeout(() => {
                      if (postMessageRef.current) {
                        postMessageRef.current(MessageType.STATE_SYNC_RESPONSE, {
                          users: currentUsers,
                          messages: currentMessages,
                          counter: currentCounter,
                        });
                      }
                    }, 0);
                    return currentCounter;
                  });
                  return currentMessages;
                });
                return currentUsers;
              });
            }
            break;
          }

          case MessageType.STATE_SYNC_RESPONSE: {
            const { users: syncedUsers, messages: syncedMessages, counter: syncedCounter } =
              payload.data as {
                users: User[];
                messages: ChatMessage[];
                counter: CounterState;
              };
            if (syncedUsers && syncedUsers.length > 0) {
              setUsers((prev) => {
                const merged = [...prev];
                syncedUsers.forEach((syncedUser) => {
                  const existing = merged.find((u) => u.id === syncedUser.id);
                  if (!existing) {
                    merged.push(syncedUser);
                  }
                });
                return merged;
              });
            }
            if (!isInitialized) {
              if (syncedMessages && syncedMessages.length > 0) {
                setMessagesState(syncedMessages);
              }
              if (syncedCounter) {
                setCounter(syncedCounter);
              }
              setIsInitialized(true);
            }
            break;
          }
        }
      } catch (error) {
        if (process.env.NODE_ENV === 'development') {
          console.error('Error processing broadcast message:', error);
        }
      }
    });
  }, [messages, isInitialized]);

  useEffect(() => {
    if (isInitialized) return;

    if (messages.length > 0) {
      const stateMessages = messages.filter((m) => m.type === MessageType.STATE_SYNC_RESPONSE);
      if (stateMessages.length > 0) {
        const lastState = stateMessages[stateMessages.length - 1];
        const { users: syncedUsers, messages: syncedMessages, counter: syncedCounter } =
          lastState.message as {
            users: User[];
            messages: ChatMessage[];
            counter: CounterState;
          };
        if (syncedUsers && syncedUsers.length > 0) {
          setUsers(syncedUsers);
        }
        if (syncedMessages && syncedMessages.length > 0) {
          setMessagesState(syncedMessages);
        }
        if (syncedCounter) {
          setCounter(syncedCounter);
        }
        setIsInitialized(true);
        return;
      }
    }
    setIsInitialized(true);
  }, [messages, isInitialized]);

  useEffect(() => {
    messageExpirationIntervalRef.current = setInterval(() => {
      const now = Date.now();
      setMessagesState((prev) =>
        prev.filter((msg) => !msg.expirationDate || msg.expirationDate > now)
      );
    }, 1000);

    return () => {
      if (messageExpirationIntervalRef.current) {
        clearInterval(messageExpirationIntervalRef.current);
      }
    };
  }, []);

  const updateActivity = useCallback(() => {
    const currentUserId = userIdRef.current;
    setUsers((prev) => {
      const existing = prev.find((u) => u.id === currentUserId);
      if (existing) {
        return prev.map((u) =>
          u.id === currentUserId ? { ...u, lastActivity: Date.now() } : u
        );
      }
      return [...prev, { id: currentUserId, name: userName, lastActivity: Date.now() }];
    });
  }, [userName]);

  const sendMessage = useCallback(
    (content: string, expirationMinutes?: number) => {
      if (!content.trim()) return;

      const message: ChatMessage = {
        id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        userId: userIdRef.current,
        userName: userName,
        content: content.trim(),
        timestamp: Date.now(),
        expirationDate: expirationMinutes
          ? Date.now() + expirationMinutes * 60 * 1000
          : undefined,
      };

      setMessagesState((prev) => [...prev, message]);
      postMessageRef.current(MessageType.CHAT_MESSAGE, message);
      updateActivity();
    },
    [updateActivity, userName]
  );

  const deleteMessage = useCallback(
    (messageId: string) => {
      const message = messagesState.find((m) => m.id === messageId);
      if (message && message.userId === userIdRef.current) {
        setMessagesState((prev) => prev.filter((m) => m.id !== messageId));
        postMessageRef.current(MessageType.DELETE_MESSAGE, { messageId });
        updateActivity();
      }
    },
    [messagesState, updateActivity]
  );

  const updateCounter = useCallback(
    (delta: number) => {
      const newCounter: CounterState = {
        value: counter.value + delta,
        lastUpdatedBy: userName,
        lastUpdatedAt: Date.now(),
      };
      setCounter(newCounter);
      postMessageRef.current(MessageType.COUNTER_UPDATE, newCounter);
      updateActivity();
    },
    [counter, updateActivity, userName]
  );

  const markTyping = useCallback(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    postMessageRef.current(MessageType.USER_TYPING, { userId: userIdRef.current });
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userIdRef.current ? { ...u, isTyping: true } : u
      )
    );

    typingTimeoutRef.current = setTimeout(() => {
      postMessageRef.current(MessageType.USER_STOPPED_TYPING, { userId: userIdRef.current });
      setUsers((prev) =>
        prev.map((u) =>
          u.id === userIdRef.current ? { ...u, isTyping: false } : u
        )
      );
    }, TYPING_TIMEOUT);
  }, []);

  const stopTyping = useCallback(() => {
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    postMessageRef.current(MessageType.USER_STOPPED_TYPING, { userId: userIdRef.current });
    setUsers((prev) =>
      prev.map((u) =>
        u.id === userIdRef.current ? { ...u, isTyping: false } : u
      )
    );
  }, []);

  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  return {
    users,
    messages: messagesState,
    counter,
    currentUser: {
      id: userIdRef.current,
      name: userName,
    },
    sendMessage,
    deleteMessage,
    updateCounter,
    markTyping,
    stopTyping,
  };
};
