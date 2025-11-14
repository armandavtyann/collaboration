'use client';

import { useEffect, useState } from 'react';
import { useCurrentTime, formatTimestamp } from '@/hooks/useCurrentTime';
import type { User } from '@/types/collaboration';

interface UserPresenceProps {
  users: User[];
  currentUserId: string;
}

export default function UserPresence({ users, currentUserId }: UserPresenceProps) {
  const [recentJoins, setRecentJoins] = useState<Set<string>>(new Set());
  const currentTime = useCurrentTime();

  useEffect(() => {
    users.forEach((user) => {
      if (!recentJoins.has(user.id) && user.id !== currentUserId) {
        setRecentJoins((prev) => new Set([...prev, user.id]));
        setTimeout(() => {
          setRecentJoins((prev) => {
            const next = new Set(prev);
            next.delete(user.id);
            return next;
          });
        }, 2000);
      }
    });
  }, [users, currentUserId, recentJoins]);

  const sortedUsers = [...users].sort((a, b) => b.lastActivity - a.lastActivity);

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-md p-6 border border-zinc-200 dark:border-zinc-800">
      <h2 className="text-xl font-semibold mb-4 text-zinc-900 dark:text-zinc-50">
        Active Users ({users.length})
      </h2>
      <div className="space-y-2">
        {sortedUsers.length === 0 ? (
          <p className="text-zinc-500 dark:text-zinc-400 text-sm">No active users</p>
        ) : (
          sortedUsers.map((user) => {
            const isCurrentUser = user.id === currentUserId;
            const isNewJoin = recentJoins.has(user.id);
            const isTyping = user.isTyping;

            return (
              <div
                key={user.id}
                className={`flex items-center justify-between p-3 rounded-lg transition-all duration-300 ${
                  isNewJoin
                    ? 'bg-green-50 dark:bg-green-900/20 border-2 border-green-300 dark:border-green-700'
                    : 'bg-zinc-50 dark:bg-zinc-800/50 border border-zinc-200 dark:border-zinc-700'
                }`}
              >
                <div className="flex items-center gap-3 flex-1">
                  <div className="relative">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm ${
                        isCurrentUser
                          ? 'bg-blue-500 text-white'
                          : 'bg-zinc-400 dark:bg-zinc-600 text-white'
                      }`}
                    >
                      {user.name.charAt(0)}
                    </div>
                    {isTyping && (
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white dark:border-zinc-900 animate-pulse" />
                    )}
                    <div
                      className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white dark:border-zinc-900 ${
                        isCurrentUser ? 'bg-blue-500' : 'bg-green-500'
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-medium truncate ${
                          isCurrentUser
                            ? 'text-blue-600 dark:text-blue-400'
                            : 'text-zinc-900 dark:text-zinc-50'
                        }`}
                      >
                        {user.name}
                        {isCurrentUser && (
                          <span className="text-xs text-zinc-500 dark:text-zinc-400 ml-1">
                            (You)
                          </span>
                        )}
                      </span>
                      {isNewJoin && (
                        <span className="text-xs bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-0.5 rounded-full animate-pulse">
                          Joined
                        </span>
                      )}
                    </div>
                    {isTyping ? (
                      <p className="text-xs text-green-600 dark:text-green-400 italic">
                        typing...
                      </p>
                    ) : (
                      <p className="text-xs text-zinc-500 dark:text-zinc-400">
                        Active {formatTimestamp(user.lastActivity, currentTime)}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
