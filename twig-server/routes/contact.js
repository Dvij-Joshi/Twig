const express = require("express");
const mongoose = require("mongoose");
const nodemailer = require("nodemailer");

const router = express.Router();

// Define Mongoose Schema for Contact Submissions
const contactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  submittedAt: { type: Date, default: Date.now },
});

const Contact = mongoose.model("Contact", contactSchema);

// Configure Nodemailer Transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

// ─── Utility ───────────────────────────────────────────────────────────────────
const stripHtml = (str) => {
  if (!str) return str;
  return str.replace(/<[^>]*>?/gm, '');
};
const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

router.post("/", async (req, res) => {
  try {
    let { name, email, subject, message, agreedToPolicies } = req.body;

    // Validate request
    if (!name || typeof name !== "string" || !name.trim()) {
      return res.status(400).json({ error: "Name is required." });
    }
    if (!email || typeof email !== "string" || !isValidEmail(email)) {
      return res.status(400).json({ error: "A valid email address is required." });
    }
    if (!subject || typeof subject !== "string" || !subject.trim()) {
      return res.status(400).json({ error: "Subject is required." });
    }
    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Message is required." });
    }
    if (!agreedToPolicies) {
      return res.status(400).json({ error: "You must agree to the policies." });
    }

    name = stripHtml(name).substring(0, 50);
    subject = stripHtml(subject).substring(0, 100);
    message = stripHtml(message).substring(0, 1000);
    email = email.trim().toLowerCase();

    // Save to MongoDB
    const newContact = new Contact({
      name,
      email,
      subject,
      message,
    });
    await newContact.save();

    // Send Email Notification
    const mailOptions = {
      from: `"${name}" <${process.env.GMAIL_USER}>`,
      replyTo: email,
      to: process.env.GMAIL_USER, // Send notification to yourself
      subject: `New Contact Submission: ${subject}`,
      text: `You have received a new message from the Twig Contact Form.\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage:\n${message}\n\n--\nSubmitted at: ${newContact.submittedAt}`,
    };

    transporter.sendMail(mailOptions, (error, info) => {
      if (error) {
        console.error("[twig-server] Nodemailer error:", error);
      } else {
        console.log("[twig-server] Contact email sent:", info.response);
      }
    });

    res.status(201).json({ message: "Contact form submitted successfully." });
  } catch (error) {
    console.error("[twig-server] Contact route error:", error);
    res.status(500).json({ error: "Internal server error." });
  }
});

module.exports = router;
