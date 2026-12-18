import type {
  BudgetPlan, Category, ChecklistItem, Data, Milestone, QuizQuestion, ScheduleDay, TopicSeed, WeekBlock,
} from "./types";

export const APP_NAME = "Pataal";
export const APP_TAGLINE = "2027, from aakash to pataal";

export const SCHEDULE: ScheduleDay[] = [
  { weekday: 0, dayType: "normal", strength: false, activity: "Walk or rest" },
  { weekday: 1, dayType: "normal", strength: true, activity: "Strength workout + walk" },
  { weekday: 2, dayType: "fast", strength: false, activity: "Easy walk" },
  { weekday: 3, dayType: "normal", strength: true, activity: "Strength workout + walk" },
  { weekday: 4, dayType: "normal", strength: false, activity: "Walk" },
  { weekday: 5, dayType: "fast", strength: false, activity: "Easy walk" },
  { weekday: 6, dayType: "normal", strength: true, activity: "Strength workout + walk" },
];

export const RULES = [
  { id: "no_sugary_drinks", text: "No sugary drinks" },
  { id: "tea_limit", text: "Low-sugar tea, max 1-2 cups" },
  { id: "water", text: "2.5-3 L water" },
  { id: "low_salt", text: "Low salt, little packaged food" },
  { id: "protein_every_meal", text: "Protein at every meal" },
  { id: "sleep", text: "7-8 hours sleep" },
  { id: "walk_after_meals", text: "Short walk after meals" },
  { id: "early_dinner", text: "Dinner 2-3 hours before bed" },
];

export const FAST_RULES = [
  "Black coffee only in the morning or early afternoon, max ~2 cups",
  "Plenty of water",
  "No strength training on fast days",
  "Break the fast gently: khichdi, dal or curd, not fried food",
  "Never extend a fast or add fast days",
  "Eat if dizzy or shaky",
];

export const WARNING_SIGNS = [
  "Pressing the shin for 5 seconds leaves a dent",
  "New, worsening or one-sided swelling",
  "Breathlessness",
  "Foamy urine",
];

export const BREAKFASTS = [
  { id: "idli_sambar", label: "Idli + sambar" },
  { id: "poha", label: "Poha" },
  { id: "vada_idli", label: "Medu vada + idli" },
  { id: "other", label: "Other" },
];

export const FOOD = {
  plate: [
    { share: 50, label: "Sabzi or salad" },
    { share: 25, label: "Protein" },
    { share: 25, label: "Roti or rice" },
  ],
  protein: ["Soya chunks", "Dal and legumes", "Home-sprouted moong or chana", "Peanuts or roasted chana", "Homemade curd", "Paneer, occasionally"],
  meals: [
    { meal: "Breakfast at work", plan: "Idli with lots of sambar, or poha. Swap medu vada for extra idli (vada about once a week). Less coconut chutney." },
    { meal: "Lunch at work", plan: "Thali or dal-rice: more dal and sabzi, less rice, add curd or chaas. Skip counter snacks." },
    { meal: "Dinner at home", plan: "2-3 rotis + sabzi + one of dal, curd, soya, sprouts or paneer." },
    { meal: "Lazy trick", plan: "Cook extra dinner and carry it for lunch 2-3 days a week." },
  ],
  snacks: ["Sprouts chaat", "Masala chana", "Homemade bhel", "Masala peanuts", "Fruit chaat", "Masala chaas", "Chana chaat", "Boiled corn"],
};

