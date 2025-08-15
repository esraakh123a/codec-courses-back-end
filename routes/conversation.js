// conversation routes
const express = require("express");
const authMiddleware = require("../middleware/auth");
const router = express.Router();
const conversationController = require("../controllers/conversation");

// Create or get conversation
router.post("/create", authMiddleware, conversationController.createConversation);

// Get all user conversations
router.get("/allmessages/:userId", authMiddleware, conversationController.getUserConversations);

// Get conversation by ID
router.get("/message/:id", authMiddleware, conversationController.getUserConversations);

// Update last message
router.put("/update-last-message", authMiddleware, conversationController.updateLastMessage);

// Delete conversation
router.delete("/delete/conversation/:id", authMiddleware, conversationController.deleteConversation);

module.exports = router;