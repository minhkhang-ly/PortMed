const express = require('express');
const chatbotController = require('../controllers/chatbot.controller');

const router = express.Router();

// POST /api/chatbot/ask
router.post('/ask', chatbotController.askChatbot);

module.exports = router;