export const WORKOUT = [
  { name: "Goblet squat", reps: "10-15", guide: "https://sweat.com/exercises/dumbbell-goblet-squat", easier: "Bodyweight squat to a chair" },
  { name: "Push-ups", reps: "10-15", guide: "https://nuffieldhealth.com/article/master-the-push-up-with-our-push-up-challenge", easier: "Incline or knee push-ups", easierUrl: "https://sweat.com/exercises/incline-push-up" },
  { name: "One-arm dumbbell row", reps: "10-15 each", guide: "https://patient.info/video/bent-over-row-single-arm", easier: "Support one hand on a chair" },
  { name: "Romanian deadlift", reps: "10-15", guide: "https://rowingstronger.substack.com/p/video-demo-reshoots-goblet-squat", easier: "Shorter range, stop at the knees" },
  { name: "Shoulder press", reps: "10-15", guide: "https://sweat.com/exercises/standing-dumbbell-shoulder-press", easier: "Seated version", easierUrl: "https://sweat.com/exercises/shoulder-press" },
  { name: "Band pull-apart", reps: "10-15", guide: "https://www.roguefitness.com/theindex/movement/how-to-do-band-pull-aparts", easier: "Hold the band wider" },
  { name: "Plank", reps: "20-40 sec", guide: "https://www.bannerhealth.com/healthcareblog/advise-me/how-to-do-a-plank-right-and-get-the-most-benefits", easier: "Knee plank" },
];

export const PROGRESSION = [
  { month: 1, text: "2 rounds", rounds: 2 },
  { month: 2, text: "3 rounds, slower reps, walks up to 40 min", rounds: 3 },
  { month: 3, text: "More reps or pauses, maybe heavier dumbbells", rounds: 3 },
];

export const RECIPES = [
  { title: "Soya chunks curry (Hebbars Kitchen)", url: "https://hebbarskitchen.com/soya-chunks-curry-recipe-soya-bean-curry/", good: "Dinner + next-day lunch box" },
  { title: "Meal maker curry (Veg Recipes of India)", url: "https://www.vegrecipesofindia.com/soya-chunks-curry/", good: "Dinner" },
  { title: "Soya chunks curry, pantry staples (Swasthi's)", url: "https://indianhealthyrecipes.com/recipes/soya-chunksgranules/", good: "Quick dinner" },
  { title: "Moong sprouts chaat", url: "https://www.vegrecipesofindia.com/moong-sprouts-chaat-recipe", good: "Tasty snack" },
  { title: "Sprouts salad", url: "https://www.vegrecipesofindia.com/moong-sprouts-salad-recipe", good: "Side with dinner" },
  { title: "Sprouted moong chaat (Archana's Kitchen)", url: "https://archanaskitchen.com/sprouted-moong-chaat-recipe", good: "Office snack box" },
  { title: "Tarla Dalal: high-protein veg recipes", url: "https://tarladalal.com/recipes-for-protein-rich-foods-indian-veg-protein-rich-recipes-695", good: "More ideas" },
  { title: "ICMR-NIN Dietary Guidelines for Indians 2024", url: "https://www.nin.res.in/dietaryguidelines/pdfjs/locale/DGI24thJune2024fin.pdf", good: "Reference" },
];

export const CATEGORIES: Category[] = [
  { id: "rent", label: "Rent", kind: "fixed" },
  { id: "sent_home", label: "Sent home", kind: "fixed" },
  { id: "electricity", label: "Electricity", kind: "fixed" },
  { id: "emi", label: "Loan EMI", kind: "fixed" },
  { id: "sip", label: "Mutual fund SIP", kind: "saving" },
  { id: "food", label: "Groceries and food", kind: "variable" },
  { id: "transport", label: "Transport", kind: "variable" },
  { id: "phone", label: "Phone and internet", kind: "variable" },
  { id: "health", label: "Health", kind: "variable" },
  { id: "personal", label: "Personal and treats", kind: "variable" },
  { id: "emergency", label: "Emergency fund", kind: "saving" },
];

export const PLANS: BudgetPlan[] = [
  { id: "now", label: "Now", income: 31000, lines: { rent: 7000, sent_home: 5000, electricity: 1000, emi: 3500, sip: 2500, food: 5500, transport: 1500, phone: 500, health: 500, personal: 1500, emergency: 2500 } },
  { id: "feb2027", label: "From Feb 2027", income: 49000, lines: { rent: 7000, sent_home: 6000, electricity: 1000, emi: 3500, sip: 7500, food: 5500, transport: 1500, phone: 500, health: 1500, personal: 4500, emergency: 10500 } },
];

export const MONEY_DECISIONS = [
  "Not prepaying the loan for now; reconsider after a bigger salary.",
  "Keep the emergency fund in a separate savings account.",
  "Avoid lifestyle inflation after the raise.",
];

