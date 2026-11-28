/**
 * Chatbot AI Service (Skeleton)
 * - MVP: RAG tra cứu thông tin thuốc từ tờ hướng dẫn sử dụng (docs/drug-leaflets)
 * - Bắt buộc: Luôn đính kèm khuyến cáo hỏi ý kiến dược sĩ/bác sĩ
 * - Nâng cao (Mức Tốt): Tool Calling kiểm tra tồn kho và hỗ trợ đặt giữ thuốc qua API nội bộ
 */

const MANDATORY_DISCLAIMER =
  'Lưu ý: Thông tin trên chỉ mang tính tham khảo từ tờ hướng dẫn sử dụng thuốc. Vui lòng hỏi ý kiến dược sĩ hoặc bác sĩ trước khi sử dụng.';

const askDrugAssistant = async ({ question, branchId = null }) => {
  // TODO: Tích hợp Vector Search (RAG) + LLM API (config.llmApiKey) + Tool Calling
  return {
    answer: `PortMed AI đã nhận câu hỏi: "${question}". Chức năng RAG tờ hướng dẫn sử dụng đang được phát triển trên nhánh feat/ai-chatbot.`,
    branchId,
    sources: [],
    disclaimer: MANDATORY_DISCLAIMER,
  };
};

module.exports = {
  MANDATORY_DISCLAIMER,
  askDrugAssistant,
};
