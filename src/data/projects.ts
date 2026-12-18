interface WorkLink {
  id:string
  title:string
  githubUrl:string
  liveUrl?:string
  cardImage?:{src:string,alt:string}
}
interface CaseStudy extends WorkLink {
  summary:string
  problem:string
  stack:string[]
  points:string[]
  outcome:string
}
// TODO(Aswin) Supply outcome for each of the four projects.
// TODO(Aswin) Supply FinSight and VendorLens demo URLs if deployed.
export const projects: CaseStudy[] = [
  {
    "id": "careerpilot",
    "title": "CareerPilot AI",
    "cardImage": {
      "src": "/assets/careerpilot-live.png",
      "alt": "CareerPilot Live Platform Showcase"
    },
    "githubUrl": "https://github.com/aswinbinu006/CareerPilot",
    "liveUrl": "https://careerpilot-006.vercel.app/",
    "summary": "Multi-agent career guidance for Class XII students: aptitude assessment, college recommendations, four-year academic roadmaps.",
    "problem": "How can students connect aptitude results to a four-year college plan?",
    "stack": [
      "Python",
      "LangGraph",
      "MCP",
      "Groq",
      "Tavily",
      "FastAPI",
      "React",
      "SQLite"
    ],
    "points": [
      "Four specialized agents (Planner, Aptitude, Pathway, Guidance) coordinated via LangGraph with shared blackboard state.",
      "Conditional routing, 0.65 confidence threshold, bounded retries.",
      "Custom MCP server exposing college/exam/scholarship search with Tavily and offline fallback; JWT auth, persistent SQLite session memory."
    ],
    "outcome": ""
  },
  {
    "id": "learnpath-ai",
    "title": "LearnPath AI",
    "cardImage": {
      "src": "/assets/learnpath-live.png",
      "alt": "LearnPath AI Live Platform Showcase"
    },
    "githubUrl": "https://github.com/aswinbinu006/LearnPath-AI-",
    "liveUrl": "https://learnpath-ai-xhdw.onrender.com/",
    "summary": "Adaptive developer learning: roadmaps, competency assessments, progress tracking, AI coding mentor.",
    "problem": "How can a learning path adapt to demonstrated competency?",
    "stack": [
      "TypeScript",
      "React",
      "Node.js",
      "Express",
      "PostgreSQL",
      "Prisma",
      "Groq",
      "Gemini"
    ],
    "points": [
      "Competency checkpoints and action-gated streaks.",
      "Context-aware coding assistance with dual-provider LLM fallback (Groq + Gemini).",
      "REST APIs, JWT, role-based access, PostgreSQL via Prisma."
    ],
    "outcome": ""
  },
  {
    "id": "finsight-ai",
    "title": "FinSight AI",
    "cardImage": {
      "src": "/assets/project-finsight.png",
      "alt": "FinSight AI project preview"
    },
    "githubUrl": "https://github.com/aswinbinu006/FinSight-AI",
    "summary": "Financial health analysis and goal planning.",
    "problem": "How do subscriptions and spending habits affect financial goals?",
    "stack": [
      "Python",
      "FastAPI",
      "XGBoost",
      "Gemini",
      "React",
      "Firebase"
    ],
    "points": [
      "10-question behavioral profiling, ML health scoring, subscription analysis, goal-success estimation.",
      "XGBoost predictions combined with Gemini-generated insights via FastAPI.",
      "Firebase sync with offline fallback."
    ],
    "outcome": ""
  },
  {
    "id": "vendorlens",
    "title": "VendorLens",
    "githubUrl": "https://github.com/aswinbinu006/VendorLens",
    "summary": "Pharmaceutical supplier risk monitoring.",
    "problem": "How can teams assess supplier risk without overreacting to unverified news?",
    "stack": [
      "Fuzzy Logic",
      "openFDA API",
      "Docker"
    ],
    "points": [
      "Scheduled ingestion of regulatory recalls and public news with supplier matching.",
      "Explainable fuzzy-logic risk score 0–100 across low/medium/high/critical.",
      "Human-in-the-loop verification, alerts, audit trails, and a safeguard so unverified news alone cannot escalate risk beyond medium."
    ],
    "outcome": ""
  }
];
export const moreProjects: WorkLink[] = [
  {
    "id": "smartscholars",
    "title": "SmartScholars",
    "cardImage": {
      "src": "/assets/project-smartscholars.png",
      "alt": "SmartScholars project preview"
    },
    "githubUrl": "https://github.com/aswinbinu006/SmartScholars",
    "liveUrl": "https://smart-scholars.vercel.app"
  },
  {
    "id": "civicsetu",
    "title": "CivicSetu",
    "cardImage": {
      "src": "/assets/project-civicsetu.png",
      "alt": "CivicSetu project preview"
    },
    "githubUrl": "https://github.com/aswinbinu006/CivicSetu"
  },
  {
    "id": "prashikshan",
    "title": "Prashikshan",
    "cardImage": {
      "src": "/assets/project-prashikshan.png",
      "alt": "Prashikshan project preview"
    },
    "githubUrl": "https://github.com/aswinbinu006/Prashikshan"
  }
];