export const MILESTONES: Milestone[] = [
  { id: "learn", when: "Dec 2026 - Apr 2027", startDate: "2026-12-21", endDate: "2027-04-11", short: "Learn", title: "16-week learning plan: a present project and a new skill every week" },
  { id: "raise", when: "Feb 2027", startDate: "2027-02-01", endDate: "2027-02-28", short: "Raise", title: "Salary ~Rs 49-50k, new budget, update resume and LinkedIn" },
  { id: "apply", when: "Mar - Apr 2027", startDate: "2027-03-01", endDate: "2027-04-30", short: "Apply", title: "Finish the learning plan, mock interviews, start applying" },
  { id: "interview", when: "Apr - Jun 2027", startDate: "2027-04-01", endDate: "2027-06-30", short: "Interview", title: "Interview seriously; ask offers to cover the bond as a joining bonus" },
  { id: "resign", when: "Jun - Jul 2027", startDate: "2027-06-01", endDate: "2027-07-31", short: "Resign", title: "Accept an offer and resign right away; serve 30 days' notice" },
  { id: "exit", when: "Jul - Aug 2027", startDate: "2027-07-01", endDate: "2027-08-31", short: "Exit", title: "Notice ends; last month's salary goes to the bond; emergency fund covers that month" },
  { id: "join", when: "Aug 2027+", startDate: "2027-08-01", endDate: "2027-08-31", short: "Join", title: "Join the new company with 2 years of experience" },
];

export const CAREER_FACTS = [
  "AI Software Engineer at Tata Consulting Engineers, Mumbai (joined Aug 2025).",
  "B.E. Information Technology, University of Mumbai (May 2025).",
  "Bond Rs 50,000 if leaving before Aug 2028; the plan is for the last month's salary to cover it.",
  "Notice period 30 days. Switch only after the Feb 2027 raise so the next offer uses a higher base.",
];

const cl = (group: ChecklistItem["group"], texts: string[]): ChecklistItem[] =>
  texts.map((text, i) => ({ id: `${group}-${i + 1}`, group, text, done: false }));

export const CHECKLIST: ChecklistItem[] = [
  ...cl("first_steps", [
    "Blood tests: thyroid (TSH), blood sugar, kidney function, CBC",
    "Record starting weight",
    "Record waist at belly-button level",
    "Take one starting photo",
    "Remove packaged snacks and cold drinks from home",
  ]),
  ...cl("money", [
    "Confirm whether Rs 49,000 is in-hand after PF",
    "Check loan type and interest rate",
    "Check whether I have health insurance through work",
    "Open a separate savings account for the emergency fund",
    "Feb 2027: set up the new budget and raise the SIP to Rs 7,500",
    "Exit month: pay rent, EMI, SIP and money sent home from the emergency fund",
  ]),
  ...cl("hr", [
    "Can the bond be recovered from my final settlement (last month's salary), and is that all I owe?",
    "Exact bond amount at exit: does it reduce pro-rata after 2 years?",
    "When the final settlement is paid after the 30-day notice ends",
    "Whether the Feb 2027 raise adds conditions (a new bond or a clawback)",
    "Get all answers in writing (an email from HR)",
  ]),
  ...cl("resume", [
    "Change \"2025 - Present\" to \"Aug 2025 - Present\"",
    "Add numbers to bullets",
    "Trim skills to what I can discuss for 2+ minutes",
    "Get it to one page",
    "Add \"Notice period: 30 days\" to profiles",
    "Cut the SAP SuccessFactors bullet to one line or drop it: it is not part of the study plan, so only claim what I can explain",
  ]),
];

/**
 * Each block pairs a present project (already on the resume) with a new skill built ON that project,
 * so both are studied in the same week and every new skill ends as a bullet I can defend.
 */
const block = (id: string, label: string, start: string, end: string, focus: string, present: string[], skills: string[], build?: string): WeekBlock =>
  ({ id, label, start, end, focus, present, skills, build, topicIds: [...present, ...skills] });

