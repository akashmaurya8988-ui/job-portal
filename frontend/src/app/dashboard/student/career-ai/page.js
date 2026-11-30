"use client";

import { useState } from "react";
import Link from "next/link";
import ProtectedRoute from "@/components/ProtectedRoute";
import DashboardSidebar from "@/components/DashboardSidebar";
import { apiFetch } from "@/lib/api";
import { Sparkles, Send, Loader2, ArrowRight, Bot, User } from "lucide-react";

const quickPrompts = [
  "Which live jobs match my skills?",
  "Give me interview prep tips",
  "How can I improve my resume?",
  "Suggest a 4-week skill roadmap",
];

export default function CareerAIPage() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "Hi! I'm JobConnect Career AI. Ask me for matching jobs, resume tips, interview preparation, or a skill roadmap!",
      matchedJobs: [],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sendMessage = async (textToSend) => {
    const query = (textToSend ?? input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: query }]);
    setInput("");
    setLoading(true);

    try {
      const data = await apiFetch("/ai/chat", {
        method: "POST",
        body: JSON.stringify({ message: query }),
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply,
          matchedJobs: data.matchedJobs || [],
          poweredBy: data.poweredBy,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: err.message || "Sorry, something went wrong. Please try again.",
          matchedJobs: [],
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["student"]}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          <DashboardSidebar role="student" />

          <div className="flex-1 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col h-[75vh] min-h-[520px] overflow-hidden">
            {/* Gemini-Style Gradient Header */}
            <div className="px-6 py-4 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h1 className="text-lg font-bold">JobConnect Career AI</h1>
                  <p className="text-xs text-blue-100">
                    Personalized career guidance &amp; live job matching
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Prompt Chips */}
            <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap gap-2">
              {quickPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => sendMessage(prompt)}
                  className="px-3 py-1.5 text-xs font-semibold bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 rounded-full transition"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-slate-50/50">
              {messages.map((msg, idx) => (
                <div
                  key={idx}
                  className={`flex items-start gap-3 ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-purple-600 text-white flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === "user"
                        ? "bg-blue-600 text-white"
                        : "bg-white border border-slate-200 text-slate-800 shadow-sm"
                    }`}
                  >
                    {msg.text}

                    {/* Recommended Live Job Cards */}
                    {msg.matchedJobs?.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-slate-100 space-y-2">
                        <p className="text-xs font-bold text-slate-500 uppercase">
                          Matching Open Roles
                        </p>
                        {msg.matchedJobs.map((job) => (
                          <Link
                            key={job.jobId}
                            href={`/jobs/${job.jobId}`}
                            className="flex items-center justify-between p-2.5 rounded-xl bg-blue-50/70 hover:bg-blue-100 transition"
                          >
                            <div>
                              <p className="text-xs font-bold text-slate-900">{job.title}</p>
                              <p className="text-[11px] text-slate-600">
                                {job.companyName} &bull; {job.location}
                              </p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-blue-600 shrink-0" />
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>

                  {msg.role === "user" && (
                    <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                  <span>Career AI is thinking...</span>
                </div>
              )}
            </div>

            {/* Chat Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-4 bg-white border-t border-slate-200 flex items-center gap-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask Career AI about jobs, resume, or interviews..."
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-black placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-semibold rounded-xl transition flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                Send
              </button>
            </form>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}