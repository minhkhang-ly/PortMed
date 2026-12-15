const { askDrugAssistant } = require('../services/ai/chatbot.service');
const { id } = require('../http');

function normalizeHistory(rawHistory) {
  if (!Array.isArray(rawHistory)) return [];
  return rawHistory
    .slice(-8)
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const rawRole = String(item.role || item.sender || '').toLowerCase();
      const role = rawRole === 'user' ? 'user' : 'assistant';
      const content = String(item.content ?? item.text ?? '').trim();
      if (!content) return null;
      return {
        role,
        content: content.slice(0, 1500),
      };
    })
    .filter(Boolean);
}

function normalizePageContext(rawContext) {
  if (!rawContext || typeof rawContext !== 'object' || Array.isArray(rawContext)) {
    return null;
  }
  return {
    pathname: typeof rawContext.pathname === 'string' ? rawContext.pathname.slice(0, 200) : '',
    searchQuery: typeof rawContext.searchQuery === 'string' ? rawContext.searchQuery.slice(0, 200) : '',
    selectedBranchId: rawContext.selectedBranchId ? String(rawContext.selectedBranchId).slice(0, 32) : null,
    selectedBranchName:
      typeof rawContext.selectedBranchName === 'string'
        ? rawContext.selectedBranchName.slice(0, 150)
        : '',
    currentMedicine:
      typeof rawContext.currentMedicine === 'string'
        ? rawContext.currentMedicine.slice(0, 200)
        : '',
  };
}

const askChatbot = async (req, res, next) => {
  try {
    const body = req.body || {};
    const rawQuestion = body.question ?? body.message;

    if (typeof rawQuestion !== 'string' || !rawQuestion.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Vui lòng nhập nội dung câu hỏi cho Chatbot AI.',
      });
    }

    const question = rawQuestion.trim();
    if (question.length > 2000) {
      return res.status(400).json({
        success: false,
        message: 'Câu hỏi quá dài (tối đa 2000 ký tự).',
      });
    }

    let branchId = null;
    if (body.branchId !== undefined && body.branchId !== null && body.branchId !== '') {
      branchId = id(String(body.branchId), 'branchId');
    }

    const history = normalizeHistory(body.history);
    const pageContext = normalizePageContext(body.pageContext);

    const result = await askDrugAssistant({
      question,
      branchId,
      history,
      pageContext,
    });

    res.set('Cache-Control', 'no-store');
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
