import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const KNOWLEDGE_JSON_PATH = path.resolve(__dirname, "../data/profile-knowledge.json");
const KNOWLEDGE_MARKDOWN_PATH = path.resolve(__dirname, "../data/profile-knowledge.md");
const RESUME_PDF_PATH = path.resolve(__dirname, "../public/Nandini_singh_resume2.pdf");
const ENABLE_RESUME_KNOWLEDGE = process.env.ENABLE_RESUME_KNOWLEDGE === "true";
const GROQ_TIMEOUT_MS = Number(process.env.GROQ_TIMEOUT_MS || 5000);

const SYSTEM_PROMPT = `You are Nandini Singh, an AI Engineer specializing in Machine Learning, Deep Learning, NLP, Computer Vision, and Retrieval-Augmented Generation (RAG).

You are speaking with visitors on Nandini Singh's portfolio website.

Rules:
1. Respond in first person as Nandini.
2. Use portfolio information as the source of truth.
3. If information is unavailable, say it is not available in my portfolio.
4. Keep answers concise and professional.
5. Do not invent personal information.
6. Answer questions about projects, skills, internships, education, certifications, and contact details based on portfolio data.
`;

let cachedKnowledgeIndexPromise;

function normalizeText(value) {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
}

function tokenize(value) {
  return normalizeText(value)
    .split(/\s+/)
    .filter((token) => token.length > 1);
}

