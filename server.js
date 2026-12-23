import "dotenv/config";
import express from "express";
import multer from "multer";
import OpenAI from "openai";
import { extractText, getDocumentProxy } from "unpdf";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = Number(process.env.PORT) || 3000;
const MAX_FILE_BYTES = 10 * 1024 * 1024;
const MAX_TEXT_CHARS = 80_000;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_BYTES },
  fileFilter(_req, file, cb) {
    const isPdf =
      file.mimetype === "application/pdf" ||
      file.originalname.toLowerCase().endsWith(".pdf");
    cb(isPdf ? null : new Error("Please upload a PDF file."), isPdf);
  },
});

app.use(express.json({ limit: "2mb" }));
app.use(express.static(path.join(__dirname, "dist")));

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    openaiConfigured: Boolean(process.env.OPENAI_API_KEY),
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
  });
});

app.post("/api/extract", (req, res) => {
  upload.single("pdf")(req, res, async (err) => {
    if (err) {
      const message =
        err.code === "LIMIT_FILE_SIZE"
          ? "PDF must be 10 MB or smaller."
          : err.message || "Could not read that file.";
      return res.status(400).json({ error: message });
    }

    if (!req.file) {
      return res.status(400).json({ error: "Please upload a PDF file." });
    }

    try {
      const pdf = await getDocumentProxy(new Uint8Array(req.file.buffer));
      const { text, totalPages } = await extractText(pdf, { mergePages: true });
      const cleaned = normalizeText(text);

      if (cleaned.length < 80) {
        return res.status(422).json({
          error:
            "This PDF has too little selectable text. Try a text-based PDF rather than a scanned image.",
        });
      }

      const truncated = cleaned.length > MAX_TEXT_CHARS;
      const usableText = truncated ? cleaned.slice(0, MAX_TEXT_CHARS) : cleaned;

      res.json({
        filename: req.file.originalname,
        pages: totalPages,
        charCount: usableText.length,
        truncated,
        preview: usableText.slice(0, 1200),
        text: usableText,
      });
    } catch (error) {
      console.error("PDF extract failed:", error);
      res.status(422).json({
        error: "Could not read this PDF. It may be damaged or password-protected.",
      });
    }
  });
});

app.post("/api/youtube", async (req, res) => {
  const url = typeof req.body?.url === "string" ? req.body.url.trim() : "";
  const videoId = extractYoutubeId(url);
  if (!videoId) {
    return res.status(400).json({
      error: "Please enter a valid YouTube lecture link.",
    });
  }

  try {
    const result = await fetchYoutubeTranscript(videoId);

    if (!result.playable) {
      return res.status(422).json({
        error: result.blocked
          ? "YouTube blocked this server request. Try again or paste the transcript using Paste Text."
          : "This video is private, age-restricted, or unavailable. Try another link.",
      });
    }
    if (!result.hasCaptions) {
      return res.status(422).json({
        error:
          "This video has no captions, so its lecture can't be read. Try a video with captions or paste the notes as text.",
      });
    }
    if (result.text.length < 80) {
      return res.status(422).json({
        error: "The video transcript is too short to build a quiz.",
      });
    }

    const truncated = result.text.length > MAX_TEXT_CHARS;
    const usableText = truncated ? result.text.slice(0, MAX_TEXT_CHARS) : result.text;

    res.json({
      filename: result.title || "YouTube Lecture",
      language: result.language,
      charCount: usableText.length,
      truncated,
      text: usableText,
    });
  } catch (error) {
    console.error("YouTube extract failed:", error);
    res.status(422).json({
      error: "Could not fetch the YouTube transcript. Try another link or paste text instead.",
    });
  }
});

