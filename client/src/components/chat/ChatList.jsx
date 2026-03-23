import React from 'react';
import { MessageCircle } from 'lucide-react';

const ChatList = ({ conversations, selectedId, onSelect, currentUserId }) => {
  if (conversations.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-gray-400 p-6 text-center">
        <MessageCircle size={36} className="mb-3 opacity-40" />
        <p className="text-sm font-medium">No conversations yet</p>
        <p className="text-xs mt-1">Messages will appear here</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col overflow-y-auto">
      {conversations.map(({ user, lastMessage, unreadCount }) => {
        const isSelected = selectedId === user._id;
        const isFromMe = lastMessage?.from?._id === currentUserId;
        const preview = !lastMessage
          ? 'No messages yet'
          : isFromMe
          ? `You: ${lastMessage.content}`
          : lastMessage.content;

        return (
          <button
            key={user._id}
            onClick={() => onSelect(user)}
            className={`flex items-center gap-3 px-4 py-3 text-left transition-colors border-b border-gray-50 hover:bg-gray-50 ${
              isSelected ? 'bg-blue-50 border-l-2 border-l-blue-500' : ''
            }`}
          >
            {/* Avatar */}
            <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0 ${
              user.role === 'teacher' ? 'bg-purple-500' : 'bg-blue-500'
            }`}>
              {user.name.charAt(0).toUpperCase()}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-sm text-gray-800 truncate">{user.name}</span>
                {unreadCount > 0 && (
                  <span className="ml-2 bg-blue-600 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center shrink-0">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-400 truncate mt-0.5">{preview}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
};

export default ChatList;
