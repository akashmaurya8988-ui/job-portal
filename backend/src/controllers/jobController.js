const { db, FieldValue } = require("../config/firebaseAdmin");

const starterJobs = [
  {
    title: "Frontend React / Next.js Developer",
    companyName: "TechNova Systems",
    description: "Build modern responsive SaaS interfaces using React.js, Next.js, and Tailwind CSS.",
    location: "Bengaluru (Hybrid)",
    salary: "₹8 - ₹14 LPA",
    jobType: "Full-Time",
    experience: "0-2 Years",
    skills: ["React.js", "Next.js", "Tailwind CSS", "JavaScript"],
    category: "Software Development",
  },
  {
    title: "Backend Node.js Engineer",
    companyName: "FinEdge Labs",
    description: "Design scalable REST APIs with Node.js, Express.js, and Cloud Firestore.",
    location: "Mumbai (Remote)",
    salary: "₹10 - ₹16 LPA",
    jobType: "Full-Time",
    experience: "1-3 Years",
    skills: ["Node.js", "Express.js", "REST APIs", "Firebase"],
    category: "Software Development",
  },
  {
    title: "AI / ML Intern",
    companyName: "Aether AI",
    description: "Work on Python machine learning models, NLP pipelines, and data preprocessing.",
    location: "Hyderabad (On-site)",
    salary: "₹25,000 / month",
    jobType: "Internship",
    experience: "Fresher",
    skills: ["Python", "Machine Learning", "NLP"],
    category: "Data Science & AI",
  },
  {
    title: "UI/UX Product Designer",
    companyName: "PixelCraft Studio",
    description: "Create wireframes, design systems, and interactive prototypes in Figma.",
    location: "Pune (Remote)",
    salary: "₹6 - ₹11 LPA",
    jobType: "Full-Time",
    experience: "0-2 Years",
    skills: ["Figma", "Design Systems", "UI/UX", "Prototyping"],
    category: "UI/UX & Product Design",
  },
  {
    title: "Full-Stack JavaScript Developer",
    companyName: "TechNova Systems",
    description: "End-to-end feature development across Next.js frontend and Express backend.",
    location: "Noida (Hybrid)",
    salary: "₹9 - ₹15 LPA",
    jobType: "Full-Time",
    experience: "0-2 Years",
    skills: ["Next.js", "React", "Express.js", "Firebase"],
    category: "Software Development",
  },
  {
    title: "Junior Data Analyst",
    companyName: "FinEdge Labs",
    description: "Analyze business metrics using SQL, Python, and Excel dashboards.",
    location: "Indore (On-site)",
    salary: "₹5 - ₹8 LPA",
    jobType: "Full-Time",
    experience: "Fresher",
    skills: ["SQL", "Python", "Excel", "Data Analysis"],
    category: "Data Science & AI",
  },
];

// GET /api/jobs (Public with smart skill + city search)
const getAllJobs = async (req, res) => {
  try {
    const { q, location, jobType, experience, category, recruiterId } = req.query;

    let snapshot = await db.collection("jobs").get();

    // Agar Firestore jobs collection bilkul khali hai to starter jobs auto-seed karein
    if (snapshot.empty) {
      const batch = db.batch();
      starterJobs.forEach((item) => {
        const ref = db.collection("jobs").doc();
        batch.set(ref, {
          jobId: ref.id,
          companyId: "",
          recruiterId: "seed-recruiter",
          ...item,
          status: "approved",
          createdAt: FieldValue.serverTimestamp(),
        });
      });
      await batch.commit();
      snapshot = await db.collection("jobs").get();
    }

    let jobs = snapshot.docs
      .map((doc) => ({
        jobId: doc.id,
        ...doc.data(),
      }))
      .sort((a, b) => (b.createdAt?._seconds || 0) - (a.createdAt?._seconds || 0));

    if (recruiterId) {
      jobs = jobs.filter((job) => job.recruiterId === recruiterId);
    } else {
      jobs = jobs.filter((job) => job.status === "approved");
    }

    // Smart keyword / skill search (title, company, skills, description, category)
    if (q && q.trim()) {
      const words = q.toLowerCase().trim().split(/[\s,]+/).filter(Boolean);
      jobs = jobs.filter((job) => {
        const skillsText = Array.isArray(job.skills)
          ? job.skills.join(" ")
          : String(job.skills || "");
        const searchable = `${job.title || ""} ${job.companyName || ""} ${
          job.description || ""
        } ${job.category || ""} ${skillsText}`.toLowerCase();

        return words.every((word) => searchable.includes(word));
      });
    }

    // Smart city / location search
    if (location && location.trim()) {
      const loc = location.toLowerCase().trim();
      jobs = jobs.filter((job) =>
        (job.location || "").toLowerCase().includes(loc)
      );
    }

    if (category && category.trim()) {
      const cat = category.toLowerCase().trim();
      jobs = jobs.filter((job) =>
        (job.category || "").toLowerCase().includes(cat) ||
        (job.title || "").toLowerCase().includes(cat)
      );
    }

    if (jobType && jobType.trim()) {
      jobs = jobs.filter(
        (job) => (job.jobType || "").toLowerCase() === jobType.toLowerCase().trim()
      );
    }

    if (experience && experience.trim()) {
      jobs = jobs.filter(
        (job) => (job.experience || "").toLowerCase() === experience.toLowerCase().trim()
      );
    }

    res.status(200).json({
      success: true,
      count: jobs.length,
      jobs,
    });
  } catch (error) {
    console.error("getAllJobs error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch jobs" });
  }
};