export const WEEK_BLOCKS: WeekBlock[] = [
  block("w01", "Weeks 1-3", "2026-12-21", "2027-01-10", "Talent Board + evaluating RAG", ["talent-board"], ["evals"], "A labelled test set for Talent Board; measure the current reranking weights on NDCG@k and recall@k"),
  block("w04", "Weeks 4-5", "2027-01-11", "2027-01-24", "Logs RAG + better retrieval", ["logs-rag"], ["retrieval"], "Add hybrid search and a cross-encoder reranker; compare against plain vector search on a test set"),
  block("w06", "Weeks 6-7", "2027-01-25", "2027-02-07", "Video search and crane detection + custom YOLO training", ["video-search", "crane"], ["yolo-training"], "Train YOLO on my own safety classes and compare with the stock model"),
  block("w08", "Weeks 8-9", "2027-02-08", "2027-02-21", "Cosmos VLM + transformers and LoRA fine-tuning", ["cosmos-vlm"], ["transformers", "fine-tuning"], "A small LoRA fine-tune for resume extraction"),
  block("w10", "Weeks 10-11", "2027-02-22", "2027-03-07", "Finance agent + MCP in depth", ["finance-agent"], ["mcp"], "An MCP server for the finance agent's tools"),
  block("w12", "Weeks 12-13", "2027-03-08", "2027-03-21", "Lumen + production and LLMOps", ["lumen"], ["llmops"], "Deploy Lumen on Cloud Run with tracing and cost/latency numbers"),
  block("w14", "Weeks 14-15", "2027-03-22", "2027-04-04", "Every project + AI system design", [], ["system-design"], "A 10x redesign doc for each project; start mock interviews"),
  block("w16", "Week 16", "2027-04-05", "2027-04-11", "Resume, mock interviews, start applying", [], []),
];

/** Studied a little every week, alongside the blocks. */
export const THROUGHOUT = ["dsa", "fundamentals"];


export const EXPLAIN_QUESTIONS: { key: "problem" | "architecture" | "choices" | "wentWrong" | "howIKnow"; q: string }[] = [
  { key: "problem", q: "What problem did it solve?" },
  { key: "architecture", q: "What is the end-to-end architecture?" },
  { key: "choices", q: "Why each choice, and what were the alternatives?" },
  { key: "wentWrong", q: "What went wrong?" },
  { key: "howIKnow", q: "How do I know it works?" },
];

type R = [string, string];
const topic = (id: string, part: TopicSeed["part"], title: string, summary: string, concepts: string[], resources: R[], buildTask?: string): TopicSeed => ({
  id, part, title, summary, buildTask,
  concepts: concepts.map((text, i) => ({ id: `c${i + 1}`, text })),
  resources: resources.map(([t, url], i) => ({ id: `r${i + 1}`, title: t, url })),
});

