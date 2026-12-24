import express from "express";
import cors from "cors";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import multer from "multer";
import { fileURLToPath } from "url";

try {
  process.loadEnvFile?.();
} catch {
  // .env is optional (e.g. in production where env vars are injected)
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5001;

const uploadDir = path.join(__dirname, "../public/uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const dataDir = path.join(__dirname, "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dataFile = path.join(dataDir, "projects.json");
const certFile = path.join(dataDir, "certifications.json");
const openSourceFile = path.join(dataDir, "opensource.json");
const settingsFile = path.join(dataDir, "settings.json");
const leetcodeFile = path.join(dataDir, "leetcode.json");

const GITHUB_USERNAME = process.env.GITHUB_USERNAME || "debojitdey037";
const LEETCODE_USERNAME = process.env.LEETCODE_USERNAME || "Coder_2006_24";

const initialLeetcode = {
  username: LEETCODE_USERNAME,
  totalSolved: 261,
  easySolved: 199,
  mediumSolved: 56,
  hardSolved: 6,
  ranking: 646692,
  updatedAt: new Date().toISOString(),
};

const initialSettings = {
  profileImage: "/images/profile.jpg",
  resumeUrl: "/Debojit_Dey_Resume.pdf",
  resumeName: "Debojit_Dey_Resume.pdf",
};

const initialOpenSource = [
  {
    id: "os-stdlib",
    name: "stdlib",
    program: "GSoC",
    githubOrg: "stdlib-js",
    repo: "",
    url: "https://github.com/pulls?q=is%3Apr+is%3Amerged+author%3Adebojitdey037+org%3Astdlib-js",
    fallbackCount: 31,
  },
  {
    id: "os-openvino",
    name: "OpenVINO",
    program: "GSoC",
    githubOrg: "openvinotoolkit",
    repo: "",
    url: "https://github.com/pulls?q=is%3Apr+is%3Amerged+author%3Adebojitdey037+org%3Aopenvinotoolkit",
    fallbackCount: 1,
  },
  {
    id: "os-sugarlabs",
    name: "Sugar Labs",
    program: "GSoC",
    githubOrg: "sugarlabs",
    repo: "sugarlabs/musicblocks",
    url: "https://github.com/sugarlabs/musicblocks/pulls?q=is%3Apr+author%3Adebojitdey037+is%3Amerged",
    fallbackCount: 3,
  },
  {
    id: "os-meshery",
    name: "Meshery",
    program: "LFX",
    githubOrg: "meshery",
    repo: "",
    url: "https://github.com/pulls?q=is%3Apr+is%3Amerged+author%3Adebojitdey037+org%3Ameshery",
    fallbackCount: 11,
  },
  {
    id: "os-kubescape",
    name: "KubeScape",
    program: "LFX",
    githubOrg: "kubescape",
    repo: "kubescape/kubescape",
    url: "https://github.com/kubescape/kubescape/pulls?q=is%3Apr+is%3Amerged+author%3Adebojitdey037",
    fallbackCount: 1,
  },
  {
    id: "os-kubescape-io",
    name: "KubeScape.io",
    program: "LFX",
    githubOrg: "kubescape",
    repo: "kubescape/kubescape.io",
    url: "https://github.com/kubescape/kubescape.io/pulls?q=is%3Apr+is%3Amerged+author%3Adebojitdey037",
    fallbackCount: 1,
  },
];

const initialCertifications = [
  {
    id: "cert-1",
    title: "Python (Basic)",
    issuer: "HackerRank",
    issuedDate: "Jul 2026",
    credentialId: "42F88A64BDDB",
    credentialUrl: "https://www.hackerrank.com/certificates/42f88a64bddb",
    logo: "/images/cert-hackerrank.png",
  },
  {
    id: "cert-2",
    title: "CRUD Operations in MongoDB",
    issuer: "MongoDB",
    issuedDate: "Jun 2026",
    credentialId: "MDBjyssb84dw6",
    credentialUrl: "https://learn.mongodb.com/c/jVny_XN8T5qMwt5KzQIH6A",
    logo: "/images/cert-mongodb.png",
  },
];

const initialProjects = [
  {
    id: "1",
    title: "Restaurant Order & Kitchen Management",
    category: "Full-Stack Web Application",
    tools: "React 19, Vite, Node.js, Express, MongoDB, JWT, Mongoose",
    description:
      "Full-stack restaurant ordering system with customer self-service ordering, live Kitchen Display System with 10s auto-refresh, admin analytics dashboard, and 5% GST billing lifecycle.",
    image: "/images/proj-restaurant.webp",
    github: "https://github.com/debojitdey037/restaurant-order-table-management-kitchen-automation-system",
    demo: "https://restaurant-order-table-management-k.vercel.app/menu",
    link: "https://restaurant-order-table-management-k.vercel.app/menu",
    createdAt: new Date().toISOString(),
  },
  {
    id: "2",
    title: "HR Policy Assistant",
    category: "AI-Powered Web Application",
    tools: "Python, LangChain, Google Gemini, ChromaDB, Streamlit, RAG",
    description:
      "Retrieval-augmented generation (RAG) chatbot answering employee questions from a 79-page HR policy manual using LangChain, Google Gemini and ChromaDB with Streamlit interface.",
    image: "/images/proj-hr-ai.webp",
    github: "https://github.com/debojitdey037/HR-Policy-Assistant",
    demo: "https://hr-policy-assistant-rmufus2vxrx3sappndmno8g.streamlit.app/",
    createdAt: new Date().toISOString(),
  },
  {
    id: "3",
    title: "SpendWise – Budget Tracker App",
    category: "Mobile Application (Android)",
    tools: "Kotlin, Jetpack Compose, Room DB, Google ML Kit, Gradle",
    description:
      "Native Android expense tracker built with Jetpack Compose for declarative UI, Room database for local storage, and ML Kit for smart receipt scanning and categorisation.",
    image: "/images/proj-spendwise.webp",
    github: "https://github.com/debojitdey037/SPENDWISE-APP",
    createdAt: new Date().toISOString(),
  },
  {
    id: "4",
    title: "EventSphere – Event Manager",
    category: "Full-Stack MVC Platform",
    tools: "Node.js, Express, MongoDB, EJS, JWT, Helmet, bcrypt",
    description:
      "Full-stack event management and ticketing platform supporting 5 user roles with role-based route guards, atomic seat booking, and race-condition-safe reservations.",
    image: "/images/proj-event.webp",
    github: "https://github.com/debojitdey037/Event-Manager",
    demo: "https://event-manager-seven-pi.vercel.app/",
    link: "https://event-manager-seven-pi.vercel.app/",
    createdAt: new Date().toISOString(),
  },
  {
    id: "5",
    title: "ShowTime – TV Show Finder",
    category: "Frontend Web Application",
    tools: "JavaScript, Vite, TVmaze REST API, Client-Side Routing",
    description:
      "Searchable TV show browser that fetches data from the TVmaze API with a dynamic search grid, /shows/:id detail routes, cast lists, and fully responsive design.",
    image: "/images/proj-showtime.webp",
    github: "https://github.com/debojitdey037/ps6-ShowTime-a-TV-Show-Finder",
    demo: "https://ps6-show-time-a-tv-show-finder.vercel.app/shows",
    link: "https://ps6-show-time-a-tv-show-finder.vercel.app/shows",
    createdAt: new Date().toISOString(),
  },
  {
    id: "6",
    title: "AskMyPDF – AI Document Chat",
    category: "AI-Powered Web Application",
    tools: "Python, LangChain, OpenAI, FAISS, Streamlit, PyPDF2",
    description:
      "Upload any PDF and chat with it instantly. Uses LangChain and FAISS vector search with OpenAI embeddings to deliver accurate, context-aware answers from your documents.",
    image: "/images/proj-askmypdf.webp",
    github: "https://github.com/debojitdey037/AskMyPDF",
    createdAt: new Date().toISOString(),
  },
];

function readProjects() {
  try {
    if (!fs.existsSync(dataFile)) {
      fs.writeFileSync(dataFile, JSON.stringify(initialProjects, null, 2));
      return initialProjects;
    }
    const raw = fs.readFileSync(dataFile, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading projects:", err);
    return initialProjects;
  }
}

function saveProjects(projects) {
  fs.writeFileSync(dataFile, JSON.stringify(projects, null, 2), "utf-8");
}

app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use("/uploads", express.static(uploadDir));
app.use("/api", (_req, res, next) => {
  res.set("Cache-Control", "no-store, no-cache, must-revalidate, proxy-revalidate");
  res.set("Pragma", "no-cache");
  res.set("Expires", "0");
  next();
});

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9]/g, "_");
    cb(null, `${base}_${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, 
  fileFilter: (_req, file, cb) => {
    if (file.mimetype.startsWith("image/")) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed."));
    }
  },
});

const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "debojitdey037@gmail.com";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
const SECRET_TOKEN =
  process.env.ADMIN_SECRET ||
  (ADMIN_PASSWORD
    ? crypto.createHmac("sha256", ADMIN_PASSWORD).update(ADMIN_USERNAME).digest("hex")
    : crypto.randomBytes(32).toString("hex"));

function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: "Unauthorized: Missing token" });
  }
  const token = authHeader.replace(/^Bearer\s+/i, "");
  if (token !== SECRET_TOKEN) {
    return res.status(403).json({ error: "Forbidden: Invalid token" });
  }
  next();
}

app.post("/api/auth/login", (req, res) => {
  if (!ADMIN_PASSWORD) {
    return res.status(503).json({ error: "Admin login is not configured on the server" });
  }
  const { username, password } = req.body;
  if (
    (username === ADMIN_USERNAME || username === ADMIN_EMAIL) &&
    password === ADMIN_PASSWORD
  ) {
    return res.json({
      success: true,
      token: SECRET_TOKEN,
      user: {
        name: "Debojit Dey",
        email: ADMIN_EMAIL,
        role: "admin",
      },
    });
  }
  return res.status(401).json({ error: "Invalid username or password" });
});

app.get("/api/auth/me", requireAdmin, (_req, res) => {
  res.json({
    authenticated: true,
    user: {
      name: "Debojit Dey",
      email: ADMIN_EMAIL,
      role: "admin",
    },
  });
});

app.get("/api/projects", (_req, res) => {
  const projects = readProjects();
  res.json(projects);
});

app.post("/api/projects", requireAdmin, (req, res) => {
  const { title, category, tools, description, image, link, github } = req.body;
  if (!title || !description) {
    return res.status(400).json({ error: "Title and description are required" });
  }
  const projects = readProjects();
  const newProject = {
    id: String(Date.now()),
    title: title.trim(),
    category: (category || "Software Project").trim(),
    tools: (tools || "React, TypeScript, Node.js").trim(),
    description: description.trim(),
    image: image || "/images/placeholder.webp",
    link: link || "",
    github: github || "",
    createdAt: new Date().toISOString(),
  };
  projects.unshift(newProject);
  saveProjects(projects);
  res.status(201).json(newProject);
});

app.put("/api/projects/:id", requireAdmin, (req, res) => {
  const { id } = req.params;
  const { title, category, tools, description, image, link, github } = req.body;
  const projects = readProjects();
  const index = projects.findIndex((p) => p.id === id);
  if (index === -1) {
    return res.status(404).json({ error: "Project not found" });
  }
  projects[index] = {
    ...projects[index],
    title: title !== undefined ? title.trim() : projects[index].title,
    category: category !== undefined ? category.trim() : projects[index].category,
    tools: tools !== undefined ? tools.trim() : projects[index].tools,
    description: description !== undefined ? description.trim() : projects[index].description,
    image: image !== undefined ? image : projects[index].image,
    link: link !== undefined ? link : projects[index].link,
    github: github !== undefined ? github : projects[index].github,
    updatedAt: new Date().toISOString(),
  };
  saveProjects(projects);
  res.json(projects[index]);
});

app.delete("/api/projects/:id", requireAdmin, (req, res) => {
  const { id } = req.params;
  let projects = readProjects();
  const exists = projects.some((p) => p.id === id);
  if (!exists) {
    return res.status(404).json({ error: "Project not found" });
  }
  projects = projects.filter((p) => p.id !== id);
  saveProjects(projects);
  res.json({ success: true, message: "Project deleted successfully" });
});

app.post("/api/upload", requireAdmin, upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No image file provided" });
  }
  try {
    const filePath = path.join(uploadDir, req.file.filename);
    const buffer = fs.readFileSync(filePath);
    if (buffer.length <= 2 * 1024 * 1024) {
      const dataUrl = `data:${req.file.mimetype};base64,${buffer.toString("base64")}`;
      try { fs.unlinkSync(filePath); } catch {}
      return res.json({ url: dataUrl });
    }
  } catch {}
  const fileUrl = `/uploads/${req.file.filename}`;
  res.json({ url: fileUrl });
});

function readCerts() {
  try {
    if (!fs.existsSync(certFile)) {
      fs.writeFileSync(certFile, JSON.stringify(initialCertifications, null, 2));
      return initialCertifications;
    }
    return JSON.parse(fs.readFileSync(certFile, "utf-8"));
  } catch {
    return initialCertifications;
  }
}
function saveCerts(data) {
  fs.writeFileSync(certFile, JSON.stringify(data, null, 2), "utf-8");
}

app.get("/api/certifications", (_req, res) => {
  res.json(readCerts());
});

app.post("/api/certifications", requireAdmin, (req, res) => {
  const { title, issuer, issuedDate, credentialId, credentialUrl, logo } = req.body;
  if (!title || !issuer) {
    return res.status(400).json({ error: "Title and issuer are required" });
  }
  const certs = readCerts();
  const newCert = {
    id: `cert-${Date.now()}`,
    title: title.trim(),
    issuer: issuer.trim(),
    issuedDate: (issuedDate || "").trim(),
    credentialId: (credentialId || "").trim(),
    credentialUrl: (credentialUrl || "").trim(),
    logo: logo || "",
    createdAt: new Date().toISOString(),
  };
  certs.unshift(newCert);
  saveCerts(certs);
  res.status(201).json(newCert);
});

app.delete("/api/certifications/:id", requireAdmin, (req, res) => {
  let certs = readCerts();
  const exists = certs.some((c) => c.id === req.params.id);
  if (!exists) return res.status(404).json({ error: "Certification not found" });
  certs = certs.filter((c) => c.id !== req.params.id);
  saveCerts(certs);
  res.json({ success: true });
});

const uploadPdf = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "application/pdf" || file.originalname.toLowerCase().endsWith(".pdf")) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF files are allowed."));
    }
  },
});

function readSettings() {
  try {
    if (!fs.existsSync(settingsFile)) {
      fs.writeFileSync(settingsFile, JSON.stringify(initialSettings, null, 2));
      return initialSettings;
    }
    return { ...initialSettings, ...JSON.parse(fs.readFileSync(settingsFile, "utf-8")) };
  } catch {
    return initialSettings;
  }
}

function saveSettings(data) {
  fs.writeFileSync(settingsFile, JSON.stringify(data, null, 2), "utf-8");
}

function removeUploadedFileIfPresent(fileUrl) {
  if (fileUrl && fileUrl.startsWith("/uploads/")) {
    const filePath = path.join(uploadDir, path.basename(fileUrl));
    if (fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch {}
    }
  }
}

function readOpenSource() {
  try {
    if (!fs.existsSync(openSourceFile)) {
      fs.writeFileSync(openSourceFile, JSON.stringify(initialOpenSource, null, 2));
      return initialOpenSource;
    }
    return JSON.parse(fs.readFileSync(openSourceFile, "utf-8"));
  } catch {
    return initialOpenSource;
  }
}

function saveOpenSource(data) {
  fs.writeFileSync(openSourceFile, JSON.stringify(data, null, 2), "utf-8");
}

const prCountCache = new Map();
const PR_CACHE_TTL_MS = 15 * 60 * 1000;

async function fetchMergedPRCount(orgEntry) {
  const qualifier = orgEntry.repo
    ? `repo:${orgEntry.repo}`
    : orgEntry.githubOrg
      ? `org:${orgEntry.githubOrg}`
      : "";
  if (!qualifier) return orgEntry.fallbackCount || 0;

  const cacheKey = `${GITHUB_USERNAME}:${qualifier}`;
  const cached = prCountCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < PR_CACHE_TTL_MS) {
    return cached.count;
  }

  try {
    const q = encodeURIComponent(`is:pr is:merged author:${GITHUB_USERNAME} ${qualifier}`);
    const headers = {
      Accept: "application/vnd.github+json",
      "User-Agent": "debojit-portfolio-backend",
    };
    if (process.env.GITHUB_TOKEN) {
      headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    }
    const resp = await fetch(`https://api.github.com/search/issues?q=${q}&per_page=1`, { headers });
    if (resp.ok) {
      const json = await resp.json();
      if (typeof json.total_count === "number") {
        const count = Math.max(json.total_count, orgEntry.fallbackCount || 0);
        prCountCache.set(cacheKey, { count, ts: Date.now() });
        return count;
      }
    }
  } catch {
    // Fall back to stored count if GitHub API is unreachable or rate-limited
  }
  return orgEntry.fallbackCount || 0;
}

