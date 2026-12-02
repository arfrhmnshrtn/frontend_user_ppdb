import { useState, useRef, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  FaRobot,
  FaUser,
  FaPaperPlane,
  FaArrowLeft,
  FaTrashAlt,
  FaLightbulb,
  FaInfoCircle,
  FaCopy,
  FaCheck,
  FaPlus,
  FaExclamationTriangle,
} from 'react-icons/fa';
import PageTransition from '../components/PageTransition';

const MAX_MESSAGE_LENGTH = 1000;
const MAX_HISTORY_TO_SEND = 10;

const INITIAL_MESSAGE = {
  id: 'welcome-msg',
  sender: 'ai',
  text: 'Halo! Saya Asisten AI resmi PPDB SMKN 1 Simpang Pematang. Ada yang bisa saya bantu terkait pendaftaran, persyaratan berkas, jurusan, kuota, jadwal ujian, atau alur seleksi?',
  time: 'Baru saja',
};

const SUGGESTED_QUESTIONS = [
  'Bagaimana cara mendaftar PPDB?',
  'Apa saja persyaratan pendaftaran?',
  'Jurusan apa saja yang tersedia?',
  'Bagaimana proses seleksi PPDB?',
  'Bagaimana cara memperbaiki dokumen yang direvisi?',
];

function renderInlineMarkdown(text) {
  const tokens = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((token, idx) => {
    if (token.startsWith('**') && token.endsWith('**') && token.length > 4) {
      return (
        <strong key={idx} className="font-extrabold text-slate-900">
          {token.slice(2, -2)}
        </strong>
      );
    }
    if (token.startsWith('`') && token.endsWith('`') && token.length > 2) {
      return (
        <code
          key={idx}
          className="px-1.5 py-0.5 bg-slate-100 text-blue-700 font-mono text-xs rounded"
        >
          {token.slice(1, -1)}
        </code>
      );
    }
    return <span key={idx}>{token}</span>;
  });
}

function MarkdownMessage({ text }) {
  const lines = String(text || '').split('\n');
  const elements = [];
  let listItems = [];
  let listType = null;

  const flushList = (keyPrefix) => {
    if (listItems.length === 0) return;
    if (listType === 'ol') {
      elements.push(
        <ol
          key={`${keyPrefix}-ol`}
          className="list-decimal pl-5 space-y-1 my-2 text-slate-800"
        >
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item)}</li>
          ))}
        </ol>,
      );
    } else {
      elements.push(
        <ul
          key={`${keyPrefix}-ul`}
          className="list-disc pl-5 space-y-1 my-2 text-slate-800"
        >
          {listItems.map((item, idx) => (
            <li key={idx}>{renderInlineMarkdown(item)}</li>
          ))}
        </ul>,
      );
    }
    listItems = [];
    listType = null;
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();

    if (!line) {
      flushList(`empty-${index}`);
      return;
    }

    const unorderedMatch = line.match(/^[-*]\s+(.+)$/);
    if (unorderedMatch) {
      if (listType !== 'ul') flushList(`switch-${index}`);
      listType = 'ul';
      listItems.push(unorderedMatch[1]);
      return;
    }

    const orderedMatch = line.match(/^\d+[.)]\s+(.+)$/);
    if (orderedMatch) {
      if (listType !== 'ol') flushList(`switch-${index}`);
      listType = 'ol';
      listItems.push(orderedMatch[1]);
      return;
    }

    flushList(`para-${index}`);

    if (line.startsWith('### ')) {
      elements.push(
        <h4 key={index} className="font-extrabold text-slate-900 mt-2 mb-1">
          {renderInlineMarkdown(line.slice(4))}
        </h4>,
      );
    } else if (line.startsWith('## ')) {
      elements.push(
        <h3
          key={index}
          className="font-extrabold text-base text-slate-900 mt-2 mb-1"
        >
          {renderInlineMarkdown(line.slice(3))}
        </h3>,
      );
    } else {
      elements.push(
        <p key={index} className="mb-1.5 last:mb-0">
          {renderInlineMarkdown(line)}
        </p>,
      );
    }
  });

  flushList('end');
  return <div className="space-y-1">{elements}</div>;
}