export const TOPICS: TopicSeed[] = [
  topic("talent-board", "A", "Talent Board", "Highest priority. AI resume screening over ~1,800 resumes; FastAPI + React/TypeScript; adopted by HR.", [
    "PyMuPDF vs Surya OCR vs Docling, and when each is needed",
    "Structured extraction with gpt-oss:20b via Ollama, JSON-schema output",
    "What makes extraction deterministic (temperature, constrained decoding)",
    "Qwen3-Embedding-8B, and why 1024 dimensions",
    "Normalized embeddings and cosine similarity",
    "PostgreSQL + pgvector; halfvec trade-offs",
    "HNSW vs IVFFlat; HNSW parameters (m, ef_construction, ef_search)",
    "Chunking resumes",
    "Weighted reranking (JD evidence, mandatory/preferred keywords, experience, location): how weights were chosen and validated",
    "Why a local LLM (data privacy)",
  ], [
    ["PyMuPDF docs", "https://pymupdf.readthedocs.io/en/latest/"],
    ["Surya OCR", "https://github.com/VikParuchuri/surya"],
    ["Docling", "https://github.com/docling-project/docling"],
    ["Evaluating document parsers for air-gapped RAG", "https://dev.to/ashokan/from-pdfs-to-markdown-evaluating-document-parsers-for-air-gapped-rag-systems-58eh"],
    ["Ollama structured outputs docs", "https://docs.ollama.com/capabilities/structured-outputs"],
    ["Ollama structured outputs blog", "https://ollama.com/blog/structured-outputs"],
    ["Ollama + Pydantic in practice", "https://dev.to/jangwook_kim_e31e7291ad98/ollama-structured-outputs-in-practice-getting-type-safe-json-from-local-llms-with-pydantic-m38"],
    ["gpt-oss on Ollama", "https://ollama.com/library/gpt-oss"],
    ["Defeating nondeterminism in LLM inference", "https://thinkingmachines.ai/blog/defeating-nondeterminism-in-llm-inference/"],
    ["Qwen3-Embedding-8B model card", "https://huggingface.co/Qwen/Qwen3-Embedding-8B"],
    ["Qwen3 Embedding blog", "https://qwenlm.github.io/blog/qwen3-embedding"],
    ["Embeddings: what they are and why they matter", "https://simonwillison.net/2023/Oct/23/embeddings/"],
    ["Google ML Crash Course: Embeddings", "https://developers.google.com/machine-learning/crash-course/embeddings"],
    ["pgvector README", "https://github.com/pgvector/pgvector"],
    ["Neon: optimize pgvector search", "https://neon.com/docs/ai/ai-vector-search-optimization"],
    ["Pinecone: HNSW explained", "https://www.pinecone.io/learn/series/faiss/hnsw/"],
    ["Pinecone: vector indexes compared", "https://www.pinecone.io/learn/vector-indexes"],
    ["Weaviate: chunking strategies", "https://weaviate.io/blog/chunking-strategies-for-rag"],
    ["Azure: RAG chunking phase", "https://learn.microsoft.com/en-us/azure/architecture/ai-ml/guide/rag/rag-chunking-phase"],
    ["Pinecone: rerankers", "https://www.pinecone.io/learn/series/rag/rerankers/"],
    ["Evidently: ranking metrics", "https://www.evidentlyai.com/ranking-metrics"],
    ["OWASP Top 10 for LLM apps", "https://genai.owasp.org/llm-top-10/"],
  ]),
  topic("logs-rag", "A", "RAG over safety-camera logs", "Semantic search over camera logs with sub-second answers.", [
    "Sentence Transformers and the MiniLM model",
    "ChromaDB collections and top-k retrieval",
    "Semantic search vs metadata filters (and combining them)",
    "How sub-second latency was measured (p50/p95, not one run)",
  ], [
    ["Sentence Transformers", "https://sbert.net"],
    ["all-MiniLM-L6-v2", "https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2"],
    ["ChromaDB docs", "https://docs.trychroma.com"],
    ["Python perf_counter", "https://docs.python.org/3/library/time.html#time.perf_counter"],
  ]),
  topic("video-search", "A", "Video search pipeline", "Natural-language search over CCTV footage.", [
    "FFmpeg: cutting CCTV into 4-minute chunks",
    "YOLO violation detection",
    "Local Ollama LLM parsing natural-language queries",
    "FastAPI serving 10-second clips",
  ], [
    ["FFmpeg segment muxer", "https://ffmpeg.org/ffmpeg-formats.html#segment"],
    ["Ultralytics docs", "https://docs.ultralytics.com"],
    ["Predict mode", "https://docs.ultralytics.com/modes/predict/"],
    ["FastAPI custom responses", "https://fastapi.tiangolo.com/advanced/custom-response/"],
  ]),
  topic("crane", "A", "Crane-load detection", "Fall-zone safety around crane loads.", [
    "Monocular depth: MiDaS vs Depth Anything V2",
    "Relative vs metric depth",
    "SAM segmentation for fall zones",
    "YOLO real-time GPU tracking",
  ], [
    ["MiDaS", "https://github.com/isl-org/MiDaS"],
    ["Depth Anything V2", "https://github.com/DepthAnything/Depth-Anything-V2"],
    ["Segment Anything", "https://github.com/facebookresearch/segment-anything"],
    ["SAM 2", "https://github.com/facebookresearch/sam2"],
    ["Ultralytics track mode", "https://docs.ultralytics.com/modes/track/"],
  ]),
  topic("cosmos-vlm", "A", "Cosmos Vision Language Model", "Open-ended scene reasoning next to fixed-class detection.", [
    "What a VLM is (vision encoder + projector + LLM)",
    "VLM vs YOLO: open-ended reasoning vs fast fixed-class detection",
  ], [
    ["HF: VLMs explained", "https://huggingface.co/blog/vlms"],
    ["NVIDIA Cosmos Reason", "https://github.com/nvidia-cosmos/cosmos-reason1"],
    ["NVIDIA blog: post-training Cosmos Reason", "https://developer.nvidia.com/blog/maximize-robotics-performance-by-post-training-nvidia-cosmos-reason"],
  ]),
  topic("lumen", "A", "Lumen", "Personal project. React + Vite + Node/Express + SQLite + Gemini 2.0.", [
    "YouTube, article and text ingestion",
    "Chunking and embeddings",
    "RAG grounding to reduce hallucinations",
    "Flashcard and quiz generation",
  ], [
    ["Gemini API", "https://ai.google.dev/gemini-api/docs"],
    ["Gemini embeddings", "https://ai.google.dev/gemini-api/docs/embeddings"],
    ["youtube-transcript-api", "https://github.com/jdepoix/youtube-transcript-api"],
    ["Anthropic: Contextual Retrieval", "https://www.anthropic.com/news/contextual-retrieval"],
  ]),
  topic("finance-agent", "A", "Finance Assistant Agent", "Personal project. Node + Express + MongoDB + LangGraph.", [
    "StateGraph, model and tools nodes, conditional edges",
    "Checkpointer and per-user threads via JWT (thread_id)",
    "Confirmation before destructive actions (interrupts)",
  ], [
    ["LangChain Academy: Intro to LangGraph", "https://academy.langchain.com/courses/intro-to-langgraph"],
    ["LangGraph Essentials", "https://academy.langchain.com/courses/langgraph-essentials-python"],
    ["LangGraph JS persistence", "https://docs.langchain.com/oss/javascript/langgraph/persistence"],
    ["Checkpointers", "https://docs.langchain.com/oss/javascript/langgraph/checkpointers"],
    ["Interrupts", "https://docs.langchain.com/oss/javascript/langgraph/interrupts"],
  ]),
  topic("fundamentals", "fundamentals", "Fundamentals", "The base every interview assumes.", [
    "Python", "SQL", "REST APIs", "Docker", "Git", "Embeddings and vector search in general",
  ], [
    ["Python tutorial", "https://docs.python.org/3/tutorial/"],
    ["SQLBolt", "https://sqlbolt.com"],
    ["MDN HTTP overview", "https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview"],
    ["FastAPI tutorial", "https://fastapi.tiangolo.com/tutorial/"],
    ["Docker get started", "https://docs.docker.com/get-started/"],
    ["Pro Git", "https://git-scm.com/book/en/v2"],
    ["Learn Git Branching", "https://learngitbranching.js.org"],
    ["SBERT semantic search", "https://sbert.net/examples/applications/semantic-search/README.html"],
  ]),
  topic("evals", "B", "Evaluating RAG and LLMs", "Numbers that prove a system works.", [
    "recall@k, MRR, NDCG for retrieval",
    "Faithfulness and answer relevance for generation",
    "LLM-as-judge: how to build and check a judge",
  ], [
    ["Ragas", "https://docs.ragas.io"],
    ["Ragas paper", "https://arxiv.org/abs/2309.15217"],
    ["Evidently ranking metrics", "https://www.evidentlyai.com/ranking-metrics"],
    ["Your AI product needs evals", "https://hamel.dev/blog/posts/evals/"],
    ["Evaluating LLM-evaluators", "https://eugeneyan.com/writing/llm-evaluators/"],
  ], "A labelled test set for Talent Board"),
  topic("retrieval", "B", "Better retrieval", "Hybrid search and rerankers.", [
    "Hybrid search: keyword (tsvector/BM25) + vector, merged with reciprocal rank fusion",
    "Cross-encoder rerankers vs bi-encoders",
  ], [
    ["Supabase hybrid search", "https://supabase.com/docs/guides/ai/hybrid-search"],
    ["Neon BM25 + vector RRF", "https://neon.com/guides/hybrid-search-postgres-bm25-vector-rrf"],
    ["SBERT retrieve & re-rank", "https://sbert.net/examples/applications/retrieve_rerank/README.html"],
    ["Pinecone rerankers", "https://www.pinecone.io/learn/series/rag/rerankers/"],
  ], "Hybrid search and a reranker on the logs RAG, compared on a test set"),
  topic("fine-tuning", "B", "LoRA fine-tuning", "Adapting a language model to my own data.", [
    "LoRA and QLoRA: what is trained, what is frozen, and why it fits on one GPU",
    "Preparing a small instruction dataset from my own extraction outputs",
  ], [
    ["Unsloth fine-tuning guide", "https://unsloth.ai/docs/get-started/fine-tuning-llms-guide"],
    ["HF PEFT", "https://huggingface.co/docs/peft"],
    ["QLoRA paper", "https://arxiv.org/abs/2305.14314"],
  ], "A small LoRA fine-tune for resume extraction"),
  topic("yolo-training", "B", "Custom YOLO training", "Teaching the detector my own safety classes.", [
    "Custom YOLO training: dataset format, train/val split, labelling",
    "Reading the results: precision, recall, mAP50 and mAP50-95",
  ], [
    ["Ultralytics train", "https://docs.ultralytics.com/modes/train/"],
    ["Ultralytics: YOLO performance metrics", "https://docs.ultralytics.com/guides/yolo-performance-metrics/"],
  ], "YOLO trained on my own safety classes"),
  topic("mcp", "B", "MCP in depth", "Model Context Protocol, end to end.", [
    "Tools, resources and prompts", "Transports",
  ], [
    ["MCP docs", "https://modelcontextprotocol.io"],
    ["TypeScript SDK", "https://github.com/modelcontextprotocol/typescript-sdk"],
    ["Anthropic Academy: Intro to MCP", "https://anthropic.skilljar.com/introduction-to-model-context-protocol"],
    ["HF MCP course", "https://huggingface.co/learn/mcp-course/unit0/introduction"],
  ], "An MCP server for the finance agent's tools"),
  topic("llmops", "B", "Production and LLMOps", "Running AI systems for real.", [
    "Logging, tracing, monitoring", "Caching, cost and latency",
  ], [
    ["Langfuse", "https://langfuse.com/docs"],
    ["OpenTelemetry GenAI", "https://opentelemetry.io/docs/specs/semconv/gen-ai/"],
    ["Cloud Run docs", "https://cloud.google.com/run/docs"],
    ["Made With ML", "https://madewithml.com"],
  ], "Deploy Lumen on Cloud Run with tracing"),
  topic("system-design", "B", "AI system design", "Thinking at 10x scale.", [
    "Redesign reasoning: bottlenecks, queues, caching and scaling for each project",
  ], [
    ["System Design Primer", "https://github.com/donnemartin/system-design-primer"],
    ["Building a generative AI platform", "https://huyenchip.com/2024/07/25/genai-platform.html"],
    ["Patterns for LLM systems", "https://eugeneyan.com/writing/llm-patterns/"],
  ], "Redesign each project at 10x scale (written design doc)"),
  topic("transformers", "B", "Transformers and attention", "How the models inside every project work; paired with the Cosmos VLM.", [
    "Self-attention, multi-head attention, positional encoding",
    "Decoder-only vs encoder models (links to embeddings and cross-encoders)",
  ], [
    ["Illustrated Transformer", "https://jalammar.github.io/illustrated-transformer/"],
    ["3Blue1Brown neural networks", "https://www.3blue1brown.com/topics/neural-networks"],
    ["Let's build GPT", "https://www.youtube.com/watch?v=kCc8FmEb1nY"],
    ["Zero to Hero", "https://karpathy.ai/zero-to-hero.html"],
  ]),
  topic("dsa", "B", "DSA", "30 minutes, a few times a week, throughout.", [
    "Arrays, hashing, two pointers, sliding window",
    "Stacks, binary search, linked lists, trees",
    "Graphs, heaps, basic DP",
  ], [
    ["NeetCode roadmap", "https://neetcode.io/roadmap"],
    ["Striver A2Z sheet", "https://takeuforward.org/strivers-a2z-dsa-course/strivers-a2z-dsa-course-sheet-2"],
  ]),
];