app.get("/api/settings", (_req, res) => {
  const { resumeData: _omitted, ...publicSettings } = readSettings();
  res.json(publicSettings);
});

app.get("/api/resume", (_req, res) => {
  const settings = readSettings();
  if (settings.resumeData) {
    const buf = Buffer.from(settings.resumeData, "base64");
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename="${settings.resumeName || "Debojit_Dey_Resume.pdf"}"`
    );
    return res.send(buf);
  }
  const defaultPdf = path.join(__dirname, "../public/Debojit_Dey_Resume.pdf");
  if (fs.existsSync(defaultPdf)) {
    return res.sendFile(defaultPdf);
  }
  res.status(404).json({ error: "Resume not found" });
});

app.post("/api/settings/photo", requireAdmin, upload.single("image"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No image file provided" });
  }
  const settings = readSettings();
  removeUploadedFileIfPresent(settings.profileImage);

  const filePath = path.join(uploadDir, req.file.filename);
  const buffer = fs.readFileSync(filePath);
  const dataUrl = `data:${req.file.mimetype};base64,${buffer.toString("base64")}`;
  try { fs.unlinkSync(filePath); } catch {}

  settings.profileImage = dataUrl;
  saveSettings(settings);
  const { resumeData: _omitted, ...publicSettings } = settings;
  res.json(publicSettings);
});

app.post("/api/settings/resume", requireAdmin, uploadPdf.single("resume"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No PDF file provided" });
  }
  const settings = readSettings();
  removeUploadedFileIfPresent(settings.resumeUrl);

  const filePath = path.join(uploadDir, req.file.filename);
  const buffer = fs.readFileSync(filePath);
  try { fs.unlinkSync(filePath); } catch {}

  settings.resumeData = buffer.toString("base64");
  settings.resumeUrl = "/api/resume";
  settings.resumeName = req.file.originalname;
  saveSettings(settings);
  const { resumeData: _omitted, ...publicSettings } = settings;
  res.json(publicSettings);
});

app.get("/api/opensource", async (_req, res) => {
  const list = readOpenSource();
  let updated = false;
  const enriched = await Promise.all(
    list.map(async (item) => {
      const mergedCount = await fetchMergedPRCount(item);
      if (mergedCount > (item.fallbackCount || 0)) {
        item.fallbackCount = mergedCount;
        updated = true;
      }
      return { ...item, mergedCount };
    })
  );
  if (updated) saveOpenSource(list);
  res.json(enriched);
});

app.post("/api/opensource", requireAdmin, async (req, res) => {
  const { name, program, githubOrg, repo, url, fallbackCount } = req.body;
  if (!name || !program) {
    return res.status(400).json({ error: "Organization name and program (LFX/GSoC) are required" });
  }
  const list = readOpenSource();
  const cleanOrg = (githubOrg || "").trim();
  const cleanRepo = (repo || "").trim();
  const defaultUrl = cleanRepo
    ? `https://github.com/${cleanRepo}/pulls?q=is%3Apr+is%3Amerged+author%3A${GITHUB_USERNAME}`
    : cleanOrg
      ? `https://github.com/pulls?q=is%3Apr+is%3Amerged+author%3A${GITHUB_USERNAME}+org%3A${cleanOrg}`
      : "https://github.com";

  const newEntry = {
    id: `os-${Date.now()}`,
    name: name.trim(),
    program: program === "GSoC" ? "GSoC" : "LFX",
    githubOrg: cleanOrg,
    repo: cleanRepo,
    url: (url || defaultUrl).trim(),
    fallbackCount: Number(fallbackCount) || 0,
  };
  const mergedCount = await fetchMergedPRCount(newEntry);
  newEntry.fallbackCount = Math.max(newEntry.fallbackCount, mergedCount);
  list.push(newEntry);
  saveOpenSource(list);
  res.status(201).json({ ...newEntry, mergedCount: newEntry.fallbackCount });
});

app.put("/api/opensource/:id", requireAdmin, (req, res) => {
  const list = readOpenSource();
  const idx = list.findIndex((o) => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: "Organization not found" });
  const { name, program, githubOrg, repo, url, fallbackCount } = req.body;
  list[idx] = {
    ...list[idx],
    name: name !== undefined ? name.trim() : list[idx].name,
    program: program !== undefined ? (program === "GSoC" ? "GSoC" : "LFX") : list[idx].program,
    githubOrg: githubOrg !== undefined ? githubOrg.trim() : list[idx].githubOrg,
    repo: repo !== undefined ? repo.trim() : list[idx].repo,
    url: url !== undefined ? url.trim() : list[idx].url,
    fallbackCount: fallbackCount !== undefined ? Number(fallbackCount) : list[idx].fallbackCount,
  };
  saveOpenSource(list);
  res.json(list[idx]);
});

