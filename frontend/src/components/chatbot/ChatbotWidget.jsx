import { useEffect, useRef, useState } from 'react';
import {
  MessageSquare,
  X,
  Send,
  ShieldAlert,
  BookOpen,
  Sparkles,
  Database,
  AlertTriangle,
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
  'Panadol Extra còn hàng ở chi nhánh nào?',
];

export default function ChatbotWidget() {
  const { selectedBranchId } = useBranch();
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState('ai'); // 'ai' | 'pharmacist'
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef(null);

  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Xin chào! Tôi là Trợ lý AI PortMed (RAG). Bạn có thể hỏi thông tin từ tờ hướng dẫn sử dụng (Panadol Extra, Efferalgan, Augmentin, Amlodipin, Oresol) hoặc kiểm tra tồn kho theo chi nhánh.',
      disclaimer: MANDATORY_DISCLAIMER,
      sources: [],
    },
  ]);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, sending]);

  const sendQuestion = async (rawQuestion) => {
    const trimmed = String(rawQuestion || '').trim();
    if (!trimmed || sending) return;

    const userMsg = { id: Date.now(), sender: 'user', text: trimmed };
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
      });
      const payload = res.data?.data;

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: payload?.answer || 'Không nhận được phản hồi từ hệ thống tra cứu.',
          disclaimer: payload?.disclaimer || MANDATORY_DISCLAIMER,
          sources: Array.isArray(payload?.sources) ? payload.sources : [],
          isEmergency: Boolean(payload?.isEmergency),
          toolUsed: payload?.toolUsed || null,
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
        <div className="mb-3 flex h-[510px] w-[370px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between bg-gradient-to-r from-teal-700 to-emerald-700 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 shrink-0 text-teal-100" />
              <div>
                <p className="text-sm font-semibold">Trợ lý AI PortMed</p>
                <p className="text-[11px] text-teal-100">RAG Tờ HDSD &amp; Kiểm tra tồn kho</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-md p-1 text-teal-100 hover:bg-teal-600 hover:text-white"
              aria-label="Đóng khung chat"
            >
              <X className="h-4 w-4" />
            </button>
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
                  className={`max-w-[88%] space-y-2 rounded-xl px-3 py-2.5 leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-teal-600 text-white'
                      : msg.isEmergency
                        ? 'border border-rose-300 bg-rose-50 text-rose-900'
                        : 'border border-slate-200 bg-slate-50 text-slate-800'
                  }`}
                >
                  {msg.isEmergency && (
                    <div className="flex items-center gap-1 font-bold text-rose-700">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      <span>CẢNH BÁO KHẨN CẤP 115</span>
                    </div>
                  )}

                  <p className="whitespace-pre-line break-words">{msg.text}</p>

                  {/* Nguồn trích dẫn RAG & Tool Calling */}
                  {(msg.sources?.length > 0 || msg.toolUsed) && (
                    <div className="flex flex-wrap gap-1.5 border-t border-slate-200/80 pt-1.5">
                      {msg.sources?.map((src) => (
                        <span
                          key={src}
                          className="inline-flex items-center gap-1 rounded bg-teal-50 px-1.5 py-0.5 text-[10px] font-medium text-teal-800"
                        >
                          <BookOpen className="h-3 w-3 shrink-0" />
                          Nguồn: {src}
                        </span>
                      ))}
                      {msg.toolUsed && (
                        <span className="inline-flex items-center gap-1 rounded bg-sky-50 px-1.5 py-0.5 text-[10px] font-medium text-sky-800">
                          <Database className="h-3 w-3 shrink-0" />
                          Tool Calling: Tồn kho MySQL
                        </span>
                      )}
                    </div>
                  )}

                  {/* Khuyến cáo bắt buộc kèm trong từng câu trả lời AI */}
                  {msg.sender === 'bot' && msg.disclaimer && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50/90 px-2 py-1.5 text-[10.5px] leading-snug text-amber-900">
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

          {/* Gợi ý câu hỏi nhanh cho chế độ AI */}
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
                mode === 'ai' ? 'Hỏi tờ HDSD, liều dùng, tồn kho...' : 'Nhắn cho dược sĩ...'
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
