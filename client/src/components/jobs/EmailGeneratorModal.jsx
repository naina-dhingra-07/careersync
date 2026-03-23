import React, { useState, useEffect, useRef } from 'react';
import { generateApplicationEmail, sendApplicationEmail } from '../../utils/api';
import { X, Copy, Check, Sparkles, Loader, Send, Mail, Paperclip, AlertCircle, Upload, FileText } from 'lucide-react';

const EmailGeneratorModal = ({ job, onClose }) => {
  const [emailContent, setEmailContent] = useState('');
  // Always pre-fill with job.companyEmail as the VALUE so the user sees it immediately
  const [companyEmail, setCompanyEmail] = useState(job.companyEmail || '');
  const [isGenerating, setIsGenerating] = useState(true);
  const [isCopied, setIsCopied] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [sendStatus, setSendStatus] = useState(null); // 'success' | 'error' | 'no-email' | null
  const [sendResult, setSendResult] = useState(null); // { sentTo, resumeAttached }
  const [error, setError] = useState('');
  // User-chosen resume file (any PDF they want to attach)
  const [attachedFile, setAttachedFile] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    const fetchEmail = async () => {
      try {
        const response = await generateApplicationEmail(job._id);
        if (response?.data) {
          setEmailContent(response.data);
        } else {
          setError('Failed to parse email response.');
        }
      } catch (err) {
        setError('Server error during AI generation. Please try again.');
      } finally {
        setIsGenerating(false);
      }
    };
    fetchEmail();
  }, [job._id]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      alert('Please select a PDF file.');
      e.target.value = '';
      return;
    }
    setAttachedFile(file);
  };

  const handleRemoveFile = () => {
    setAttachedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleCopy = () => {
    if (emailContent) {
      navigator.clipboard.writeText(emailContent);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const handleSendEmail = async () => {
    const toEmail = companyEmail.trim();
    if (!toEmail) {
      setSendStatus('no-email');
      return;
    }
    setIsSending(true);
    setSendStatus(null);
    setSendResult(null);

    try {
      // Use FormData so we can attach the PDF file
      const formData = new FormData();
      formData.append('recipientEmail', toEmail);
      formData.append('emailBody', emailContent);
      if (attachedFile) {
        formData.append('resumeFile', attachedFile, attachedFile.name);
      }

      const res = await sendApplicationEmailWithFile(job._id, formData);
      setSendResult({ sentTo: res.sentTo || toEmail, resumeAttached: res.resumeAttached });
      setSendStatus('success');
    } catch {
      setSendStatus('error');
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[90vh] overflow-hidden animate-in zoom-in-95 duration-300">

        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-gray-100 bg-gray-50/50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
              <Sparkles size={18} />
            </div>
            <div>
              <h2 className="text-lg font-black text-gray-900 leading-tight">AI Application Letter</h2>
              <p className="text-xs text-gray-500 font-medium">{job.title} at {job.company}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-colors">
            <X size={22} />
          </button>
        </div>

        {/* Company email input — pre-filled from job listing */}
        <div className="px-5 pt-4 pb-3 shrink-0 border-b border-gray-100 space-y-3">
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">
              Company Email Address
            </label>
            <div className="flex gap-2 items-center">
              <div className="relative flex-1">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="email"
                  placeholder="hiring@company.com"
                  value={companyEmail}
                  onChange={(e) => { setCompanyEmail(e.target.value); setSendStatus(null); setSendResult(null); }}
                  className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                />
              </div>
              <button
                onClick={handleSendEmail}
                disabled={isGenerating || !!error || isSending}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-lg text-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm whitespace-nowrap"
              >
                {isSending ? <Loader size={15} className="animate-spin" /> : <Send size={15} />}
                Send Email
              </button>
            </div>

            {/* Status messages */}
            {sendStatus === 'no-email' && (
              <p className="text-xs text-red-500 mt-1.5 font-medium flex items-center gap-1">
                <AlertCircle size={12} /> Please enter a company email address.
              </p>
            )}
            {sendStatus === 'success' && sendResult && (
              <div className="mt-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
                <p className="text-xs text-green-700 font-semibold">
                  ✓ Email sent to <span className="underline">{sendResult.sentTo}</span>
                  {sendResult.resumeAttached
                    ? ' — resume PDF attached'
                    : ' — no resume attached'}
                </p>
              </div>
            )}
            {sendStatus === 'error' && (
              <p className="text-xs text-red-500 mt-1.5 font-medium flex items-center gap-1">
                <AlertCircle size={12} /> Failed to send. Check your SMTP settings or try again.
              </p>
            )}
          </div>

          {/* Resume attachment picker */}
          <div>
            <label className="block text-xs font-bold text-gray-600 mb-1.5 uppercase tracking-wide">
              Attach Resume PDF <span className="text-gray-400 font-normal normal-case tracking-normal">(optional)</span>
            </label>
            {attachedFile ? (
              <div className="flex items-center gap-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
                <FileText size={14} className="text-green-600 shrink-0" />
                <span className="text-xs font-semibold text-green-700 flex-1 truncate">{attachedFile.name}</span>
                <button
                  onClick={handleRemoveFile}
                  className="text-green-500 hover:text-red-500 transition-colors"
                  title="Remove file"
                >
                  <X size={14} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center gap-2 px-3 py-2 w-full border border-dashed border-gray-300 hover:border-blue-400 hover:bg-blue-50 rounded-lg text-xs text-gray-500 hover:text-blue-600 font-medium transition-all"
              >
                <Upload size={14} />
                Click to upload any PDF resume
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleFileChange}
            />
          </div>
        </div>

        {/* Email content */}
        <div className="flex-1 overflow-y-auto p-5 bg-gray-50">
          {isGenerating ? (
            <div className="flex flex-col items-center justify-center h-56 text-blue-600">
              <Loader className="animate-spin mb-3" size={36} />
              <p className="font-semibold animate-pulse text-sm">Drafting your application...</p>
              <p className="text-xs text-gray-400 mt-1">Integrating your resume profile data.</p>
            </div>
          ) : error ? (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl border border-red-100 text-center text-sm font-medium">
              {error}
            </div>
          ) : (
            <textarea
              className="w-full h-full min-h-[300px] p-4 text-gray-700 text-sm leading-relaxed rounded-xl border border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 resize-none outline-none"
              value={emailContent}
              onChange={(e) => setEmailContent(e.target.value)}
            />
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-100 flex justify-between items-center bg-white shrink-0">
          <p className="text-xs text-gray-400">
            {companyEmail.trim()
              ? <>Sending to: <span className="font-semibold text-gray-600">{companyEmail.trim()}</span></>
              : 'Enter a recipient email above'}
          </p>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-5 py-2 rounded-lg text-gray-600 font-bold hover:bg-gray-100 transition-colors text-sm">
              Close
            </button>
            <button
              onClick={handleCopy}
              disabled={isGenerating || !!error}
              className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold flex items-center gap-2 shadow-sm disabled:opacity-50 disabled:cursor-not-allowed transition-all text-sm"
            >
              {isCopied ? <Check size={16} /> : <Copy size={16} />}
              {isCopied ? 'Copied!' : 'Copy'}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

// Helper — sends with FormData so the PDF file is included as a multipart upload
async function sendApplicationEmailWithFile(jobId, formData) {
  const { default: api } = await import('../../utils/api');
  const res = await api.post(`/jobs/${jobId}/send-email`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}

export default EmailGeneratorModal;
