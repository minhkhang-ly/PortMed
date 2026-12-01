import { useState } from 'react';
import Button from '../common/Button';

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState('ai'); // 'ai' | 'pharmacist'
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Xin chào! Tôi là Trợ lý AI PortMed. Bạn có thể hỏi thông tin từ tờ hướng dẫn sử dụng thuốc hoặc kiểm tra tồn kho theo chi nhánh.',
    },
  ]);

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg = { id: Date.now(), sender: 'user', text: trimmed };
    const replyMsg = {
      id: Date.now() + 1,
      sender: 'bot',
      text:
        mode === 'ai'
          ? 'Tính năng Chatbot AI (RAG & Tool Calling) đang được kết nối. Lưu ý: Thông tin chỉ mang tính tham khảo, vui lòng hỏi ý kiến dược sĩ trước khi dùng thuốc.'
          : 'Yêu cầu tư vấn trực tuyến của bạn đã được ghi nhận. Dược sĩ sẽ phản hồi trong ít phút.',
    };

    setMessages((prev) => [...prev, userMsg, replyMsg]);
    setInput('');
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {isOpen && (
        <div className="mb-3 flex h-[430px] w-[340px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-teal-700 px-4 py-3 text-white">
            <div>
              <p className="text-sm font-semibold">Hỗ trợ PortMed</p>
              <p className="text-[11px] text-teal-100">Tra cứu HDSD &amp; Tư vấn</p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-md p-1 text-teal-100 hover:bg-teal-600 hover:text-white"
              aria-label="Đóng khung chat"
            >
              ✕
            </button>
          </div>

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
              Hỏi AI (RAG)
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

          <div className="border-b border-amber-200 bg-amber-50 px-3 py-1.5 text-[11px] text-amber-800">
            Khuyến cáo: Thông tin AI chỉ mang tính tham khảo. Luôn hỏi ý kiến dược sĩ/bác sĩ trước khi sử dụng thuốc.
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto p-3 text-xs">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex ${
                  msg.sender === 'user' ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[82%] rounded-xl px-3 py-2 leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-800'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={
                mode === 'ai' ? 'Hỏi về thuốc, liều dùng...' : 'Nhắn cho dược sĩ...'
              }
              className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-500 focus:outline-none"
            />
            <Button type="submit" size="sm">
              Gửi
            </Button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full bg-teal-600 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-transform hover:scale-105 hover:bg-teal-700"
      >
        <span>💬</span>
        <span className="hidden sm:inline">Hỏi AI / Dược sĩ</span>
      </button>
    </div>
  );
}