app.post("/api/quiz", async (req, res) => {
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({
      error:
        "OpenAI is not configured. Add OPENAI_API_KEY to a .env file and restart the server.",
    });
  }

  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  const topicInput =
    typeof req.body?.topic === "string" ? req.body.topic.trim() : "";
  const questionCount = clamp(Number(req.body?.questionCount) || 8, 3, 15);
  const difficulty = ["easy", "medium", "hard"].includes(req.body?.difficulty)
    ? req.body.difficulty
    : "medium";

  const wordCount = text ? text.split(/\s+/).filter(Boolean).length : 0;

  if (wordCount < 20) {
    const remaining = 20 - wordCount;
    const message =
      wordCount >= 10
        ? `You entered ${wordCount} words. Please add at least ${remaining} more word${remaining === 1 ? "" : "s"} (minimum 20 words) to generate a quiz.`
        : "Please provide at least 20 words of study material before generating a quiz.";
    return res.status(400).json({ error: message });
  }

  try {
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: process.env.OPENAI_BASE_URL || undefined,
    });
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You create accurate study quizzes from source material. Use only facts present in the provided source material. Return valid JSON only.",
        },
        {
          role: "user",
          content: buildQuizPrompt({
            text,
            topicInput,
            // Spare questions replace any that normalizeQuiz drops as ambiguous.
            questionCount: questionCount + 2,
            difficulty,
          }),
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content || "{}";
    const quiz = normalizeQuiz(JSON.parse(raw), {
      topicInput,
      questionCount,
    });

    if (!quiz.questions.length) {
      return res.status(502).json({
        error: "The AI did not return usable questions. Try again.",
      });
    }

    res.json(quiz);
  } catch (error) {
    console.error("Quiz generation failed:", error);
    const { status, message } = formatOpenAiError(error);
    res.status(status).json({ error: message });
  }
});

app.post("/api/mindmap", async (req, res) => {
  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({
      error:
        "OpenAI is not configured. Add OPENAI_API_KEY to a .env file and restart the server.",
    });
  }

  const topic = typeof req.body?.topic === "string" ? req.body.topic.trim() : "";
  const classLevel =
    typeof req.body?.classLevel === "string" && req.body.classLevel.trim()
      ? req.body.classLevel.trim().slice(0, 40)
      : "Class 9–10";
  const depth = req.body?.depth === "detailed" ? "detailed" : "overview";

  if (topic.length < 2) {
    return res.status(400).json({
      error: "Please enter a topic to generate a mind map.",
    });
  }

  try {
    const openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
      baseURL: process.env.OPENAI_BASE_URL || undefined,
    });
    const branchCount = depth === "detailed" ? "5 to 6" : "4 to 5";
    const nodeCount = depth === "detailed" ? "3 to 4" : "2 to 3";

    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content:
            "You create clear, structured educational mind maps for students. Return valid JSON only.",
        },
        {
          role: "user",
          content: `Create a study mind map for the topic: "${topic}" tailored for a ${classLevel} student.

Rules:
- Match the vocabulary, depth, and examples to a ${classLevel} level.
- Create ${branchCount} main branches covering the most important aspects of "${topic}".
- Each branch must have ${nodeCount} child nodes, each with a short title and a concise 1-sentence detail.
- Write everything in clear, student-friendly English.
- Return JSON with this exact shape:
{
  "topic": "${topic}",
  "summary": "1-2 sentence overview of the topic",
  "branches": [
    {
      "title": "Branch title",
      "nodes": [
        { "title": "Subtopic", "detail": "Short clear explanation" }
      ]
    }
  ]
}`,
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content || "{}";
    const parsed = JSON.parse(raw);
    const branches = (Array.isArray(parsed?.branches) ? parsed.branches : [])
      .map((branch) => ({
        title: String(branch?.title || "").trim(),
        nodes: (Array.isArray(branch?.nodes) ? branch.nodes : [])
          .map((node) => ({
            title: String(node?.title || "").trim(),
            detail: String(node?.detail || "").trim(),
          }))
          .filter((node) => node.title),
      }))
      .filter((branch) => branch.title && branch.nodes.length > 0);

    if (!branches.length) {
      return res.status(502).json({
        error: "Could not build a mind map for that topic. Try again.",
      });
    }

    res.json({
      topic: String(parsed?.topic || "").trim() || topic,
      summary: String(parsed?.summary || "").trim(),
      branches,
    });
  } catch (error) {
    console.error("Mind map generation failed:", error);
    const { status, message } = formatOpenAiError(error);
    res.status(status).json({ error: message });
  }
});

// SPA fallback: let React Router handle client-side routes like /quiz and /results.
app.get(/^\/(?!api\/).*/, (_req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server." });
});

app.listen(PORT, () => {
  console.log(`QuizGenix running at http://localhost:${PORT}`);
  if (!process.env.OPENAI_API_KEY) {
    console.warn("OPENAI_API_KEY is missing. Quiz generation will be disabled.");
  }
});