/** First option is always the correct one; options are shuffled when shown. */
const q = (n: number, prompt: string, options: string[], explanation: string): QuizQuestion => ({ id: `tb-${n}`, topicId: "talent-board", prompt, options, explanation });
export const QUIZ: QuizQuestion[] = [
  q(1, "A scanned resume: PyMuPDF returns almost no text. Why?", ["It has no text layer, only an image, so it needs OCR (Surya)", "It can't read non-UTF-8 fonts", "It skips pages with tables", "The file is too large"], "PyMuPDF reads the text layer; scans are images."),
  q(2, "What does constrained decoding (JSON schema in Ollama) guarantee?", ["Valid JSON matching the schema's structure", "Every value is correct", "Byte-identical output on any hardware", "No invented skills"], "It controls the shape, not the facts."),
  q(3, "What does temperature 0 do?", ["Greedy sampling, less run-to-run variation", "Forces the schema", "Makes the GPU faster", "Shortens the output"], "Temperature 0 picks the most likely token each step; it reduces variation but does not promise identical output."),
  q(4, "Why can you use only 1024 of Qwen3-Embedding-8B's 4096 dimensions?", ["Matryoshka (MRL) training: the first N dimensions still work", "pgvector applies PCA", "The last dimensions are zero", "Ollama quantizes them"], "MRL packs the most information into the leading dimensions."),
  q(5, "After truncating to 1024 dimensions, what comes next?", ["Re-normalize to unit length", "Nothing", "Multiply by 4", "Retrain the model"], "A truncated vector is no longer unit length, so cosine/inner-product maths needs it re-normalized."),
  q(6, "Why not index 4096-dim vectors in pgvector HNSW directly?", ["Index limits: vector 2,000 dims, halfvec 4,000", "pgvector has no HNSW support", "No cosine distance on large vectors", "Columns are capped at 1024"], "pgvector's index dimension limits rule it out."),
  q(7, "halfvec vs vector: what is the trade-off?", ["Half the storage (2 bytes/dim), small precision loss", "It doubles recall", "It can't use HNSW", "It supports only L2"], "halfvec stores 16-bit floats."),
  q(8, "HNSW vs IVFFlat?", ["HNSW: better speed-recall, builds on an empty table; IVFFlat: faster build, less memory, needs data first", "IVFFlat always has better recall", "They are the same algorithm", "Both are exact"], "Both are approximate; they trade build cost, memory and recall differently."),
  q(9, "What does raising hnsw.ef_search at query time do?", ["Higher recall, slower queries", "Rebuilds the index", "Uses less memory", "Nothing"], "It widens the candidate list searched per query."),
  q(10, "How do you know your reranking weights are good?", ["A labelled set of JDs with HR-judged candidates; compare weight settings on NDCG@k / recall@k", "HR said it felt better", "An LLM chose them", "They are equal weights"], "Only a labelled test set and a ranking metric can show one weighting beats another."),
];

export function seedData(): Data {
  return {
    settings: {
      startDate: "2026-12-21", heightCm: 165, startWeightKg: 78, targetLossPerMonthKg: 2,
      firstGoalKg: [70, 72], longTermKg: [62, 68], waistTargetCm: 90,
      salarySwitchDate: "2027-02-01", targetJoinDate: "2027-08-01",
      efMilestone: { date: "2027-07-31", amount: 68000 }, efTarget: [90000, 95000],
      bondAmount: 50000, theme: "system",
    },
    schedule: SCHEDULE.map((d) => ({ ...d })),
    logs: {}, measurements: [], photos: [],
    bloodTests: [
      { id: "tsh", label: "Thyroid (TSH)", done: false },
      { id: "sugar", label: "Blood sugar", done: false },
      { id: "kidney", label: "Kidney function", done: false },
      { id: "cbc", label: "CBC", done: false },
    ],
    monthActuals: {}, fundEntries: [], milestoneStatus: {},
    checklist: CHECKLIST.map((c) => ({ ...c })),
    applications: [], topics: {}, quizAttempts: [], reviews: [],
  };
}
