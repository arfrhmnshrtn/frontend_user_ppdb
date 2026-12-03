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
          className="px-1.5 py-0.5 bg-emerald-50 text-[#065f46] border border-emerald-200 font-mono text-xs"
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
      <div className="bg-slate-100 h-[100dvh] p-0 sm:py-5 sm:px-6 lg:px-8 font-sans flex flex-col">
        <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col min-h-0">
          {/* TOP BAR NAVIGATION */}
          <div className="flex items-center justify-between gap-2 px-3 py-2 sm:px-0 sm:py-0 sm:mb-3 bg-white sm:bg-transparent border-b border-slate-200 sm:border-b-0">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 sm:gap-2 text-xs sm:text-sm font-bold text-slate-700 hover:text-[#065f46] bg-slate-50 sm:bg-white border border-slate-200 hover:border-[#065f46] px-2.5 sm:px-3.5 py-1.5 sm:py-2 transition-colors shadow-sm"
            >
              <FaArrowLeft />
              <span>Beranda</span>
            </Link>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <div
                className={`px-2.5 sm:px-3 py-1.5 sm:py-2 text-[11px] sm:text-xs font-extrabold border shadow-sm ${
                  isQuotaExhausted
                    ? 'bg-red-50 border-red-300 text-red-700'
                    : 'bg-[#064e3b] border-[#065f46] text-white'
                }`}
              >
                Kuota: {quota.remaining}/{quota.limit}
              </div>

              {messages.length > 1 && (
                <button
                  type="button"
                  onClick={handleNewOrClearChat}
                  disabled={isTyping}
                  className="inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-bold text-slate-600 hover:text-red-600 bg-slate-50 sm:bg-white border border-slate-200 hover:border-red-300 px-2.5 sm:px-3 py-1.5 sm:py-2 transition-colors shadow-sm disabled:opacity-50"
                >
                  <FaTrashAlt />
                  <span className="hidden sm:inline">Reset Chat</span>
                  <span className="sm:hidden">Reset</span>
                </button>
              )}
            </div>
          </div>

          {/* MAIN CHAT CONTAINER */}
          <div className="bg-white border-0 sm:border sm:border-slate-200 border-t-4 border-t-[#facc15] shadow-2xl shadow-emerald-950/10 flex-1 flex flex-col overflow-hidden min-h-0">
            {/* CHAT HEADER */}
            <div className="bg-gradient-to-r from-[#064e3b] via-[#065f46] to-[#047857] text-white px-3.5 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-3 border-b border-emerald-900 relative overflow-hidden">
              <div className="pointer-events-none absolute right-0 top-0 h-full w-32 bg-[#facc15]/10 -skew-x-12 translate-x-8" />

              <div className="flex items-center gap-3 sm:gap-4 relative z-10 min-w-0">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-[#facc15] text-[#064e3b] flex items-center justify-center text-xl sm:text-2xl shrink-0 shadow-md">
                  <FaRobot />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="text-sm sm:text-lg font-black tracking-tight text-white">
                      Asisten AI PPDB
                    </h1>
                    <span className="inline-flex items-center gap-1.5 bg-[#facc15]/20 border border-[#facc15]/50 text-white text-[9px] sm:text-[10px] font-extrabold uppercase px-1.5 sm:px-2 py-0.5 tracking-widest">
                      <span className="w-1.5 h-1.5 bg-[#facc15] animate-pulse" />
                      24/7 Online
                    </span>
                  </div>
                  <p className="text-[11px] sm:text-xs text-emerald-100/90 font-medium mt-0.5 truncate">
                    Layanan Informasi Resmi PPDB SMKN 1 Simpang Pematang
                  </p>
                </div>
              </div>
            </div>

            {/* INFO BANNER (Sembunyikan di mobile kecil agar area chat lebih lega) */}
            <div className="hidden sm:flex bg-emerald-50/80 border-b border-emerald-200/80 px-6 py-2.5 items-center gap-2.5 text-xs text-[#064e3b] font-semibold">
              <FaInfoCircle className="text-[#065f46] shrink-0" />
              <span>
                Tanyakan informasi seputar pendaftaran, persyaratan berkas, jurusan, kuota, jadwal ujian, atau alur seleksi PPDB.
              </span>
            </div>

            {/* ERROR / QUOTA EXHAUSTED BANNER */}
            {(errorMsg || isQuotaExhausted) && (
              <div className="bg-red-50 border-b border-red-200 px-3.5 sm:px-6 py-2 flex items-center justify-between gap-2 text-[11px] sm:text-xs text-red-700 font-bold">
                <div className="flex items-center gap-2 min-w-0">
                  <FaExclamationTriangle className="text-red-500 shrink-0" />
                  <span className="leading-snug">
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
            <div className="flex-1 p-3 sm:p-6 overflow-y-auto space-y-4 sm:space-y-5 bg-slate-50/70">
              {messages.map((msg) => {
                const isAI = msg.sender === 'ai';
                const isCopied = copiedId === msg.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2 sm:gap-3 ${isAI ? 'justify-start' : 'justify-end'}`}
                  >
                    {isAI && (
                      <div className="w-7 h-7 sm:w-9 sm:h-9 bg-[#065f46] text-[#facc15] border border-[#047857] flex items-center justify-center text-xs sm:text-base shrink-0 mt-0.5 shadow-sm">
                        <FaRobot />
                      </div>
                    )}

                    <div
                      className={`max-w-[86%] sm:max-w-[75%] ${isAI ? '' : 'text-right'}`}
                    >
                      <div className="flex items-center gap-1.5 sm:gap-2 mb-1 text-[10px] sm:text-[11px] font-bold text-slate-400">
                        {isAI ? (
                          <>
                            <span className="text-[#065f46] font-extrabold">Asisten AI</span>
                            <span>&bull;</span>
                            <span>{msg.time}</span>
                          </>
                        ) : (
                          <>
                            <span className="ml-auto">{msg.time}</span>
                            <span>&bull;</span>
                            <span className="text-[#065f46] font-extrabold">Anda</span>
                          </>
                        )}
                      </div>

                      <div
                        className={`p-3 sm:p-4 text-[13px] sm:text-sm leading-relaxed font-medium shadow-sm ${
                          isAI
                            ? 'bg-white border border-slate-200 border-l-4 border-l-[#065f46] text-slate-800 text-left'
                            : 'bg-[#065f46] border border-[#047857] text-white text-left shadow-md shadow-emerald-900/10'
                        }`}
                      >
                        {isAI ? (
                          <MarkdownMessage text={msg.text} />
                        ) : (
                          <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                        )}

                        {isAI && (
                          <div className="mt-2.5 sm:mt-3 pt-2 border-t border-slate-100 flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleCopyMessage(msg.id, msg.text)}
                              className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-400 hover:text-[#065f46] transition-colors"
                            >
                              {isCopied ? (
                                <>
                                  <FaCheck className="text-emerald-600" />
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
                      <div className="w-7 h-7 sm:w-9 sm:h-9 bg-[#facc15] text-[#064e3b] flex items-center justify-center text-xs sm:text-sm shrink-0 mt-0.5 shadow-sm">
                        <FaUser />
                      </div>
                    )}
                  </div>
                );
              })}

              {/* TYPING INDICATOR */}
              {isTyping && (
                <div className="flex items-start gap-2 sm:gap-3 justify-start">
                  <div className="w-7 h-7 sm:w-9 sm:h-9 bg-[#065f46] text-[#facc15] border border-[#047857] flex items-center justify-center text-xs sm:text-base shrink-0 mt-0.5">
                    <FaRobot />
                  </div>
                  <div className="bg-white border border-slate-200 border-l-4 border-l-[#facc15] px-3.5 py-2.5 sm:px-4 sm:py-3 text-xs font-bold text-[#064e3b] shadow-sm flex items-center gap-2.5">
                    <span className="inline-flex gap-1">
                      <span className="w-2 h-2 bg-[#065f46] animate-bounce" />
                      <span
                        className="w-2 h-2 bg-[#fbbf24] animate-bounce"
                        style={{ animationDelay: '0.15s' }}
                      />
                      <span
                        className="w-2 h-2 bg-[#065f46] animate-bounce"
                        style={{ animationDelay: '0.3s' }}
                      />
                    </span>
                    <span>Asisten AI sedang mengetik...</span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* QUICK QUESTIONS SUGGESTIONS (Hanya tampil sebelum user mengirim pesan; swipeable horizontal di mobile) */}
            {messages.length === 1 && (
              <div className="px-3 sm:px-6 py-2.5 sm:py-3.5 bg-slate-50 border-t border-slate-200">
                <p className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-[#065f46] mb-2 flex items-center gap-1.5">
                  <FaLightbulb className="text-[#fbbf24]" /> Pertanyaan yang Disarankan:
                </p>
                <div className="flex overflow-x-auto sm:flex-wrap gap-2 pb-1 sm:pb-0">
                  {SUGGESTED_QUESTIONS.map((q, index) => (
                    <button
                      key={index}
                      type="button"
                      disabled={isTyping || isQuotaExhausted}
                      onClick={() => handleQuickQuestion(q)}
                      className="shrink-0 sm:shrink text-xs font-bold text-slate-700 bg-white hover:bg-emerald-50 hover:text-[#065f46] border border-slate-200 hover:border-[#065f46] px-3 py-2 transition-colors text-left shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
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
              className="p-2.5 sm:p-4 bg-white border-t border-slate-200 flex items-center gap-2 sm:gap-3"
            >
              <div className="flex-1 relative min-w-0">
                <input
                  type="text"
                  value={inputText}
                  maxLength={MAX_MESSAGE_LENGTH}
                  disabled={isTyping || isQuotaExhausted}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={
                    isQuotaExhausted
                      ? 'Kuota chat hari ini habis...'
                      : 'Ketik pertanyaan PPDB...'
                  }
                  className="w-full border-2 border-slate-200 focus:border-[#065f46] focus:outline-none px-3 sm:px-4 py-2.5 sm:py-3 text-sm font-medium text-slate-800 bg-slate-50 focus:bg-white transition-colors disabled:bg-slate-100 disabled:text-slate-400"
                />
              </div>
              <button
                type="submit"
                disabled={isTyping || !inputText.trim() || isQuotaExhausted}
                className="bg-[#065f46] hover:bg-[#047857] text-white px-4 sm:px-6 py-2.5 sm:py-3.5 font-extrabold text-sm flex items-center gap-2 transition-all active:scale-95 shadow-md shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span className="hidden sm:inline">{isTyping ? 'Mengirim...' : 'Kirim'}</span>
                <FaPaperPlane className="text-sm sm:text-xs" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </PageTransition>
  );
}
