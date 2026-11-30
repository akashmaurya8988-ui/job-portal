const express = require("express");
const router = express.Router();
const { GoogleGenAI } = require("@google/genai");
const { db } = require("../config/firebaseAdmin");
const { verifyToken } = require("../middleware/authMiddleware");

// POST /api/ai/chat
router.post("/chat", verifyToken, async (req, res) => {
  try {
    const { message } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please enter a question for Career AI.",
      });
    }

    const [userSnap, jobsSnap] = await Promise.all([
      db.collection("users").doc(req.user.uid).get(),
      db.collection("jobs").where("status", "==", "approved").get(),
    ]);

    const student = userSnap.exists ? userSnap.data() : {};
    const studentSkills = Array.isArray(student.skills) ? student.skills : [];
    const jobs = jobsSnap.docs.map((d) => ({ jobId: d.id, ...d.data() }));

    const queryLower = message.toLowerCase();
    const matchedJobs = jobs
      .filter((job) => {
        const text = `${job.title} ${job.companyName} ${(job.skills || []).join(" ")}`.toLowerCase();
        const skillMatch = studentSkills.some((s) => text.includes(s.toLowerCase()));
        const queryMatch = queryLower
          .split(/\s+/)
          .some((w) => w.length > 2 && text.includes(w));
        return skillMatch || queryMatch;
      })
      .slice(0, 3)
      .map((j) => ({
        jobId: j.jobId,
        title: j.title,
        companyName: j.companyName,
        location: j.location,
        salary: j.salary,
      }));

    // Official @google/genai SDK call
    // Official @google/genai SDK call with automatic model fallback
    if (process.env.GEMINI_API_KEY) {
      const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY.trim(),
      });

      const prompt = `You are JobConnect Career AI, a friendly and practical career mentor for college students and job seekers in India.
Student Profile:
- Name: ${student.fullName || "Student"}
- Education: ${student.education || "Not specified"}
- Skills: ${studentSkills.length ? studentSkills.join(", ") : "None listed yet"}

Live Approved Jobs on JobConnect (${jobs.length} total):
${jobs
  .slice(0, 8)
  .map(
    (j) =>
      `- ${j.title} at ${j.companyName} (${j.location}, ${j.salary}, Skills: ${(j.skills || []).join(", ")})`
  )
  .join("\n")}

User Question: "${message.trim()}"

Give a clear, encouraging, structured answer in 4-6 concise bullet points or short paragraphs. Reference matching JobConnect roles if relevant.`;

      const modelsToTry = ["gemini-3.8-flash", "gemini-3.5-flash-lite"];
      for (const modelName of modelsToTry) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
          });
          if (response?.text) {
            return res.status(200).json({
              success: true,
              reply: response.text,
              matchedJobs,
              poweredBy: modelName,
            });
          }
        } catch (aiErr) {
          console.warn(`Model ${modelName} busy/failed:`, aiErr.message);
        }
      }
    }

    // Smart Built-in Fallback
    let reply = "";
    if (queryLower.includes("resume") || queryLower.includes("cv")) {
      reply = `Here are 4 quick tips to make your JobConnect PDF resume stand out:\n• Keep it 1 page with a clean header (Name, Email, GitHub, LinkedIn).\n• Highlight your top skills (${studentSkills.length ? studentSkills.join(", ") : "React, Next.js, Node.js, Python"}) near the top.\n• Write 2-3 action-driven bullet points per project with measurable results.\n• Always export as PDF under 5 MB before applying on JobConnect.`;
    } else if (queryLower.includes("interview")) {
      reply = `Top Interview Prep Checklist for your profile:\n• Master fundamentals of ${studentSkills.length ? studentSkills.slice(0, 3).join(", ") : "JavaScript, React, and REST APIs"}.\n• Be ready to explain your JobConnect architecture (Next.js + Express + Firebase Auth + RBAC).\n• Practice explaining 1 bug you solved and how you secured API routes.\n• Prepare 2 thoughtful questions to ask the interviewer at the end.`;
    } else if (queryLower.includes("roadmap") || queryLower.includes("learn") || queryLower.includes("skill")) {
      reply = `4-Week Placement & Skill Roadmap:\n• Week 1: Strengthen core JavaScript ES6+, DSA basics, and Git/GitHub workflow.\n• Week 2: Build reusable UI components in React/Next.js + Tailwind CSS.\n• Week 3: Practice REST APIs, JWT authentication, and Firestore/SQL queries.\n• Week 4: Update your JobConnect profile, upload your PDF resume, and apply to 5+ matching roles.`;
    } else {
      reply = `Hi ${student.fullName || "there"}! Based on your profile (${studentSkills.length ? `Skills: ${studentSkills.join(", ")}` : "add skills in My Profile for better matches"}) and ${jobs.length} live jobs on JobConnect:\n• ${matchedJobs.length > 0 ? `I found ${matchedJobs.length} matching role(s) for you below — click any card to view details and apply!` : "Try browsing all open roles on the Find Jobs page or updating your skills in My Profile."}\n• Ask me about **resume tips**, **interview prep**, **skill roadmaps**, or **matching jobs** anytime!`;
    }

    res.status(200).json({
      success: true,
      reply,
      matchedJobs,
      poweredBy: "JobConnect Career Engine",
    });
  } catch (error) {
    console.error("AI chat error:", error);
    res.status(500).json({
      success: false,
      message: "Career AI could not process your request.",
    });
  }
});

module.exports = router;