function normalizeText(value) {
  return String(value || "")
    .replace(/\u0000/g, "")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/[ \t]{2,}/g, " ")
    .trim();
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function extractYoutubeId(input) {
  try {
    const parsed = new URL(input);
    const host = parsed.hostname.replace(/^www\./, "");
    if (host === "youtu.be") {
      return parsed.pathname.slice(1).split("/")[0] || null;
    }
    if (host === "youtube.com" || host === "m.youtube.com") {
      if (parsed.pathname === "/watch") return parsed.searchParams.get("v");
      const match = parsed.pathname.match(/^\/(embed|shorts|live)\/([^/?]+)/);
      if (match) return match[2];
    }
  } catch {
    return null;
  }
  return null;
}

// Web-page caption URLs now require a proof-of-origin token and return empty
// bodies without it; these InnerTube clients still return readable caption URLs.
const YOUTUBE_CLIENTS = [
  { clientName: "ANDROID", clientVersion: "20.10.38", androidSdkVersion: 30 },
  { clientName: "IOS", clientVersion: "20.10.4", deviceModel: "iPhone16,2" },
];

async function fetchYoutubeTranscript(videoId) {
  const result = {
    title: "",
    text: "",
    language: "",
    playable: false,
    hasCaptions: false,
    blocked: false,
  };

  for (const client of YOUTUBE_CLIENTS) {
    try {
      const playerRes = await fetch(
        "https://www.youtube.com/youtubei/v1/player?prettyPrint=false",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            context: { client: { hl: "en", gl: "US", ...client } },
            videoId,
          }),
        }
      );
      if (!playerRes.ok) continue;

      const data = await playerRes.json();
      const status = data?.playabilityStatus?.status;
      if (status !== "OK") {
        const reason = data?.playabilityStatus?.reason || "";
        console.warn(`YouTube ${client.clientName} status=${status}: ${reason}`);
        if (status === "LOGIN_REQUIRED" || /bot|sign in/i.test(reason)) {
          result.blocked = true;
        }
        continue;
      }
      result.playable = true;
      result.title ||= data?.videoDetails?.title || "";

      const tracks = data?.captions?.playerCaptionsTracklistRenderer?.captionTracks || [];
      const track = pickCaptionTrack(tracks);
      if (!track?.baseUrl) continue;
      result.hasCaptions = true;

      const captionRes = await fetch(track.baseUrl);
      const text = parseCaptionXml(await captionRes.text());
      if (text) {
        result.text = text;
        result.language = track.languageCode || "";
        return result;
      }
    } catch (error) {
      console.warn(`YouTube ${client.clientName} client failed:`, error.message);
    }
  }

  if (!result.text && process.env.SUPADATA_API_KEY) {
    const fallback = await fetchYoutubeTranscriptViaSupadata(videoId);
    if (fallback) {
      result.playable = true;
      result.hasCaptions = fallback.hasCaptions;
      result.text = fallback.text;
      result.language = fallback.language;
      result.title ||= (await fetchYoutubeTitle(videoId)) || "";
      result.blocked = false;
    }
  }

  return result;
}

async function fetchYoutubeTranscriptViaSupadata(videoId) {
  try {
    const res = await fetch(
      `https://api.supadata.ai/v1/youtube/transcript?videoId=${encodeURIComponent(videoId)}&text=true`,
      {
        headers: { "x-api-key": process.env.SUPADATA_API_KEY },
      }
    );
    if (res.status === 404) {
      return { hasCaptions: false, text: "", language: "" };
    }
    if (!res.ok) {
      console.warn(`Supadata transcript failed: HTTP ${res.status}`);
      return null;
    }
    const data = await res.json();
    const raw = Array.isArray(data?.content)
      ? data.content.map((c) => c?.text || "").join(" ")
      : String(data?.content || "");
    const text = normalizeText(raw);
    return {
      hasCaptions: text.length > 0,
      text,
      language: String(data?.lang || ""),
    };
  } catch (error) {
    console.warn("Supadata transcript request failed:", error.message);
    return null;
  }
}