export default function ChatAI() {
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [quota, setQuota] = useState({ limit: 20, used: 0, remaining: 20 });
  const chatEndRef = useRef(null);

  const apiBaseUrl = import.meta.env.VITE_API_URL;
  const isQuotaExhausted = quota && quota.remaining <= 0;

  const getHeaders = () => {
    const headers = {
      'Content-Type': 'application/json',
      'ngrok-skip-browser-warning': 'true',
    };
    const token = localStorage.getItem('token');
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    return headers;
  };

  const fetchQuota = useCallback(async () => {
    try {
      const response = await fetch(`${apiBaseUrl}/ai-chat/quota`, {
        method: 'GET',
        headers: getHeaders(),
      });
      if (response.ok) {
        const resData = await response.json();
        if (resData?.success && resData?.data) {
          setQuota(resData.data);
        }
      }
    } catch {
      // Abaikan error silent saat inisialisasi kuota
    }
  }, [apiBaseUrl]);

  useEffect(() => {
    fetchQuota();
  }, [fetchQuota]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const submitPrompt = async (rawText) => {
    const cleanText = rawText.trim();
    if (!cleanText || isTyping) return;

    if (cleanText.length > MAX_MESSAGE_LENGTH) {
      setErrorMsg(
        `Pesan terlalu panjang. Maksimal ${MAX_MESSAGE_LENGTH} karakter.`,
      );
      return;
    }

    if (isQuotaExhausted) {
      setErrorMsg(
        'Maaf, kamu telah mencapai batas penggunaan AI Chat hari ini. Silakan mencoba kembali besok.',
      );
      return;
    }

    setErrorMsg('');
    const now = new Date().toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: cleanText,
      time: now,
    };

    // Bangun riwayat percakapan (kecuali pesan pembuka statis), maksimal 10 pesan terakhir
    const historyPayload = messages
      .filter((m) => m.id !== 'welcome-msg' && !m.isError)
      .slice(-MAX_HISTORY_TO_SEND)
      .map((m) => ({
        role: m.sender === 'user' ? 'user' : 'model',
        text: m.text,
      }));

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    try {
      const response = await fetch(`${apiBaseUrl}/ai-chat/message`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({
          message: cleanText,
          history: historyPayload,
        }),
      });

      const resData = await response.json().catch(() => ({}));

      if (!response.ok || !resData.success) {
        const serverMsg =
          resData?.message ||
          'Terjadi kesalahan saat menghubungi layanan Asisten AI.';
        throw new Error(serverMsg);
      }

      if (resData.data?.quota) {
        setQuota(resData.data.quota);
      }

      const aiReplyText =
        resData.data?.reply ||
        'Maaf, saya belum dapat memberikan jawaban saat ini.';

      const aiMsg = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: aiReplyText,
        time: new Date().toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }),
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (error) {
      const friendlyMessage =
        error?.message ||
        'Layanan AI sedang mengalami gangguan. Silakan coba lagi nanti.';
      setErrorMsg(friendlyMessage);
      fetchQuota();
    } finally {
      setIsTyping(false);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    submitPrompt(inputText);
  };

  const handleQuickQuestion = (question) => {
    if (isTyping || isQuotaExhausted) return;
    submitPrompt(question);
  };

  const handleNewOrClearChat = () => {
    if (isTyping) return;
    setMessages([INITIAL_MESSAGE]);
    setErrorMsg('');
  };

  const handleCopyMessage = async (id, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Fallback jika clipboard API diblokir
    }
  };

  return (
    <PageTransition>
      <div className="bg-slate-50 h-screen py-4 sm:py-6 px-3 sm:px-6 lg:px-8 font-sans flex flex-col">
        <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col min-h-0">
          {/* MAIN CHAT CONTAINER */}
          <div className="bg-white border border-slate-200 shadow-xl shadow-slate-200/50 flex-1 flex flex-col overflow-hidden min-h-0">
            {/* CHAT HEADER */}
            <div className="bg-slate-900 text-white px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-800">
              <div className="flex items-center gap-3 sm:gap-4">
                <div className="w-11 h-11 sm:w-12 sm:h-12 bg-blue-600 text-white flex items-center justify-center text-2xl shrink-0 shadow-md">
                  <FaRobot />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-base sm:text-lg font-black tracking-tight">
                      Asisten AI PPDB
                    </h1>
                    <span className="bg-blue-600/30 border border-blue-400/40 text-blue-300 text-[10px] font-extrabold uppercase px-2 py-0.5 tracking-widest">
                      24/7 Online
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">
                    Layanan Informasi Resmi PPDB SMKN 1 Simpang Pematang
                  </p>
                </div>
              </div>
            </div>

            {/* INFO BANNER */}
            <div className="bg-blue-50 border-b border-blue-100 px-4 sm:px-6 py-2.5 flex items-center gap-2.5 text-xs text-blue-800 font-semibold">
              <FaInfoCircle className="text-blue-600 shrink-0" />
              <span>
                Tanyakan informasi seputar pendaftaran, persyaratan berkas, jurusan, kuota, jadwal ujian, atau alur seleksi PPDB.
              </span>
            </div>

            {/* ERROR / QUOTA EXHAUSTED BANNER */}
            {(errorMsg || isQuotaExhausted) && (
              <div className="bg-red-50 border-b border-red-200 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 text-xs text-red-700 font-bold">
                <div className="flex items-center gap-2">
                  <FaExclamationTriangle className="text-red-500 shrink-0" />
                  <span>
                    {errorMsg ||
                      'Batas penggunaan harian AI Chat Anda telah habis. Silakan kembali besok.'}
                  </span>
                </div>
                {errorMsg && (
                  <button
                    type="button"
                    onClick={() => setErrorMsg('')}
                    className="text-red-500 hover:text-red-700 underline shrink-0"
                  >
                    Tutup
                  </button>
                )}
              </div>
            )}

            {/* MESSAGES AREA */}
            <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-5 bg-slate-50/50">
              {messages.map((msg) => {
                const isAI = msg.sender === 'ai';
                const isCopied = copiedId === msg.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-3 ${isAI ? 'justify-start' : 'justify-end'}`}
                  >
                    {isAI && (
                      <div className="w-9 h-9 bg-blue-600 text-white flex items-center justify-center text-base shrink-0 mt-0.5">
                        <FaRobot />
                      </div>
                    )}

                    <div
                      className={`max-w-[85%] sm:max-w-[75%] ${isAI ? '' : 'text-right'}`}
                    >
                      <div className="flex items-center gap-2 mb-1 text-[11px] font-bold text-slate-400">
                        {isAI ? (
                          <>
                            <span className="text-slate-700">Asisten AI</span>
                            <span>&bull;</span>
                            <span>{msg.time}</span>
                          </>
                        ) : (
                          <>
                            <span className="ml-auto">{msg.time}</span>
                            <span>&bull;</span>
                            <span className="text-blue-600">Anda</span>
                          </>
                        )}
                      </div>

                      <div
                        className={`p-4 text-sm leading-relaxed font-medium shadow-sm ${
                          isAI
                            ? 'bg-white border border-slate-200 text-slate-800 text-left'
                            : 'bg-blue-600 text-white text-left'
                        }`}
                      >
                        {isAI ? (
                          <MarkdownMessage text={msg.text} />
                        ) : (
                          <p className="whitespace-pre-wrap">{msg.text}</p>
                        )}

                        {isAI && (
                          <div className="mt-3 pt-2 border-t border-slate-100 flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg.id, msg.text)}
                              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-400 hover:text-blue-600 transition-colors"
                            >
                              {isCopied ? (
                                <>
                                  <FaCheck className="text-emerald-500" />
                                  <span className="text-emerald-600">
                                    Tersalin
                                  </span>
                                </>
                              ) : (
                                <>
                                  <FaCopy />
                                  <span>Salin Jawaban</span>
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {!isAI && (
                      <div className="w-9 h-9 bg-slate-800 text-white flex items-center justify-center text-sm shrink-0 mt-0.5">
                        <FaUser />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* TYPING INDICATOR */}
              {isTyping && (
                <div className="flex items-start gap-3 justify-start">
                  <div className="w-9 h-9 bg-blue-600 text-white flex items-center justify-center text-base shrink-0 mt-0.5">
                    <FaRobot />
                  </div>
                  <div className="bg-white border border-slate-200 px-4 py-3 text-xs font-bold text-slate-500 shadow-sm flex items-center gap-2">
                    <span className="inline-flex gap-1">
                      <span className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" />
                      <span
                        className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                        style={{ animationDelay: '0.15s' }}
                      />
                      <span
                        className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"
                        style={{ animationDelay: '0.3s' }}
                      />
                    </span>
                    <span>Asisten AI sedang mengetik...</span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* QUICK QUESTIONS SUGGESTIONS (Hanya tampil sebelum user mengirim pesan) */}
            {messages.length === 1 && (
              <div className="px-4 sm:px-6 py-3 bg-white border-t border-slate-100">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                  <FaLightbulb className="text-blue-500" /> Pertanyaan yang Disarankan:
                </p>
                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_QUESTIONS.map((q, index) => (
                    <button
                      key={index}
                      type="button"
                      disabled={isTyping || isQuotaExhausted}
                      onClick={() => handleQuickQuestion(q)}
                      className="text-xs font-bold text-slate-600 bg-slate-100 hover:bg-blue-50 hover:text-blue-600 border border-slate-200 hover:border-blue-300 px-3 py-1.5 transition-colors text-left disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* CHAT INPUT FORM */}
            <form
              onSubmit={handleSendMessage}
              className="p-3 sm:p-4 bg-white border-t border-slate-200 flex items-center gap-2 sm:gap-3"
            >
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={inputText}
                  maxLength={MAX_MESSAGE_LENGTH}
                  disabled={isTyping || isQuotaExhausted}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={
                    isQuotaExhausted
                      ? 'Kuota chat hari ini sudah habis...'
                      : 'Ketik pertanyaan seputar PPDB di sini...'
                  }
                  className="w-full border border-slate-300 focus:border-blue-600 focus:outline-none px-4 py-3 text-sm font-medium text-slate-800 bg-slate-50 focus:bg-white transition-colors disabled:bg-slate-100 disabled:text-slate-400"
                />
              </div>
              <button
                type="submit"
                disabled={isTyping || !inputText.trim() || isQuotaExhausted}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 sm:px-6 py-3 font-bold text-sm flex items-center gap-2 transition-all active:scale-95 shadow-md shadow-blue-200 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>{isTyping ? 'Mengirim...' : 'Kirim'}</span>
                <FaPaperPlane className="text-xs" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
