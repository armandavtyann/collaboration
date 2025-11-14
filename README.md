# Cross-Tab Collaboration Dashboard

A real-time collaboration dashboard that synchronizes user activity across multiple browser tabs using the `react-broadcast-sync` library.

## Features

### ✅ Core Requirements (All Implemented)

1. **Custom Hook (`useCollaborativeSession`)**
   - Sets up broadcast channel using `react-broadcast-sync`
   - Manages internal state for users, chat messages, and counter
   - Exposes state and actions: `users`, `messages`, `counter`, `sendMessage()`, `updateCounter()`, `markTyping()`, `stopTyping()`, `deleteMessage()`
   - Handles cross-tab communication via BroadcastChannel API

2. **User Presence System**
   - Detects and displays active users (based on browser tabs)
   - Shows user list with:
     - Randomly generated usernames (e.g., "SwiftTiger", "BrightEagle")
     - Last activity timestamp
   - Visual indicators for when users join (green highlight animation)
   - Typing indicators with animated pulse

3. **Shared Counter**
   - Counter synchronized across all tabs
   - Increment/decrement buttons
   - Shows which user performed the last action
   - Displays timestamp of last action

4. **Real-time Chat**
   - Text area for message writing
   - Typing indicators when users are actively typing
   - Synchronized conversation content across all tabs
   - Each message displays:
     - User who sent it
     - Timestamp
   - Users can delete **their own** messages (synced across tabs)
   - Messages with expiration time (optional, in minutes)
   - Expired messages are automatically removed

5. **Technical Standards**
   - ✅ Proper error handling and cleanup
   - ✅ Full TypeScript support with well-defined types
   - ✅ Modular, reusable components and hooks
   - ✅ Clean, readable code structure
   - ✅ State rehydration on page load (syncs existing state from other tabs)

## Setup Instructions

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Install dependencies:

```bash
npm install
```

2. Run the development server:

```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

4. **To test cross-tab synchronization:**
   - Open multiple tabs/windows to the same URL
   - Each tab will have a unique user identity
   - All actions (chat, counter, user presence) will sync in real-time across tabs

## Project Structure

```
src/
├── app/
│   ├── page.tsx              # Main dashboard page
│   ├── layout.tsx            # Root layout
│   └── globals.css           # Global styles
├── components/
│   ├── Chat.tsx              # Chat component with typing indicators
│   ├── SharedCounter.tsx     # Synchronized counter component
│   └── UserPresence.tsx      # User list with presence indicators
├── hooks/
│   └── useCollaborativeSession.ts  # Custom hook for collaboration state
└── types/
    └── collaboration.ts      # TypeScript type definitions
```

## Implementation Details

### Custom Hook Architecture

The `useCollaborativeSession` hook:

- Uses `useBroadcastChannel` from `react-broadcast-sync` for cross-tab communication
- Generates unique user IDs stored in `sessionStorage` (persists per tab session)
- Generates random usernames (adjective + noun combination)
- Implements heartbeat system (updates user activity every 5 seconds)
- Handles state synchronization on initial load
- Manages typing timeouts (3 seconds)
- Automatically cleans up expired messages

### Message Types

The system uses the following broadcast message types:

- `USER_JOIN` - User joins the session
- `USER_LEAVE` - User leaves the session
- `USER_TYPING` - User starts typing
- `USER_STOPPED_TYPING` - User stops typing
- `CHAT_MESSAGE` - New chat message
- `DELETE_MESSAGE` - Delete a message
- `COUNTER_UPDATE` - Counter value change
- `STATE_SYNC` - Request state synchronization
- `STATE_SYNC_RESPONSE` - Response with current state

### State Management

- **Users**: Array of active users with activity timestamps
- **Messages**: Array of chat messages with optional expiration dates
- **Counter**: Current value with last update metadata

### Features in Detail

#### Message Expiration
- Users can set an expiration time (in minutes) when sending a message
- Expired messages are automatically filtered out from the UI
- Expiration countdown is displayed on messages with expiration dates

#### Typing Indicators
- Detects when users are typing in the chat input
- Shows "X is typing..." indicator
- Automatically stops after 3 seconds of inactivity
- Visual typing indicator on user avatars

#### User Presence
- Real-time user list with activity status
- Visual join animations (green highlight)
- Activity timestamps ("just now", "5s ago", "2m ago")
- Current user is highlighted in blue

## Technologies Used

- **Next.js 16** - React framework
- **React 19** - UI library
- **TypeScript** - Type safety
- **Tailwind CSS 4** - Styling
- **react-broadcast-sync** - Cross-tab synchronization

## Browser Compatibility

This app uses the BroadcastChannel API, which is supported in:
- Chrome 54+
- Firefox 38+
- Edge 79+
- Safari 15.4+

## Development

### Build for Production

```bash
npm run build
npm start
```

### Linting

```bash
npm run lint
```

## Testing the Collaboration Features

1. **Open multiple tabs** to `http://localhost:3000`
2. **Send messages** in one tab - they appear instantly in all tabs
3. **Type in chat** - see typing indicators in other tabs
4. **Increment/decrement counter** - changes sync across tabs
5. **Close a tab** - user disappears from the user list in other tabs
6. **Send expiring messages** - watch them disappear after the expiration time
7. **Delete your own messages** - deletions sync across tabs

## Notes

- Each browser tab gets a unique user ID stored in `sessionStorage`
- User IDs persist for the browser session (until tab is closed)
- State is synchronized when new tabs are opened
- The app uses BroadcastChannel API for real-time communication (no server required)
- All synchronization happens client-side via browser APIs

## License

This project was created as a React Developer Assignment.