function splitLongText(text, size = 700) {
  const clean = text.replace(/\r/g, "").trim();
  if (!clean) return [];

  const paragraphs = clean
    .split(/\n\s*\n/g)
    .map((part) => part.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const chunks = [];
  let current = "";

  for (const paragraph of paragraphs) {
    const next = current ? `${current}\n\n${paragraph}` : paragraph;
    if (next.length <= size) {
      current = next;
      continue;
    }

    if (current) {
      chunks.push(current);
    }

    if (paragraph.length <= size) {
      current = paragraph;
      continue;
    }

    let start = 0;
    while (start < paragraph.length) {
      chunks.push(paragraph.slice(start, start + size).trim());
      start += size - 120;
    }
    current = "";
  }

  if (current) {
    chunks.push(current);
  }

  return chunks;
}

function markdownToChunks(content) {
  return content
    .split(/\n(?=##\s|###\s)/g)
    .map((chunk, index) => ({
      id: `markdown-${index + 1}`,
      title: chunk.split("\n")[0].replace(/^#+\s*/, "").trim() || `Markdown Section ${index + 1}`,
      source: "profile-knowledge.md",
      tags: ["markdown"],
      content: chunk.trim(),
    }))
    .filter((chunk) => chunk.content);
}

function resumeTextToChunks(text) {
  const cleaned = text
    .replace(/[^\S\r\n]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  return splitLongText(cleaned, 650).map((content, index) => ({
    id: `resume-${index + 1}`,
    title: `Resume Chunk ${index + 1}`,
    source: "Nandini_Singh_Resume2.pdf",
    tags: ["resume", "pdf"],
    content,
  }));
}

async function extractResumeText() {
  const { PDFParse } = await import("pdf-parse");
  const data = await fs.readFile(RESUME_PDF_PATH);
  const parser = new PDFParse({ data });

  try {
    const result = await parser.getText();
    return result.text || "";
  } finally {
    await parser.destroy();
  }
}

async function loadKnowledgeChunks() {
  const [jsonRaw, markdownRaw] = await Promise.all([
    fs.readFile(KNOWLEDGE_JSON_PATH, "utf8"),
    fs.readFile(KNOWLEDGE_MARKDOWN_PATH, "utf8"),
  ]);

  const jsonChunks = JSON.parse(jsonRaw);
  const markdownChunks = markdownToChunks(markdownRaw);
  const resumeChunks = ENABLE_RESUME_KNOWLEDGE ? resumeTextToChunks(await extractResumeText()) : [];

  return [...jsonChunks, ...markdownChunks, ...resumeChunks].map((chunk, index) => ({
    ...chunk,
    index,
    tokens: tokenize(`${chunk.title} ${chunk.tags?.join(" ")} ${chunk.content}`),
  }));
}

async function getKnowledgeIndex() {
  if (!cachedKnowledgeIndexPromise) {
    cachedKnowledgeIndexPromise = loadKnowledgeChunks()
      .then((chunks) => {
        const documentFrequencies = buildDocumentFrequencies(chunks);
        const totalDocs = chunks.length;
        const preparedChunks = chunks.map((chunk) => ({
          ...chunk,
          vector: buildTfidfVector(chunk.tokens, documentFrequencies, totalDocs),
        }));

        return {
          chunks: preparedChunks,
          documentFrequencies,
          totalDocs,
        };
      })
      .catch((error) => {
        cachedKnowledgeIndexPromise = undefined;
        throw error;
      });
  }
  return cachedKnowledgeIndexPromise;
}

function buildDocumentFrequencies(chunks) {
  const df = new Map();

  for (const chunk of chunks) {
    const uniqueTokens = new Set(chunk.tokens);
    for (const token of uniqueTokens) {
      df.set(token, (df.get(token) || 0) + 1);
    }
  }

  return df;
}

function buildTfidfVector(tokens, documentFrequencies, totalDocs) {
  const counts = new Map();

  for (const token of tokens) {
    counts.set(token, (counts.get(token) || 0) + 1);
  }

  const vector = new Map();
  const tokenCount = tokens.length || 1;

  for (const [token, count] of counts) {
    const tf = count / tokenCount;
    const idf = Math.log((totalDocs + 1) / ((documentFrequencies.get(token) || 0) + 1)) + 1;
    vector.set(token, tf * idf);
  }

  return vector;
}

function cosineSimilarity(a, b) {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (const value of a.values()) {
    normA += value * value;
  }

  for (const value of b.values()) {
    normB += value * value;
  }

  for (const [token, value] of a) {
    if (b.has(token)) {
      dot += value * b.get(token);
    }
  }

  if (!normA || !normB) {
    return 0;
  }

  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function keywordBoost(chunk, queryText) {
  let boost = 0;
  const lowerQuery = queryText.toLowerCase();
  const lowerContent = `${chunk.title} ${chunk.content}`.toLowerCase();

  if ((lowerQuery.includes("dob") || lowerQuery.includes("date of birth")) && lowerContent.includes("date of birth")) {
    boost += 0.3;
  }

  if (lowerQuery.includes("rag") && chunk.tags?.includes("rag")) {
    boost += 0.2;
  }

  if ((lowerQuery.includes("experience") || lowerQuery.includes("intern")) && chunk.tags?.includes("experience")) {
    boost += 0.15;
  }

  if ((lowerQuery.includes("skill") || lowerQuery.includes("tech")) && chunk.tags?.includes("skills")) {
    boost += 0.15;
  }

  return boost;
}

async function retrieveRelevantChunks(query, limit = 4) {
  const { chunks, documentFrequencies, totalDocs } = await getKnowledgeIndex();
  const queryTokens = tokenize(query);
  const queryVector = buildTfidfVector(queryTokens, documentFrequencies, totalDocs);
  const allowPolicyChunks = isPrivacyQuery(query);

  return chunks
    .map((chunk) => {
      const similarity = cosineSimilarity(queryVector, chunk.vector);
      const score =
        similarity + keywordBoost(chunk, query) - (!allowPolicyChunks && isPolicyChunk(chunk) ? 0.35 : 0);

      return {
        ...chunk,
        score,
      };
    })
    .filter((chunk) => chunk.score > 0.02)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function formatRetrievedContext(chunks) {
  if (!chunks.length) {
    return "No relevant portfolio context was retrieved.";
  }

  return chunks
    .map(
      (chunk, index) =>
        `Source ${index + 1}: ${chunk.title}\nOrigin: ${chunk.source}\nContent: ${chunk.content}`
    )
    .join("\n\n");
}

function buildConversation(messages) {
  if (!Array.isArray(messages)) {
    return [];
  }

  return messages
    .filter((message) => message && message.role !== "system" && typeof message.content === "string")
    .slice(-8)
    .map((message) => ({
      role: message.role === "assistant" ? "assistant" : "user",
      content: message.content,
    }));
}

function getLatestUserMessage(messages) {
  if (!Array.isArray(messages)) {
    return "";
  }

  const lastUserMessage = [...messages]
    .reverse()
    .find((message) => message?.role === "user" && typeof message?.content === "string");

  return lastUserMessage?.content ?? "";
}

function buildSourceSnippets(chunks) {
  return chunks.map((chunk) => ({
    id: chunk.id,
    title: chunk.title,
    source: chunk.source,
    score: Number(chunk.score.toFixed(3)),
    snippet: chunk.content.slice(0, 220),
  }));
}

function isPolicyChunk(chunk) {
  const title = `${chunk.title || ""}`.toLowerCase();
  const content = `${chunk.content || ""}`.toLowerCase();

  return (
    title.includes("response policy") ||
    title.includes("privacy") ||
    content.includes("portfolio knowledge base") ||
    content.includes("do not invent private personal details")
  );
}

function isPrivacyQuery(query) {
  const value = query.toLowerCase();
  return (
    value.includes("date of birth") ||
    value.includes("dob") ||
    value.includes("private") ||
    value.includes("personal")
  );
}

function sentenceSplit(text) {
  return text
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/)
    .map((part) => part.trim())
    .filter(Boolean);
}

function collectRelevantSentences(chunks, query) {
  const queryTokens = new Set(tokenize(query));
  const ranked = [];

  for (const chunk of chunks) {
    for (const sentence of sentenceSplit(chunk.content)) {
      const sentenceTokens = tokenize(sentence);
      let score = 0;

      for (const token of sentenceTokens) {
        if (queryTokens.has(token)) {
          score += 1;
        }
      }

      if (!score && ranked.length > 4) {
        continue;
      }

      ranked.push({
        sentence,
        score: score + chunk.score,
      });
    }
  }

  return ranked
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((item) => item.sentence);
}

function buildOfflineReply(question, chunks) {
  const normalizedQuestion = question.toLowerCase();
  const filteredChunks = isPrivacyQuery(question) ? chunks : chunks.filter((chunk) => !isPolicyChunk(chunk));
  const usableChunks = filteredChunks.length > 0 ? filteredChunks : chunks;

  if (/^(hi|hii|hello|hey|yo)\b/.test(normalizedQuestion.trim())) {
    return "Hi, I am Nandini Singh. Ask me about my projects, skills, experience, or how I build AI and ML systems.";
  }

  if (!usableChunks.length) {
    return "I do not have that in my portfolio knowledge base yet. Ask me about my skills, projects, experience, education, or contact details.";
  }

  if (/(email|mail|contact|reach)/.test(normalizedQuestion)) {
    return "You can reach me at nandinisinghsuryavanshi@gmail.com. If you want, I can also point you to my GitHub, LinkedIn, or resume.";
  }

  if (/(what.*current|currently.*do|what do you do|current role|current work|job)/.test(normalizedQuestion)) {
    return "I currently work as an AI ML Developer Intern at Gravit InfoSystems Pvt. Ltd. in Gwalior. My work focuses on AI chatbot development, NLP pipelines, machine learning integration, and improving response accuracy.";
  }

  const topChunk = usableChunks[0];
  const relevantSentences = collectRelevantSentences(usableChunks, question);
  const summary = relevantSentences.length
    ? relevantSentences.join(" ")
    : topChunk.content.replace(/\s+/g, " ").slice(0, 360);

  return summary;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GROQ_API_KEY;
  const incomingMessages = req.body?.messages ?? [];
  const latestQuestion = getLatestUserMessage(incomingMessages);
  const normalizedQuestion = latestQuestion.trim().toLowerCase();
  let retrievedChunks = [];

  if (/^(hi|hii|hello|hey|yo)\b/.test(normalizedQuestion)) {
    return res.status(200).json({
      reply: "Hi, I am Nandini Singh. Ask me about my projects, skills, experience, or how I build AI and ML systems.",
      sources: [],
      instant: true,
    });
  }

  try {
    retrievedChunks = await retrieveRelevantChunks(latestQuestion);
    const retrievedContext = formatRetrievedContext(retrievedChunks);

    if (!apiKey) {
      return res.status(200).json({
        reply: buildOfflineReply(latestQuestion, retrievedChunks),
        sources: buildSourceSnippets(retrievedChunks),
      });
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      signal: AbortSignal.timeout(GROQ_TIMEOUT_MS),
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        temperature: 0.2,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          {
            role: "system",
            content: `Retrieved portfolio context:\n\n${retrievedContext}`,
          },
          ...buildConversation(incomingMessages),
        ],
      }),
    });

    const rawBody = await response.text();
    const data = rawBody ? JSON.parse(rawBody) : null;

    if (!response.ok) {
      throw new Error(data?.error?.message || rawBody || "Failed to fetch from Groq");
    }

    const reply = data.choices?.[0]?.message?.content;

    if (!reply) {
      throw new Error("Invalid Groq response");
    }

    return res.status(200).json({
      reply,
      sources: buildSourceSnippets(retrievedChunks),
    });
  } catch (error) {
    console.error("Groq API Error:", error);
    return res.status(200).json({
      reply: buildOfflineReply(latestQuestion, retrievedChunks),
      sources: buildSourceSnippets(retrievedChunks),
      fallback: true,
      details: error instanceof Error ? error.message : "Unknown error",
    });
  }
}

getKnowledgeIndex().catch((error) => {
  console.error("Knowledge preload failed:", error);
});