app.delete("/api/opensource/:id", requireAdmin, (req, res) => {
  let list = readOpenSource();
  if (!list.some((o) => o.id === req.params.id)) {
    return res.status(404).json({ error: "Organization not found" });
  }
  list = list.filter((o) => o.id !== req.params.id);
  saveOpenSource(list);
  res.json({ success: true });
});

let leetcodeCache = { data: null, ts: 0 };

function readLeetcodeFallback() {
  try {
    if (!fs.existsSync(leetcodeFile)) {
      fs.writeFileSync(leetcodeFile, JSON.stringify(initialLeetcode, null, 2));
      return initialLeetcode;
    }
    return { ...initialLeetcode, ...JSON.parse(fs.readFileSync(leetcodeFile, "utf-8")) };
  } catch {
    return initialLeetcode;
  }
}

app.get("/api/leetcode", async (_req, res) => {
  if (leetcodeCache.data && Date.now() - leetcodeCache.ts < PR_CACHE_TTL_MS) {
    return res.json(leetcodeCache.data);
  }

  const fallback = readLeetcodeFallback();
  try {
    const resp = await fetch("https://leetcode.com/graphql", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "User-Agent": "debojit-portfolio-backend",
      },
      body: JSON.stringify({
        query:
          "query getUserProfile($username: String!) { matchedUser(username: $username) { username profile { ranking } submitStats: submitStatsGlobal { acSubmissionNum { difficulty count } } } }",
        variables: { username: LEETCODE_USERNAME },
      }),
    });

    if (resp.ok) {
      const json = await resp.json();
      const user = json?.data?.matchedUser;
      const stats = user?.submitStats?.acSubmissionNum;
      if (Array.isArray(stats)) {
        const findCount = (diff) => stats.find((s) => s.difficulty === diff)?.count ?? 0;
        const liveData = {
          username: user.username || LEETCODE_USERNAME,
          totalSolved: Math.max(findCount("All"), fallback.totalSolved),
          easySolved: Math.max(findCount("Easy"), fallback.easySolved),
          mediumSolved: Math.max(findCount("Medium"), fallback.mediumSolved),
          hardSolved: Math.max(findCount("Hard"), fallback.hardSolved),
          ranking: user?.profile?.ranking || fallback.ranking,
          updatedAt: new Date().toISOString(),
        };
        leetcodeCache = { data: liveData, ts: Date.now() };
        fs.writeFileSync(leetcodeFile, JSON.stringify(liveData, null, 2), "utf-8");
        return res.json(liveData);
      }
    }
  } catch {
    // Fall back to stored stats
  }

  res.json(fallback);
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});

