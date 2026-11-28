import { useState } from 'react';
import { MessageCircle, X, Send, Bot, AlertTriangle } from 'lucide-react';

const INITIAL_MESSAGES = [
  {
    id: 1,
    role: 'assistant',
    content:
      'Xin chào! Tôi là Trợ lý AI PortMed. Bạn có thể hỏi tôi về thông tin thuốc, hoạt chất hoặc tờ hướng dẫn sử dụng.',
    disclaimer:
      'Lưu ý: Thông tin chỉ mang tính tham khảo từ tờ HDSD. Vui lòng hỏi ý kiến dược sĩ hoặc bác sĩ trước khi dùng thuốc.',
  },
];

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(INITIAL_MESSAGES);

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    const userMsg = { id: Date.now(), role: 'user', content: trimmed };
    const botReply = {
      id: Date.now() + 1,
      role: 'assistant',
      content:
        'Tính năng Chatbot AI (RAG tờ hướng dẫn sử dụng & Tool Calling kiểm tra tồn kho) đang ở chế độ khung mẫu. Hãy kết nối API POST /api/chatbot/ask để nhận phản hồi thực tế.',
      disclaimer:
        'Khuyến cáo bắt buộc: Hãy trao đổi trực tiếp với dược sĩ tại nhà thuốc PortMed để được tư vấn chính xác theo tình trạng sức khỏe của bạn.',
    };

    setMessages((prev) => [...prev, userMsg, botReply]);
    setInput('');
  };

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {isOpen && (
        <div className="mb-3 flex h-[460px] w-[350px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-[380px]">
          <div className="flex items-center justify-between bg-primary-600 px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <Bot className="h-5 w-5" />
              <div>
                <p className="text-sm font-semibold">PortMed AI Assistant</p>
                <p className="text-[11px] text-primary-100">Tra cứu HDSD thuốc (RAG)</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1 transition hover:bg-primary-700"
              aria-label="Đóng khung chat"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 border-b border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>AI không thay thế chẩn đoán y khoa. Luôn hỏi ý kiến dược sĩ.</span>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-slate-50 p-3">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${
                    msg.role === 'user'
                      ? 'rounded-br-sm bg-primary-600 text-white'
                      : 'rounded-bl-sm border border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  <p>{msg.content}</p>
                  {msg.disclaimer && (
                    <p className="mt-2 border-t border-slate-100 pt-1.5 text-[11px] italic text-amber-700">
                      {msg.disclaimer}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-slate-200 bg-white p-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi về công dụng, liều dùng thuốc..."
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-primary-500"
            />
            <button
              type="submit"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-600 text-white transition hover:bg-primary-700"
              aria-label="Gửi tin nhắn"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex items-center gap-2 rounded-full bg-primary-600 px-4 py-3 text-sm font-medium text-white shadow-lg transition hover:bg-primary-700"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden sm:inline">Hỏi AI PortMed</span>
      </button>
    </div>
  );
}
