const express = require("express");
const router = express.Router();
const { db, FieldValue } = require("../config/firebaseAdmin");

// POST /api/contact - Save contact message to Cloud Firestore
router.post("/", async (req, res) => {
  try {
    const { name, email, message } = req.body;

    if (!name?.trim() || !email?.trim() || !message?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Name, email, and message are required.",
      });
    }

    const msgRef = db.collection("contact_messages").doc();
    const newMsg = {
      messageId: msgRef.id,
      name: name.trim(),
      email: email.trim(),
      message: message.trim(),
      status: "unread",
      createdAt: FieldValue.serverTimestamp(),
    };

    await msgRef.set(newMsg);

    res.status(201).json({
      success: true,
      message: "Message sent and saved to Firebase successfully!",
      data: newMsg,
    });
  } catch (error) {
    console.error("contactRoutes error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to send message. Please try again.",
    });
  }
});

module.exports = router;