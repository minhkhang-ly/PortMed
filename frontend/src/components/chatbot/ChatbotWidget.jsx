import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  MessageSquare,
  X,
  Send,
  ShieldAlert,
  BookOpen,
  Sparkles,
  Database,
  AlertTriangle,
  ArrowRight,
  RotateCcw,
  ShieldCheck,
  PhoneCall,
} from 'lucide-react';
import Button from '../common/Button';
import { chatbotApi } from '../../services/api';
import { useBranch } from '../../context/BranchContext';

const MANDATORY_DISCLAIMER =
  'Lưu ý: Thông tin trên chỉ mang tính tham khảo từ tờ hướng dẫn sử dụng thuốc. Vui lòng hỏi ý kiến dược sĩ hoặc bác sĩ trước khi sử dụng.';

const QUICK_PROMPTS = [
  'Liều dùng Panadol Extra?',
  'Augmentin 625mg có cần kê đơn không?',
  'Cách pha Oresol 245?',
  'Quận 1 còn hàng không?',
];

const INITIAL_BOT_MESSAGE = {
  id: 1,
  sender: 'bot',
  text: 'Xin chào! Tôi là Trợ lý AI PortMed (RAG & Function Calling). Bạn có thể hỏi thông tin từ tờ hướng dẫn sử dụng thuốc, hỏi nối tiếp theo ngữ cảnh đang xem hoặc kiểm tra tồn kho theo chi nhánh.',
  disclaimer: MANDATORY_DISCLAIMER,
  sources: [],
  toolsUsed: [],
};

function stripTrailingDisclaimer(text, disclaimer) {
  const raw = String(text || '').trim();
  if (!disclaimer) return raw;
  if (raw.endsWith(disclaimer)) {
    return raw.slice(0, raw.length - disclaimer.length).trim();
  }
  return raw;
}

