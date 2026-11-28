const { askDrugAssistant } = require('../services/ai/chatbot.service');

const askChatbot = async (req, res, next) => {
  try {
    const { question, branchId } = req.body || {};

    if (!question || !String(question).trim()) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập nội dung câu hỏi cho Chatbot AI.',
      });
    }

    const result = await askDrugAssistant({
      question: String(question).trim(),
      branchId: branchId || null,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  askChatbot,
};
