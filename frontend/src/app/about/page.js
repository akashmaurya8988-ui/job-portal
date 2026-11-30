"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import {
  ShieldCheck,
  Zap,
  Users,
  GraduationCap,
  Briefcase,
  Building2,
  FileCheck2,
  Lock,
  BellRing,
  ArrowRight,
} from "lucide-react";

export default function AboutPage() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCompanies: 0,
    activeJobs: 0,
    totalApplications: 0,
  });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const data = await apiFetch("/stats");
        if (data.stats) setStats(data.stats);
      } catch (err) {
        console.error("Failed to fetch live stats:", err.message);
      }
    };
    loadStats();
  }, []);

  const roles = [
    {
      icon: GraduationCap,
      title: "For Students & Job Seekers",
      points: [
        "Sign in with Email or Google in seconds",
        "Showcase skills and education in your profile",
        "Filter jobs by skill, city, type, and experience",
        "Upload PDF resumes and track live status updates",
      ],
    },
    {
      icon: Briefcase,
      title: "For Recruiters & Companies",
      points: [
        "Build a verified company profile",
        "Publish vacancies with real-time seat counts",
        "Download candidate PDF resumes securely",
        "Shortlist or reject applicants with instant alerts",
      ],
    },
    {
      icon: ShieldCheck,
      title: "For Platform Administrators",
      points: [
        "Monitor live platform metrics at a glance",
        "Audit registered students and recruiters",
        "Approve or remove job postings to keep quality high",
        "Enforce strict role-based security rules",
      ],
    },
  ];

  const techPillars = [
    {
      icon: Lock,
      title: "Zero-Trust Role Security",
      desc: "Every protected API checks Firebase ID tokens via Admin SDK and reads user roles directly from Cloud Firestore.",
    },
    {
      icon: FileCheck2,
      title: "Validated PDF Resumes",
      desc: "Resume uploads are strictly verified for PDF format and 5 MB size limits before storage.",
    },
    {
      icon: BellRing,
      title: "Real-Time Notifications",
      desc: "Live Firestore listeners update your Navbar bell and job seat counts instantly without page reloads.",
    },
    {
      icon: Zap,
      title: "Modern Decoupled Stack",
      desc: "Next.js App Router frontend paired with a dedicated Node.js & Express.js REST API backend.",
    },
  ];

  return (
    <div>
      {/* Editorial Dark Hero */}
      <section className="bg-slate-900 text-white py-16 md:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <span className="inline-block px-3.5 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold tracking-wide uppercase mb-4">
            Our Mission &amp; Story
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Bridging Campus Talent with{" "}
            <span className="text-blue-400">Real Careers</span>
          </h1>
          <p className="mt-5 text-slate-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            JobConnect was built to replace cluttered job boards and lost email attachments with a fast, transparent, and role-secured hiring platform.
          </p>
        </div>
      </section>

      {/* Live Platform Impact Stats */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-md text-center">
            <Briefcase className="w-5 h-5 text-blue-600 mx-auto mb-2" />
            <p className="text-2xl font-extrabold text-slate-900">{stats.activeJobs}</p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">Active Approved Jobs</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-md text-center">
            <Building2 className="w-5 h-5 text-emerald-600 mx-auto mb-2" />
            <p className="text-2xl font-extrabold text-slate-900">{stats.totalCompanies}</p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">Hiring Companies</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-md text-center">
            <Users className="w-5 h-5 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-extrabold text-slate-900">{stats.totalUsers}</p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">Registered Members</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-md text-center">
            <FileCheck2 className="w-5 h-5 text-amber-600 mx-auto mb-2" />
            <p className="text-2xl font-extrabold text-slate-900">{stats.totalApplications}</p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">Applications Tracked</p>
          </div>
        </div>
      </section>

      {/* How JobConnect Works by Role */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Built for Every Stakeholder
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            Dedicated workflows tailored for candidates, hiring teams, and admins.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <div
                key={role.title}
                className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm"
              >
                <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 mb-3">{role.title}</h3>
                <ul className="space-y-2 text-sm text-slate-600">
                  {role.points.map((pt) => (
                    <li key={pt} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-2 shrink-0" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Architecture & Security */}
      <section className="bg-white border-y border-slate-200 py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-extrabold text-slate-900 text-center mb-10">
            Engineering &amp; Security Highlights
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {techPillars.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-4"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-900">{item.title}</h3>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl transition"
            >
              Explore Live Jobs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}