// GET /api/jobs/:id
const getJobById = async (req, res) => {
  try {
    const { id } = req.params;
    const docSnap = await db.collection("jobs").doc(id).get();

    if (!docSnap.exists) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    res.status(200).json({
      success: true,
      job: { jobId: docSnap.id, ...docSnap.data() },
    });
  } catch (error) {
    console.error("getJobById error:", error);
    res.status(500).json({ success: false, message: "Failed to fetch job details" });
  }
};

// POST /api/jobs (Protected: Recruiter or Admin)
const createJob = async (req, res) => {
  try {
    const {
      title,
      description,
      location,
      salary,
      jobType,
      experience,
      skills,
      category,
      companyId,
      companyName,
    } = req.body;

    if (!title || !description || !location || !salary || !jobType) {
      return res.status(400).json({
        success: false,
        message: "Title, description, location, salary, and jobType are required.",
      });
    }

    const jobRef = db.collection("jobs").doc();
    const newJob = {
      jobId: jobRef.id,
      companyId: companyId || "",
      companyName: companyName || "Hiring Company",
      recruiterId: req.user.uid,
      title: title.trim(),
      description: description.trim(),
      location: location.trim(),
      salary: salary.trim(),
      jobType,
      experience: experience || "Fresher",
      category: category || "Software Development",
      skills: Array.isArray(skills) ? skills : [],
      status: "approved",
      createdAt: FieldValue.serverTimestamp(),
    };

    await jobRef.set(newJob);

    res.status(201).json({
      success: true,
      message: "Job created successfully",
      job: newJob,
    });
  } catch (error) {
    console.error("createJob error:", error);
    res.status(500).json({ success: false, message: "Failed to create job" });
  }
};

// PUT /api/jobs/:id
const updateJob = async (req, res) => {
  try {
    const { id } = req.params;
    const jobRef = db.collection("jobs").doc(id);
    const docSnap = await jobRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    const jobData = docSnap.data();
    if (jobData.recruiterId !== req.user.uid && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You can only edit your own job postings",
      });
    }

    const updates = { ...req.body };
    delete updates.jobId;
    delete updates.recruiterId;
    delete updates.createdAt;

    await jobRef.update(updates);

    res.status(200).json({
      success: true,
      message: "Job updated successfully",
    });
  } catch (error) {
    console.error("updateJob error:", error);
    res.status(500).json({ success: false, message: "Failed to update job" });
  }
};

// DELETE /api/jobs/:id
const deleteJob = async (req, res) => {
  try {
    const { id } = req.params;
    const jobRef = db.collection("jobs").doc(id);
    const docSnap = await jobRef.get();

    if (!docSnap.exists) {
      return res.status(404).json({ success: false, message: "Job not found" });
    }

    const jobData = docSnap.data();
    if (jobData.recruiterId !== req.user.uid && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You can only delete your own job postings",
      });
    }

    await jobRef.delete();

    res.status(200).json({
      success: true,
      message: "Job deleted successfully",
    });
  } catch (error) {
    console.error("deleteJob error:", error);
    res.status(500).json({ success: false, message: "Failed to delete job" });
  }
};

module.exports = { getAllJobs, getJobById, createJob, updateJob, deleteJob };