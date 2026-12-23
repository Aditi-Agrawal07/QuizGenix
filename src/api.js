async function request(url, options) {
  const response = await fetch(url, options);
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Something went wrong. Try again.");
  }
  return data;
}

export function getHealth() {
  return request("/api/health");
}

export function extractPdf(file) {
  const body = new FormData();
  body.append("pdf", file);
  return request("/api/extract", { method: "POST", body });
}

export function extractYoutube(url) {
  return request("/api/youtube", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
}

export function generateQuiz({ text, topic, questionCount, difficulty }) {
  return request("/api/quiz", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      topic,
      questionCount: Number(questionCount),
      difficulty,
    }),
  });
}

export function generateMindMap({ topic, classLevel, depth }) {
  return request("/api/mindmap", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic, classLevel, depth }),
  });
}
