// message routes
const express = require("express");
const router = express.Router();
const messageController = require("../controllers/message");
const auth = require('../middleware/auth');
// Send message
router.post("/send", auth, messageController.sendMessage);

// Get messages by conversation
router.get("/get/:conversationId", auth, messageController.getMessagesByConversation);

// Delete message
router.delete("/delete/:id", auth, messageController.deleteMessage);

module.exports = router;