export default function ChatbotWidget() {
  const { selectedBranchId, selectedBranch, selectBranch } = useBranch();
  const location = useLocation();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState('ai'); // 'ai' | 'pharmacist'
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const [messages, setMessages] = useState([INITIAL_BOT_MESSAGE]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, sending]);

  const readPageContext = () => {
    const pathname = location.pathname || '/';
    let currentMedicine = '';
    let searchQuery = '';

    if (typeof document !== 'undefined') {
      if (pathname.startsWith('/medicines/')) {
        currentMedicine = document.querySelector('h1')?.textContent?.trim() || '';
      }
      const searchEl = document.querySelector(
        'input[aria-label="Tìm kiếm theo tên thuốc hoặc hoạt chất"]'
      );
      if (searchEl && typeof searchEl.value === 'string') {
        searchQuery = searchEl.value.trim();
      }
    }

    return {
      pathname,
      selectedBranchId: selectedBranchId ? String(selectedBranchId) : null,
      selectedBranchName: selectedBranch?.name || '',
      currentMedicine,
      searchQuery,
    };
  };

  const handleResetChat = () => {
    setMessages([INITIAL_BOT_MESSAGE]);
    setInput('');
  };

  const handleSuggestedAction = (action) => {
    if (!action?.url) return;
    if (action.branchId) {
      selectBranch(Number(action.branchId));
    }
    setIsOpen(false);
    navigate(action.url);
  };

  const sendQuestion = async (rawQuestion) => {
    const trimmed = String(rawQuestion || '').trim();
    if (!trimmed || sending) return;

    const userMsg = { id: Date.now(), sender: 'user', text: trimmed };
    // Gửi kèm 8 tin nhắn gần nhất để AI hiểu mạch hội thoại nhiều lượt
    const recentHistory = messages
      .filter((m) => m.id !== 1)
      .slice(-8)
      .map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.text,
      }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');

    if (mode === 'pharmacist') {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: 'Yêu cầu tư vấn trực tuyến của bạn đã được chuyển đến Dược sĩ chi nhánh PortMed. Dược sĩ sẽ phản hồi trực tiếp trong ít phút.',
        },
      ]);
      return;
    }

    setSending(true);
    try {
      const res = await chatbotApi.ask({
        question: trimmed,
        branchId: selectedBranchId || null,
        history: recentHistory,
        pageContext: readPageContext(),
      });
      const payload = res.data?.data;
      const disclaimer = payload?.disclaimer || MANDATORY_DISCLAIMER;
      const cleanBody = stripTrailingDisclaimer(
        payload?.reply || payload?.answer || 'Không nhận được phản hồi từ hệ thống tra cứu.',
        disclaimer
      );

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: cleanBody,
          disclaimer,
          sources: Array.isArray(payload?.sources) ? payload.sources : [],
          isEmergency: Boolean(payload?.isEmergency),
          piiRedacted: Boolean(payload?.piiRedacted),
          toolsUsed: Array.isArray(payload?.toolsUsed)
            ? payload.toolsUsed
            : payload?.toolUsed
              ? [payload.toolUsed]
              : [],
          suggestedAction: payload?.suggestedAction || null,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: 'Hiện chưa kết nối được tới dịch vụ Chatbot AI Backend (localhost:5000). Vui lòng thử lại hoặc liên hệ trực tiếp Dược sĩ PortMed.',
          disclaimer: MANDATORY_DISCLAIMER,
          sources: [],
          toolsUsed: [],
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {isOpen && (
        <div className="mb-3 flex h-[520px] w-[380px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-teal-700 to-emerald-700 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-teal-100" />
              <div>
                <p className="text-sm font-semibold">Trợ lý AI PortMed</p>
                <p className="text-[11px] text-teal-100">RAG HDSD • Function Calling MySQL</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleResetChat}
                className="rounded-md p-1.5 text-teal-100 transition hover:bg-teal-600 hover:text-white"
                aria-label="Làm mới cuộc trò chuyện"
                title="Làm mới cuộc trò chuyện"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-md p-1.5 text-teal-100 transition hover:bg-teal-600 hover:text-white"
                aria-label="Đóng khung chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50 p-1 text-xs font-medium">
            <button
              type="button"
              onClick={() => setMode('ai')}
              className={`rounded-lg py-1.5 transition-colors ${
                mode === 'ai'
                  ? 'bg-white text-teal-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Hỏi AI (RAG HDSD)
            </button>
            <button
              type="button"
              onClick={() => setMode('pharmacist')}
              className={`rounded-lg py-1.5 transition-colors ${
                mode === 'pharmacist'
                  ? 'bg-white text-teal-700 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Tư vấn Dược sĩ
            </button>
          </div>

          {/* Banner khuyến cáo GPP cố định */}
          <div className="flex items-start gap-1.5 border-b border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-snug text-amber-900">
            <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>
              <strong>Khuyến cáo GPP:</strong> Thông tin AI chỉ mang tính tham khảo từ tờ HDSD. Luôn
              hỏi ý kiến dược sĩ/bác sĩ trước khi sử dụng thuốc.
            </span>
          </div>

          {/* Danh sách tin nhắn */}
          <div className="flex-1 space-y-3 overflow-y-auto p-3 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[90%] space-y-2 rounded-xl px-3 py-2.5 leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-teal-600 text-white'
                      : msg.isEmergency
                        ? 'border-2 border-rose-500 bg-rose-50 text-rose-950 shadow-sm'
                        : 'border border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  {msg.isEmergency && (
                    <div className="flex items-center justify-between gap-2 border-b border-rose-200 pb-1.5 font-bold text-rose-700">
                      <span className="inline-flex items-center gap-1">
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                        CẢNH BÁO CẤP CỨU 115
                      </span>
                      <a
                        href="tel:115"
                        className="inline-flex items-center gap-1 rounded-md bg-rose-600 px-2 py-0.5 text-[11px] font-semibold text-white hover:bg-rose-700"
                      >
                        <PhoneCall className="h-3 w-3" />
                        Gọi 115
                      </a>
                    </div>
                  )}

                  <p className="whitespace-pre-line break-words">{msg.text}</p>

                  {/* Nguồn RAG, Tool Calling & PII Shield */}
                  {(msg.sources?.length > 0 || msg.toolsUsed?.length > 0 || msg.piiRedacted) && (
                    <div className="flex flex-wrap gap-1.5 border-t border-slate-200/80 pt-1.5">
                      {msg.sources?.map((src) => (
                        <span
                          key={src}
                          className="inline-flex items-center gap-1 rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-medium text-teal-800"
                        >
                          <BookOpen className="h-3 w-3 shrink-0" />
                          {src}
                        </span>
                      ))}
                      {msg.toolsUsed?.length > 0 && (
                        <span className="inline-flex items-center gap-1 rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-medium text-sky-800">
                          <Database className="h-3 w-3 shrink-0" />
                          Tool Calling: MySQL
                        </span>
                      )}
                      {msg.piiRedacted && (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-800">
                          <ShieldCheck className="h-3 w-3 shrink-0" />
                          Đã ẩn PII bảo mật
                        </span>
                      )}
                    </div>
                  )}

                  {/* Nút điều hướng đặt giữ thuốc khi có suggestedAction */}
                  {msg.suggestedAction?.url && (
                    <button
                      type="button"
                      onClick={() => handleSuggestedAction(msg.suggestedAction)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg bg-teal-600 px-3 py-2 text-[11px] font-semibold text-white transition hover:bg-teal-700"
                    >
                      <span>{msg.suggestedAction.label || 'Đặt giữ thuốc tại chi nhánh'}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </button>
                  )}

                  {/* Khuyến cáo bắt buộc kèm trong từng câu trả lời AI */}
                  {msg.sender === 'bot' && msg.disclaimer && (
                    <div
                      className={`rounded-lg border px-2 py-1.5 text-[10.5px] leading-snug ${
                        msg.isEmergency
                          ? 'border-rose-200 bg-white/80 text-rose-900'
                          : 'border-amber-200 bg-amber-50/90 text-amber-900'
                      }`}
                    >
                      {msg.disclaimer}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {sending && (
              <div className="flex justify-start">
                <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-500">
                  Đang tra cứu tờ HDSD và tồn kho PortMed...
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Gợi ý câu hỏi nhanh */}
          {mode === 'ai' && (
            <div className="flex flex-wrap gap-1 border-t border-slate-100 bg-slate-50/70 px-2.5 py-2">
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending}
                  onClick={() => sendQuestion(q)}
                  className="rounded-full border border-teal-200 bg-white px-2.5 py-1 text-[10.5px] font-medium text-teal-700 transition hover:bg-teal-50 disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Ô nhập liệu */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={sending}
              placeholder={
                mode === 'ai' ? 'Hỏi HDSD, liều dùng, hỏi nối tiếp...' : 'Nhắn cho dược sĩ...'
              }
              className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-500 focus:outline-none"
            />
            <Button type="submit" size="sm" disabled={sending || !input.trim()}>
              <Send className="h-3.5 w-3.5" />
            </Button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full bg-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-teal-700"
      >
        <MessageSquare className="h-4 w-4" />
        <span className="hidden sm:inline">Hỏi AI / Dược sĩ</span>
      </button>
    </div>
  );
}
