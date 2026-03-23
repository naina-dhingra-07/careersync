import React, { useState, useRef } from 'react';
import { Send, Paperclip, X } from 'lucide-react';
import { sendMessage, sendMessageWithAttachment } from '../../utils/api';

const MessageInput = ({ onSend, disabled, recipientId }) => {
  const [text, setText] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setError('Only PDF files are allowed');
      e.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError('File must be under 5MB');
      e.target.value = '';
      return;
    }

    setError('');
    setAttachment(file);
    e.target.value = '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if ((!text.trim() && !attachment) || disabled) return;

    try {
      let res;
      if (attachment) {
        res = await sendMessageWithAttachment(recipientId, text.trim(), attachment);
      } else {
        res = await sendMessage(recipientId, text.trim());
      }
      setText('');
      setAttachment(null);
      setError('');
      if (onSend) onSend(res.data);
    } catch (err) {
      console.error('Failed to send message', err);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <div className="border-t border-gray-100 bg-white">
      {error && (
        <p className="px-4 pt-2 text-xs text-red-500">{error}</p>
      )}
      {attachment && (
        <div className="flex items-center gap-2 px-4 pt-2">
          <span className="flex items-center gap-1 bg-blue-50 text-blue-700 text-xs px-2 py-1 rounded-full border border-blue-200">
            <Paperclip size={11} />
            {attachment.name}
            <button
              type="button"
              onClick={() => setAttachment(null)}
              className="ml-1 hover:text-blue-900"
            >
              <X size={11} />
            </button>
          </span>
        </div>
      )}
      <form onSubmit={handleSubmit} className="flex items-end gap-2 p-4">
        <input
          type="file"
          accept=".pdf"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current.click()}
          disabled={disabled}
          className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-blue-600 transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
          title="Attach PDF"
        >
          <Paperclip size={18} />
        </button>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a message... (Enter to send)"
          disabled={disabled}
          rows={1}
          className="flex-1 resize-none border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all max-h-32 overflow-y-auto disabled:opacity-50"
          style={{ minHeight: '42px' }}
        />
        <button
          type="submit"
          disabled={(!text.trim() && !attachment) || disabled}
          className="w-10 h-10 flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-colors disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};

export default MessageInput;
