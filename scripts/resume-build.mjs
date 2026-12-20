/**
 * Role-tailored resume generator.
 *
 * The portfolio offers four resume variants (Full Stack / AI Engineer /
 * Backend / Frontend). The Full Stack PDF (`public/Lakshya-Shahi-Resume.pdf`)
 * is the original hand-made file and is not regenerated here; this script
 * builds the other three so they match its design.
 *
 * Each variant keeps the same real experience, education and projects — the
 * tailoring is honest: the summary is rewritten for the role, projects and
 * skill lines are re-ordered so the role-relevant ones come first, and the
 * AI variant additionally lists the Claude Platform 101 certificate (it is
 * already shown on the site's Milestones section).
 *
 * Usage: node scripts/resume-build.mjs
 *   (or `npm run build:resumes`). Requires Microsoft Edge for the
 *   HTML -> PDF print step; override its location with EDGE_PATH.
 */

import { existsSync, writeFileSync, rmSync, mkdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const publicDir = path.join(root, "public");

/* ------------------------------------------------------------------ */
/* Shared content — identical across every variant unless noted.    */
/* ------------------------------------------------------------------ */

const shared = {
  name: "Lakshya Shahi",
  contact: {
    phone: "+91 8882305245",
    email: "lakshyashahi0712@gmail.com",
    github: "https://github.com/lakshyashahi0712",
    linkedin: "https://www.linkedin.com/in/lakshya-shahi-739a53334",
    location: "Ghaziabad, India",
  },
  experience: [
    {
      org: "DRDO SAG",
      role: "Full Stack and Cybersecurity Intern",
      // ordinal suffix rendered as <sup>, matching the original PDF
      date: ['7<sup>th</sup> June – 31<sup>st</sup> July 2026'],
      bullets: [
        "Building a MERN-stack Network Operations Center (NOC) dashboard for real-time device monitoring and network scanning, using Socket.io for live updates and PM2 for deployment",
        "Studied networking fundamentals from the ground up — OSI model, network devices/protocols, air-gapped networks — to support cybersecurity-focused development",
      ],
    },
    {
      org: "Google Developers Group (GTBIT)",
      subrole: "Web Development Team Member",
      date: "Sep 2024 – Present",
      bullets: [
        "Contributed to web development projects and knowledge-sharing sessions within a community of 100+ developers",
        "Completed three consecutive Google Cloud Arcade seasons, achieving highest tier recognition across all seasons",
      ],
    },
  ],
  projects: {
    streamergpt: {
      name: "StreamerGPT",
      tech: ["React.js", "Redux", "Tailwind CSS", "TMDB API", "Gemini API"],
      live: "https://streamer-gpt.vercel.app",
      bullets: [
        "Built Netflix-inspired web app with AI-driven personalized recommendations, improving content discovery by ~40%",
        "Designed fully responsive UI achieving 100% Lighthouse score; integrated REST APIs handling 500+ movie entries",
      ],
    },
    devtinder: {
      name: "DevTinder",
      tech: ["Node.js", "Express.js", "MongoDB", "React.js"],
      live: null,
      bullets: [
        "Built developer collaboration platform with secure JWT authentication and intelligent skill-based matching system",
        "Tested with 30+ profiles; achieved 100% valid login success rate and enabled 10+ successful developer matches",
      ],
    },
    acinsights: {
      name: "AC Insights",
      tech: ["Chrome Extension (Manifest V3)", "JavaScript", "Groq API"],
      live: null,
      bullets: [
        "Built a full-featured Chrome Extension for the Apna College course platform with MutationObserver-based handling for its Vue SPA",
        "Integrated Groq Whisper/Llama AI to generate live notes; published to GitHub",
      ],
    },
    flood: {
      name: "Urban Flood Nowcasting (SIH 2026)",
      tech: ["Python", "FastAPI", "WebSocket", "Docker"],
      live: null,
      bullets: [
        "SIH 2026 team-selection project, college internal-round shortlist — 0–3h ensemble flood nowcasting + replay digital twin; FastAPI + WebSocket, Dockerized; provenance-tagged outputs",
      ],
    },
    campus: {
      name: "Campus Event Ticketing + QR System",
      tech: ["Node.js", "Express.js", "QR codes", "Vite"],
      live: null,
      bullets: [
        "QR event-ticketing system — unique passes, QR-scan entry updates attendance in real time",
      ],
    },
  },
  education: [
    {
      degree: "B.Tech - Information Technology",
      school: "Guru Tegh Bahadur Institute of Technology (GGSIPU), New Delhi",
      cgpa: "8.31",
      date: "2024 – 2028",
    },
    {
      degree: "Senior Secondary (XII)",
      school: "Preet Vihar Govt. Coed Senior Secondary School",
      date: "2024",
    },
    {
      degree: "Secondary (X)",
      school: "Ram Kishan Institute, Ghaziabad",
      date: "2022",
    },
  ],
  certs: [
    "Generative AI Fundamentals — Google Cloud (Nov 2023)",
    "Introduction to Large Language Models — Google Cloud (Nov 2023)",
    "Build Infrastructure with Terraform on Google Cloud — Google Cloud (Nov 2023)",
    "Responsible AI: Applying AI Principles with Google Cloud — Google Cloud (Nov 2023)",
  ],
};

/* ------------------------------------------------------------------ */
/* The three generated variants.                                     */
/* ------------------------------------------------------------------ */

const variants = [
  {
    file: "Lakshya-Shahi-Resume-AI-Engineer.pdf",
    title: "AI Engineer",
    summary:
      "Third-year B.Tech IT student at GTBIT with hands-on experience shipping AI-driven web applications — LLM-powered recommendations, speech-to-text note generation, and evidence-constrained ensemble forecasting. Currently interning at DRDO SAG building a real-time NOC dashboard. Comfortable with REST APIs, Git-based version control, Agile workflows, and the Software Development Lifecycle. Actively seeking AI engineering internship opportunities.",
    // role-relevant projects first
    projectOrder: ["flood", "acinsights", "streamergpt", "campus", "devtinder"],
    skills: [
      ["Languages", "JavaScript (ES6+), Java, SQL, HTML5, CSS3"],
      [
        "AI & LLMs",
        "LLM integration (Gemini API, Groq API), speech-to-text (Whisper), ensemble forecasting pipelines (Python)",
      ],
      ["Frontend", "React.js, Redux, Tailwind CSS, React Router"],
      ["Backend & DB", "Node.js, Express.js, MongoDB, Socket.io, REST APIs"],
      [
        "Tools",
        "Git, GitHub, Google Cloud Platform, Agile, SDLC, Networking (OSI, NOC/SOC), Problem Solving",
      ],
    ],
    // the Anthropic certificate is shown on the site already — pull it into the AI resume
    certs: [
      "Claude Platform 101 — Anthropic (Aug 2026)",
      ...shared.certs,
    ],
  },
  {
    file: "Lakshya-Shahi-Resume-Backend-Developer.pdf",
    title: "Backend Developer",
    summary:
      "Third-year B.Tech IT student at GTBIT with hands-on expertise in backend development using Node.js, Express.js, and MongoDB. Built secure JWT authentication, REST APIs, and real-time systems with Socket.io; currently interning at DRDO SAG building a real-time NOC dashboard with PM2-managed deployment. Shipped 5+ production-grade projects with measurable impact metrics. Comfortable with Git-based version control, Agile workflows, and the Software Development Lifecycle. Actively seeking backend development internship opportunities.",
    projectOrder: ["devtinder", "campus", "streamergpt", "flood", "acinsights"],
    skills: [
      [
        "Backend & DB",
        "Node.js, Express.js, MongoDB, Socket.io, REST APIs, JWT authentication",
      ],
      ["Languages", "JavaScript (ES6+), Java, SQL"],
      ["Frontend", "React.js, Redux, Tailwind CSS, React Router"],
      [
        "Tools",
        "Git, GitHub, Google Cloud Platform, Agile, SDLC, Networking (OSI, NOC/SOC), Problem Solving",
      ],
    ],
    certs: shared.certs,
  },
  {
    file: "Lakshya-Shahi-Resume-Frontend-Developer.pdf",
    title: "Frontend Developer",
    summary:
      "Third-year B.Tech IT student at GTBIT with hands-on expertise in frontend development using React, Redux, and Tailwind CSS. Built interfaces that hold up under real use — a streaming app scoring 100% on Lighthouse, a real-time QR ticketing front end, and a Chrome extension that survives a single-page app rewriting the DOM underneath it. Currently interning at DRDO SAG building a real-time NOC dashboard. Comfortable with REST APIs, Git-based version control, Agile workflows, and the Software Development Lifecycle. Actively seeking front-end engineering internship opportunities.",
    projectOrder: ["streamergpt", "acinsights", "campus", "devtinder", "flood"],
    skills: [
      [
        "Frontend",
        "React.js, Redux, Tailwind CSS, React Router, responsive design, Lighthouse performance",
      ],
      ["Languages", "JavaScript (ES6+), Java, SQL, HTML5, CSS3"],
      ["Backend & DB", "Node.js, Express.js, MongoDB, Socket.io, REST APIs"],
      [
        "Tools",
        "Git, GitHub, Google Cloud Platform, Agile, SDLC, Networking (OSI, NOC/SOC), Problem Solving",
      ],
    ],
    certs: shared.certs,
  },
  {
    file: "Lakshya-Shahi-Resume-Full-Stack-Developer.pdf",
    title: "Full Stack Developer",
    summary:
      "Third-year B.Tech IT student at GTBIT with hands-on experience shipping MERN applications end to end — React/Redux front ends over Node/Express/MongoDB APIs and real-time Socket.io systems. Currently interning at DRDO SAG building a real-time NOC dashboard with PM2-managed deployment. Comfortable with Git-based version control, Agile workflows, and the Software Development Lifecycle. Actively seeking full-stack development internship opportunities.",
    projectOrder: ["streamergpt", "devtinder", "acinsights", "campus", "flood"],
    skills: [
      ["Frontend", "React.js, Redux, Tailwind CSS, React Router"],
      [
        "Backend & DB",
        "Node.js, Express.js, MongoDB, Socket.io, REST APIs, JWT authentication",
      ],
      ["Languages", "JavaScript (ES6+), Java, SQL"],
      [
        "Tools",
        "Git, GitHub, Google Cloud Platform, Agile, SDLC, Networking (OSI, NOC/SOC), Problem Solving",
      ],
    ],
    certs: shared.certs,
  },
];

/* ------------------------------------------------------------------ */
/* HTML template — mirrors the original PDF's design.                */
/* ------------------------------------------------------------------ */

const escape = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const bullets = (items) =>
  items
    .map((b) => `      <li>${escape(b)}</li>`)
    .join("\n");

function renderExperience(entries) {
  return entries
    .map((e) => {
      const sub = e.subrole
        ? `\n        <div class="subrole">${escape(e.subrole)}</div>`
        : "";
      return `      <div class="entry">
        <div class="row">
          <span class="org"><strong>${escape(e.org)}${e.role ? ` — ${escape(e.role)}` : ""}</strong></span>
          <span class="date">${e.date}</span>
        </div>${sub}
        <ul class="bullets">
${bullets(e.bullets)}
        </ul>
      </div>`;
    })
    .join("\n");
}

function renderProjects(projects, order) {
  return order
    .map((key) => {
      const p = projects[key];
      const tech = p.tech.map(escape).join(" · ");
      const live = p.live
        ? ` <a class="live" href="${escape(p.live)}">Live<span class="arr">↗</span></a>`
        : "";
      return `      <div class="entry">
        <div class="proj-head"><strong>${escape(p.name)}</strong><span class="tech"> · ${tech}</span>${live}</div>
        <ul class="bullets">
${bullets(p.bullets)}
        </ul>
      </div>`;
    })
    .join("\n");
}

function renderSkills(lines) {
  return lines
    .map(
      ([label, value]) =>
        `      <p class="skill"><strong>${escape(label)}:</strong> ${escape(value)}</p>`,
    )
    .join("\n");
}

function renderEducation(items) {
  return items
    .map((e) => {
      const cgpa = e.cgpa
        ? `\n        <div class="cgpa">CGPA: ${escape(e.cgpa)}</div>`
        : "";
      return `      <div class="entry edu">
        <div class="row">
          <span><strong>${escape(e.degree)}</strong></span>
          <span class="date">${escape(e.date)}</span>
        </div>
        <div class="school">${escape(e.school)}</div>${cgpa}
      </div>`;
    })
    .join("\n");
}

function renderCerts(certs) {
  return `      <ul class="bullets certs">
${certs.map((c) => `        <li>${escape(c)}</li>`).join("\n")}
      </ul>`;
}

function renderHtml(v) {
  const c = shared.contact;
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${escape(shared.name)} — ${escape(v.title)}</title>
<style>
  @page { size: A4; margin: 9mm 8.5mm 8mm 8.5mm; }
  * { box-sizing: border-box; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  html, body { margin: 0; padding: 0; }
  body {
    font-family: "Times New Roman", Times, serif;
    font-size: 10pt;
    line-height: 1.13;
    color: #000;
  }
  a { color: #0563c1; }

  /* ---- header ---- */
  h1 { font-size: 20pt; line-height: 1.1; margin: 0; }
  .title { font-size: 12pt; font-weight: bold; color: #2563eb; margin: 2pt 0 3pt; }
  .contact { font-size: 10.5pt; margin: 0 0 5pt; }
  .contact .sep { padding: 0 5pt; }
  .contact a { color: #0563c1; text-decoration: underline; }
  .arr { font-family: "Cambria Math", "Segoe UI Symbol", serif; font-size: 0.85em; }
  hr.rule { border: none; border-top: 0.5pt solid #bfbfbf; margin: 0 0 2pt; }

  /* ---- sections ---- */
  section { margin-top: 5pt; }
  .sec-head { display: flex; align-items: center; gap: 7pt; margin-bottom: 2pt; }
  .sec-bar { width: 2.8pt; height: 20pt; background: #2563eb; flex: none; }
  h2 {
    font-size: 12pt; font-weight: bold; text-transform: uppercase;
    letter-spacing: 0.09em; color: #2563eb; line-height: 1; margin: 0;
  }

  /* ---- entries ---- */
  .entry { margin: 0 0 3pt; break-inside: avoid; }
  .entry:last-child { margin-bottom: 0; }
  .row { display: flex; justify-content: space-between; align-items: baseline; gap: 12pt; }
  .date { font-style: italic; color: #595959; white-space: nowrap; }
  .date sup { font-size: 0.65em; }
  .subrole { color: #2563eb; font-style: italic; font-weight: bold; margin-top: 1pt; }
  .school { font-style: italic; }
  .cgpa { color: #2563eb; }

  ul.bullets { list-style: none; margin: 1.5pt 0 0; padding: 0 0 0 10pt; }
  ul.bullets li { position: relative; padding-left: 10pt; margin: 0.5pt 0; }
  ul.bullets li::before {
    content: "▸"; position: absolute; left: 0; top: 0;
    font-family: Consolas, monospace; font-size: 9.5pt; line-height: 1.14;
  }
  ul.bullets.certs { padding-left: 0; }
  ul.bullets.certs li { margin: 1pt 0; }

  .proj-head { margin-bottom: 0.5pt; }
  .tech { font-style: italic; }
  .live { margin-left: 5pt; text-decoration: underline; white-space: nowrap; }

  p.skill { margin: 1.5pt 0; }

  .edu .row { margin-bottom: 0.5pt; }
</style>
</head>
<body>
  <h1>${escape(shared.name)}</h1>
  <div class="title">${escape(v.title)}</div>
  <div class="contact">
    ${escape(c.phone)}<span class="sep">|</span>${escape(c.email)}<span class="sep">|</span><a href="${escape(c.github)}">Github<span class="arr">↗</span></a><span class="sep">|</span><a href="${escape(c.linkedin)}">LinkedIn<span class="arr">↗</span></a><span class="sep">|</span>${escape(c.location)}
  </div>
  <hr class="rule" />

  <section>
    <div class="sec-head"><span class="sec-bar"></span><h2>Summary</h2></div>
    <p style="margin:0">${escape(v.summary)}</p>
  </section>

  <section>
    <div class="sec-head"><span class="sec-bar"></span><h2>Experience</h2></div>
${renderExperience(shared.experience)}
  </section>

  <section>
    <div class="sec-head"><span class="sec-bar"></span><h2>Projects</h2></div>
${renderProjects(shared.projects, v.projectOrder)}
  </section>

  <section>
    <div class="sec-head"><span class="sec-bar"></span><h2>Technical Skills</h2></div>
${renderSkills(v.skills)}
  </section>

  <section>
    <div class="sec-head"><span class="sec-bar"></span><h2>Education</h2></div>
${renderEducation(shared.education)}
  </section>

  <section>
    <div class="sec-head"><span class="sec-bar"></span><h2>Certifications</h2></div>
${renderCerts(v.certs)}
  </section>
</body>
</html>
`;
}

/* ------------------------------------------------------------------ */
/* Build: write HTML to a temp dir, print each to PDF via Edge.      */
/* ------------------------------------------------------------------ */

function findEdge() {
  const candidates = [
    process.env.EDGE_PATH,
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/microsoft-edge",
    "/usr/bin/microsoft-edge-stable",
  ].filter(Boolean);
  const found = candidates.find((p) => existsSync(p));
  if (!found) {
    throw new Error(
      "Microsoft Edge not found. Set EDGE_PATH to the msedge/chrome binary.",
    );
  }
  return found;
}

function printToPdf(edge, htmlPath, pdfPath) {
  const url = pathToFileURL(htmlPath).href;
  const result = spawnSync(
    edge,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-pdf-header-footer",
      `--print-to-pdf=${pdfPath}`,
      url,
    ],
    { stdio: "pipe", timeout: 60000 },
  );
  if (result.status !== 0 || !existsSync(pdfPath)) {
    throw new Error(
      `Edge print failed for ${path.basename(htmlPath)}:\n${result.stderr?.toString()}`,
    );
  }
}

mkdirSync(publicDir, { recursive: true });
const edge = findEdge();
const tmpDir = path.join(tmpdir(), "resume-build");
mkdirSync(tmpDir, { recursive: true });

for (const v of variants) {
  const htmlPath = path.join(tmpDir, v.file.replace(/\.pdf$/, ".html"));
  const pdfPath = path.join(publicDir, v.file);
  writeFileSync(htmlPath, renderHtml(v), "utf8");
  printToPdf(edge, htmlPath, pdfPath);
  rmSync(htmlPath);
  console.log(`built public/${v.file}`);
}

console.log("done —", variants.length, "resumes written to public/");