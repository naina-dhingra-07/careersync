import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getConversationList, getConversation } from '../../utils/api';
import ChatList from './ChatList';
import MessageInput from './MessageInput';
import { MessageCircle, ArrowLeft, Loader, Paperclip } from 'lucide-react';

const ChatInterface = ({ initialContact, contacts = [] }) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [selectedUser, setSelectedUser] = useState(initialContact || null);
  const [messages, setMessages] = useState([]);
  const [loadingConvos, setLoadingConvos] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const messagesEndRef = useRef(null);
  const pollRef = useRef(null);

  const scrollToBottom = () => messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });

  const loadConversations = useCallback(async () => {
    try {
      const res = await getConversationList();
      setConversations(res.data || []);
    } catch (err) {
      console.error('Failed to load conversations', err);
    } finally {
      setLoadingConvos(false);
    }
  }, []);

  useEffect(() => { loadConversations(); }, [loadConversations]);

  // Merge contacts (students with no prior messages) into the sidebar list
  const mergedList = React.useMemo(() => {
    const existingIds = new Set(conversations.map((c) => c.user._id));
    const extras = contacts
      .filter((c) => !existingIds.has(c._id))
      .map((c) => ({ user: c, lastMessage: null, unreadCount: 0 }));
    return [...conversations, ...extras];
  }, [conversations, contacts]);

  useEffect(() => { loadConversations(); }, [loadConversations]);

  const loadMessages = useCallback(async () => {
    if (!selectedUser) return;
    try {
      const res = await getConversation(selectedUser._id);
      setMessages(res.data || []);
    } catch (err) {
      console.error('Failed to load messages', err);
    }
  }, [selectedUser]);

  useEffect(() => {
    if (!selectedUser) return;
    setLoadingMessages(true);
    loadMessages().finally(() => setLoadingMessages(false));
    pollRef.current = setInterval(loadMessages, 3000);
    return () => clearInterval(pollRef.current);
  }, [selectedUser, loadMessages]);

  useEffect(() => { scrollToBottom(); }, [messages]);

  const handleSend = (newMessage) => {
    if (newMessage) {
      setMessages((prev) => [...prev, newMessage]);
    }
    loadConversations();
  };

  const handleSelectUser = (u) => { setSelectedUser(u); setMessages([]); };

  const formatTime = (dateStr) => new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="flex h-[600px] bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Sidebar */}
      <div className={`w-72 border-r border-gray-100 flex flex-col shrink-0 ${selectedUser ? 'hidden md:flex' : 'flex'}`}>
        <div className="p-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-800 flex items-center gap-2 text-sm">
            <MessageCircle size={16} className="text-blue-500" /> Messages
          </h3>
        </div>
        {loadingConvos ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader className="animate-spin text-blue-500" size={24} />
          </div>
        ) : (
          <ChatList conversations={mergedList} selectedId={selectedUser?._id} onSelect={handleSelectUser} currentUserId={user?._id} />
        )}
      </div>

      {/* Main area */}
      <div className={`flex-1 flex flex-col ${!selectedUser ? 'hidden md:flex' : 'flex'}`}>
        {!selectedUser ? (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-400">
            <MessageCircle size={48} className="mb-4 opacity-30" />
            <p className="font-medium text-sm">Select a conversation to start chatting</p>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100 bg-gray-50/50">
              <button onClick={() => setSelectedUser(null)} className="md:hidden p-1 text-gray-400 hover:text-gray-600">
                <ArrowLeft size={20} />
              </button>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm ${selectedUser.role === 'teacher' ? 'bg-purple-500' : 'bg-blue-500'}`}>
                {selectedUser.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-bold text-sm text-gray-800">{selectedUser.name}</p>
                <p className="text-xs text-gray-400 capitalize">{selectedUser.role}</p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 bg-gray-50/30">
              {loadingMessages ? (
                <div className="flex-1 flex items-center justify-center"><Loader className="animate-spin text-blue-500" size={24} /></div>
              ) : messages.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">No messages yet. Say hello!</div>
              ) : (
                messages.map((msg) => {
                  const fromId = typeof msg.from === 'object' ? msg.from._id : msg.from;
                  const isMe = fromId === user?._id;
                  return (
                    <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-[70%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${isMe ? 'bg-blue-600 text-white rounded-br-sm' : 'bg-white text-gray-800 rounded-bl-sm shadow-sm border border-gray-100'}`}>
                        <p>{msg.content}</p>
                        {msg.attachmentUrl && (
                          <a
                            href={`http://localhost:5001${msg.attachmentUrl}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 mt-1 text-xs underline opacity-80 hover:opacity-100"
                          >
                            <Paperclip size={12} /> {msg.attachmentName || 'attachment.pdf'}
                          </a>
                        )}
                        <p className={`text-[10px] mt-1 ${isMe ? 'text-blue-200' : 'text-gray-400'}`}>{formatTime(msg.createdAt)}</p>
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={messagesEndRef} />
            </div>

            <MessageInput onSend={handleSend} disabled={false} recipientId={selectedUser._id} />
          </>
        )}
      </div>
    </div>
  );
};

export default ChatInterface;
