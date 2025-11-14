'use client';

import { useCollaborativeSession } from '@/hooks/useCollaborativeSession';
import UserPresence from '@/components/UserPresence';
import SharedCounter from '@/components/SharedCounter';
import Chat from '@/components/Chat';

export default function Dashboard() {
  const {
    users,
    messages,
    counter,
    currentUser,
    sendMessage,
    deleteMessage,
    updateCounter,
    markTyping,
    stopTyping,
  } = useCollaborativeSession();

  const typingUsers = users
    .filter((u) => u.isTyping && u.id !== currentUser.id)
    .map((u) => u.name);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            Cross-Tab Collaboration Dashboard
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Real-time synchronization across browser tabs
          </p>
          <div className="mt-4 inline-block px-4 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
            <p className="text-sm text-blue-800 dark:text-blue-300">
              You are: <span className="font-semibold">{currentUser.name}</span>
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1">
            <UserPresence users={users} currentUserId={currentUser.id} />
          </div>

          <div className="lg:col-span-1">
            <Chat
              messages={messages}
              currentUserId={currentUser.id}
              onSendMessage={sendMessage}
              onDeleteMessage={deleteMessage}
              onTyping={markTyping}
              onStopTyping={stopTyping}
              typingUsers={typingUsers}
            />
          </div>

          <div className="lg:col-span-1">
            <SharedCounter
              counter={counter}
              onIncrement={() => updateCounter(1)}
              onDecrement={() => updateCounter(-1)}
            />
          </div>
        </div>

        <footer className="mt-8 text-center text-sm text-zinc-500 dark:text-zinc-400">
          <p>
            Open multiple tabs to see real-time synchronization in action. All changes sync
            instantly across tabs using BroadcastChannel API.
          </p>
        </footer>
      </div>
    </div>
  );
}
