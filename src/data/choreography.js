import PROJECTS from "./projects.json";

export const PROJECT_META = {
  waseet: { category: "AI Fintech · PayPal Escrow" },
  mizan: { category: "Arabic Legal RAG · Local-First" },
  codebuster: { category: "Autonomous Code Review" },
  taskopia: { category: "Procedural 3D City · Three.js" },
  sakina: { category: "Arabic-First Wellbeing · Expo" },
  nexushr: { category: "Multi-Tenant HR & Payroll" },
  souq: { category: "Odoo 18 · MENA COD Ledger" },
  demitasse: { category: "Odoo 18 · Roastery & OWL ERP" },
  medjust: { category: "Flutter · Medical Study Suite" },
  travler: { category: "Privacy-First OSM/OSRM Planner" },
  "spatial-3d-file-explorer": { category: "VS Code Extension · R3F Graph" },
  "student-learning-workspace": { category: "Knowledge Graph & FSRS Cards" },
  "prime-cinema": { category: "Seat-Map Booking + Admin API" },
  "ulmo-ecommerce": { category: "6-Platform Flutter Commerce" },
  "meal-recommendation-ai": { category: "Flutter + Gemini Dietary Engine" },
  circuitbay: { category: "Full-Stack PC Hardware E-Commerce" },
};

export const ASK_SUGGESTIONS = [
  {
    id: "ai",
    prompt: "What's his best AI & RAG work?",
    filterLabel: "AI & RAG SYSTEMS",
    matchSlugs: ["waseet", "mizan", "codebuster", "meal-recommendation-ai"],
    answer:
      "Osama's standout AI systems are Waseet (AI-mediated PayPal escrow enforcing 'Decide, Don't Disburse' via deterministic Python policies and SHA-256 criteria locks), Mizan (local-first Arabic legal RAG combining BAAI/bge-m3 + BM25 RRF + INT8 cross-encoder reranking to hit 80% rank-1 accuracy), and CodeBuster (async code reviewer powered by Flask, Celery, and Redis).",
  },
  {
    id: "erp",
    prompt: "Show me the Odoo & enterprise platforms",
    filterLabel: "ODOO ERP & ENTERPRISE",
    matchSlugs: ["souq", "demitasse", "nexushr"],
    answer:
      "Backed by his Odoo Development Internship at Leading Point Software, Osama built Souq Connect (Odoo 18 MENA cash-on-delivery double-entry clearing ledger with ZATCA QR e-invoicing), Démitasse (Odoo 18 + OWL specialty coffee roastery-to-shop ERP), and NexusHR (multi-tenant 4-role RBAC HR & payroll suite).",
  },
  {
    id: "3d",
    prompt: "Show me 3D, Three.js & developer tools",
    filterLabel: "3D & DEVELOPER TOOLS",
    matchSlugs: [
      "taskopia",
      "spatial-3d-file-explorer",
      "codebuster",
      "student-learning-workspace",
    ],
    answer:
      "Taskopia pairs React 19 with a custom procedural Three.js city engine (first-person walk, driveable car telemetry, Notion OAuth sync). Spatial 3D File Explorer turns VS Code workspaces into an interactive React Three Fiber force-directed graph over a debounced IPC boundary.",
  },
  {
    id: "mobile",
    prompt: "Which apps run on mobile & Arabic RTL?",
    filterLabel: "MOBILE & ARABIC RTL",
    matchSlugs: [
      "sakina",
      "medjust",
      "ulmo-ecommerce",
      "meal-recommendation-ai",
      "waseet",
      "mizan",
    ],
    answer:
      "Sakina is built Arabic/RTL-first in React Native & Expo for mental wellbeing in Jordan. MedJust, Ulmo E-Commerce, and Meal Recommendation AI ship on Flutter with Clean Architecture and BLoC/Cubit across up to 6 target platforms.",
  },
];

export function queryPortfolioCorpus(rawQuery) {
  const q = rawQuery.trim();
  if (!q) return null;

  const preset = ASK_SUGGESTIONS.find(
    (s) => s.prompt.toLowerCase() === q.toLowerCase()
  );
  if (preset) return preset;

  const terms = q
    .toLowerCase()
    .split(/[^a-z0-9+]+/)
    .filter((t) => t.length >= 2);

  const scored = PROJECTS.map((p) => {
    const hay = `${p.name} ${p.slug} ${p.tagline} ${p.overview} ${p.architecture} ${(
      p.stack || []
    ).join(" ")}`.toLowerCase();
    let score = 0;
    for (const term of terms) {
      if (p.name.toLowerCase().includes(term) || p.slug.includes(term)) score += 5;
      if ((p.stack || []).some((s) => s.toLowerCase().includes(term))) score += 4;
      if (hay.includes(term)) score += 2;
    }
    return { project: p, score };
  })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0) {
    return {
      prompt: q,
      filterLabel: null,
      matchSlugs: [],
      answer: `No exact keyword hit for "${q}" across the 15 indexed repositories — try asking about RAG, PayPal escrow, Odoo 18, Three.js, Flutter, Arabic RTL, or Next.js.`,
    };
  }

  const top = scored.slice(0, 5).map((s) => s.project);
  const summaryNames = top.map((p) => p.name).join(", ");
  return {
    prompt: q,
    filterLabel: q.toUpperCase().slice(0, 28),
    matchSlugs: top.map((p) => p.slug),
    answer: `Matched ${top.length} system${
      top.length > 1 ? "s" : ""
    } (${summaryNames}). Highlighted in the projects grid — click any card to read its full case study.`,
  };
}