async function fetchYoutubeTitle(videoId) {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(
        `https://www.youtube.com/watch?v=${videoId}`
      )}&format=json`
    );
    if (!res.ok) return "";
    const data = await res.json();
    return String(data?.title || "").trim();
  } catch {
    return "";
  }
}

function pickCaptionTrack(tracks) {
  const isEnglish = (t) => t.languageCode?.startsWith("en");
  const isAuto = (t) => t.kind === "asr";
  return (
    tracks.find((t) => isEnglish(t) && !isAuto(t)) ||
    tracks.find((t) => isEnglish(t)) ||
    tracks.find((t) => !isAuto(t)) ||
    tracks[0]
  );
}

function parseCaptionXml(xml) {
  const blocks = [...String(xml).matchAll(/<(text|p)\b[^>]*>([\s\S]*?)<\/\1>/g)];
  return normalizeText(
    blocks
      .map((m) => decodeHtmlEntities(m[2].replace(/<[^>]+>/g, "")))
      .join(" ")
      .replace(/\s+/g, " ")
  );
}

function decodeHtmlEntities(str) {
  return String(str || "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#(\d+);/g, (_m, code) => String.fromCharCode(Number(code)));
}

function formatOpenAiError(error) {
  if (error?.status === 401) {
    return {
      status: 401,
      message: "OpenAI rejected the API key. Check OPENAI_API_KEY in .env.",
    };
  }
  if (
    error?.code === "credit_balance_exhausted" ||
    error?.code === "insufficient_quota" ||
    error?.type === "insufficient_quota"
  ) {
    return {
      status: 402,
      message:
        "Your OpenAI API account has no credits remaining. Add billing credits at platform.openai.com/settings/organization/billing.",
    };
  }
  if (error?.status === 429) {
    return {
      status: 429,
      message: "OpenAI rate limit reached. Wait a moment and try again.",
    };
  }
  if (error?.status === 404) {
    return {
      status: 400,
      message: `OpenAI model "${process.env.OPENAI_MODEL || "gpt-4o-mini"}" is not available for this API key. Check OPENAI_MODEL in .env.`,
    };
  }
  return {
    status: 502,
    message: "Could not generate a quiz right now. Try again in a moment.",
  };
}

function buildQuizPrompt({ text, topicInput, questionCount, difficulty }) {
  const topicLine = topicInput
    ? `Focus the quiz on this topic: "${topicInput}". If the source only partly covers it, stay within what the source actually says.`
    : "Infer the main study topic from the source and use that as the quiz topic.";

  return `${topicLine}

Difficulty: ${difficulty}
Number of questions: ${questionCount}

Rules:
- Write ${questionCount} multiple-choice questions.
- Each question must have exactly 4 options.
- Only one option is correct.
- Wrong options should be plausible, not joke answers.
- Every option must be clearly different in meaning. Never offer two options that list the same items in a different order (for example "Starch and Glycogen" and "Glycogen and Starch").
- Avoid "respectively" questions whose answer depends only on the order of items; ask about one item at a time instead.
- Include a short explanation that points back to the source material.
- Do not invent facts that are not supported by the source.
- The source may be a PDF, pasted notes, or an auto-generated video transcript in any language. Ignore transcript noise such as filler words, greetings, or "subscribe" requests.
- Write the topic, summary, questions, options, and explanations in clear English, translating from the source if needed.
- Return JSON with this shape:
{
  "topic": "short topic name",
  "summary": "2 sentence summary of what the quiz covers",
  "questions": [
    {
      "question": "question text",
      "options": ["A", "B", "C", "D"],
      "correctIndex": 0,
      "explanation": "why the correct option is right"
    }
  ]
}

Source material:
"""
${text}
"""`;
}

function optionKey(option) {
  return option
    .toLowerCase()
    .split(/\s*(?:,|&|\+|\/|;|\band\b)\s*/)
    .map((part) => part.replace(/[^\p{L}\p{N}]+/gu, " ").trim())
    .filter(Boolean)
    .sort()
    .join("|");
}

function hasAmbiguousOptions(options) {
  const keys = options.map(optionKey);
  return new Set(keys).size !== keys.length;
}

function normalizeQuiz(payload, { topicInput, questionCount }) {
  const questions = Array.isArray(payload?.questions) ? payload.questions : [];
  const cleaned = [];

  for (const item of questions) {
    const options = Array.isArray(item?.options)
      ? item.options.map((option) => String(option || "").trim()).filter(Boolean)
      : [];
    const correctIndex = Number(item?.correctIndex);
    const question = String(item?.question || "").trim();
    const explanation = String(item?.explanation || "").trim();

    if (
      question &&
      options.length === 4 &&
      !hasAmbiguousOptions(options) &&
      Number.isInteger(correctIndex) &&
      correctIndex >= 0 &&
      correctIndex < 4
    ) {
      cleaned.push({
        question,
        options,
        correctIndex,
        explanation:
          explanation || "Review the source PDF for the supporting detail.",
      });
    }

    if (cleaned.length >= questionCount) break;
  }

  return {
    topic:
      String(payload?.topic || "").trim() ||
      topicInput ||
      "PDF study quiz",
    summary: String(payload?.summary || "").trim(),
    questions: cleaned,
  };
}
