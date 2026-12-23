import { useRef, useState } from "react";
import { extractPdf, extractYoutube } from "../api.js";

const MIN_QUESTIONS = 3;
const MAX_QUESTIONS = 15;

const DIFFICULTIES = [
  { value: "easy", label: "Easy", hint: "Basics" },
  { value: "medium", label: "Medium", hint: "Balanced" },
  { value: "hard", label: "Hard", hint: "Challenging" },
];

function pillClass(active) {
  return `rounded-xl border px-2 py-2.5 text-center transition-colors ${
    active
      ? "border-accent bg-accent-soft text-accent-dark"
      : "border-line bg-white text-ink hover:border-accent/50"
  }`;
}

function StepLabel({ number, children, htmlFor }) {
  const Tag = htmlFor ? "label" : "div";
  return (
    <Tag htmlFor={htmlFor} className="mb-2 flex items-center gap-2">
      <span className="inline-flex size-6 items-center justify-center rounded-full bg-accent-soft text-xs font-bold text-accent-dark">
        {number}
      </span>
      <span className="text-sm font-semibold text-ink">{children}</span>
    </Tag>
  );
}

export default function UploadForm({
  sourceType,
  onChangeSource,
  sourceData,
  onSourceDataChange,
  settings,
  onSettingsChange,
  error,
  onError,
  onSubmit,
}) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const [loadingSource, setLoadingSource] = useState(false);
  const [readingName, setReadingName] = useState("");
  const [youtubeUrl, setYoutubeUrl] = useState("");

  async function handleFile(file) {
    if (!file) return;
    onError("");

    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      onError("Please choose a PDF file.");
      return;
    }

    setReadingName(file.name);
    setLoadingSource(true);
    onSourceDataChange(null);
    try {
      onSourceDataChange(await extractPdf(file));
    } catch (err) {
      onError(err.message);
    } finally {
      setReadingName("");
      setLoadingSource(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleLoadYoutube() {
    if (!youtubeUrl.trim()) {
      onError("Please paste a YouTube lecture link.");
      return;
    }
    onError("");
    setLoadingSource(true);
    onSourceDataChange(null);
    try {
      onSourceDataChange(await extractYoutube(youtubeUrl.trim()));
    } catch (err) {
      onError(err.message);
    } finally {
      setLoadingSource(false);
    }
  }

  function handleTextChange(event) {
    const value = event.target.value;
    onError("");
    onSourceDataChange(
      value.trim().length > 0
        ? { filename: "Pasted notes", charCount: value.trim().length, text: value }
        : null
    );
  }

  function setField(field, value) {
    onSettingsChange({ ...settings, [field]: value });
  }

  const currentCount = Number(settings.questionCount) || MIN_QUESTIONS;

  function stepCount(delta) {
    const next = Math.min(MAX_QUESTIONS, Math.max(MIN_QUESTIONS, currentCount + delta));
    setField("questionCount", String(next));
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer.files?.[0]);
  }

  const dropTitle = readingName || sourceData?.filename || "Drop a PDF here or click to browse";
  const dropMeta = readingName
    ? "Reading PDF…"
    : sourceData
      ? "Ready to go"
      : "Notes, chapters, or worksheets · up to 10 MB";

  const wordCount = (sourceData?.text || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;

  const hasEnoughText =
    sourceType === "text"
      ? wordCount >= 20
      : Boolean(sourceData?.text);

  return (
    <form
      className="rounded-2xl border border-line bg-card p-6"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <div className="mb-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onChangeSource}
          className="text-sm font-semibold text-muted transition-colors hover:text-accent-dark"
        >
          ← Change input type
        </button>
        <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-semibold text-accent-dark">
          {sourceType === "pdf"
            ? "PDF File"
            : sourceType === "text"
              ? "Pasted Text"
              : "YouTube Lecture"}
        </span>
      </div>

      {sourceType === "pdf" && (
        <>
          <StepLabel number="1">Upload a PDF</StepLabel>
          <label
            className={`mb-5 grid cursor-pointer place-items-center gap-1 rounded-xl border-2 border-dashed px-4 py-7 text-center transition-colors ${
              dragging
                ? "border-accent bg-accent-soft"
                : sourceData
                  ? "border-good/40 bg-[#f3faf5]"
                  : "border-line bg-paper hover:border-accent/50"
            }`}
            onDragEnter={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={(event) => {
              event.preventDefault();
              setDragging(false);
            }}
            onDrop={handleDrop}
          >
            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(event) => handleFile(event.target.files?.[0])}
            />
            <strong className="break-all font-semibold text-ink">{dropTitle}</strong>
            <span className="text-sm text-muted">{dropMeta}</span>
          </label>

          {sourceData && (
            <div className="-mt-2 mb-5 flex items-center justify-between gap-3 rounded-xl bg-paper px-4 py-3">
              <div>
                <p className="break-all text-sm font-semibold text-ink">{sourceData.filename}</p>
                <p className="text-xs text-muted">
                  {sourceData.pages} page{sourceData.pages === 1 ? "" : "s"} ·{" "}
                  {sourceData.charCount.toLocaleString()} characters
                  {sourceData.truncated ? " · shortened for the quiz" : ""}
                </p>
              </div>
              <button
                type="button"
                className="shrink-0 text-sm font-semibold text-muted hover:text-bad"
                onClick={() => onSourceDataChange(null)}
              >
                Remove
              </button>
            </div>
          )}
        </>
      )}

      {sourceType === "text" && (
        <div className="mb-5">
          <StepLabel number="1" htmlFor="pasted-text-input">
            Paste your study text
          </StepLabel>
          <textarea
            id="pasted-text-input"
            rows={6}
            value={sourceData?.text || ""}
            onChange={handleTextChange}
            placeholder="Paste your lecture notes, summary, or reading passage here (at least 20 words)..."
            className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus:ring-3 focus:ring-accent/15"
          />
          <p
            className={`mt-1 text-xs ${
              wordCount >= 10 && wordCount < 20
                ? "font-semibold text-[#b45309]"
                : wordCount >= 20
                  ? "text-good"
                  : "text-muted"
            }`}
          >
            {wordCount} word{wordCount === 1 ? "" : "s"}
            {wordCount >= 20
              ? " · ready"
              : wordCount >= 10
                ? ` · almost there! Add ${20 - wordCount} more word${20 - wordCount === 1 ? "" : "s"} (minimum 20 words).`
                : " · at least 20 words needed"}
          </p>
        </div>
      )}

      {sourceType === "youtube" && (
        <div className="mb-5">
          <StepLabel number="1" htmlFor="youtube-url-input">
            Paste a YouTube lecture link
          </StepLabel>
          <div className="flex gap-2">
            <input
              id="youtube-url-input"
              type="url"
              value={youtubeUrl}
              onChange={(event) => setYoutubeUrl(event.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
              className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus:ring-3 focus:ring-accent/15"
            />
            <button
              type="button"
              disabled={loadingSource}
              onClick={handleLoadYoutube}
              className="shrink-0 rounded-xl border border-accent bg-accent-soft px-4 py-2.5 text-sm font-semibold text-accent-dark transition-colors hover:bg-accent hover:text-white disabled:opacity-45"
            >
              {loadingSource ? "Loading…" : "Load"}
            </button>
          </div>
          <p className="mt-1.5 text-xs text-muted">
            For longer lectures, the quiz is made from the first 1 hour of the video. You
            can generate a quiz from the first 1 hour or paste a different video link.
          </p>
          {sourceData && (
            <div className="mt-3 rounded-xl bg-paper px-4 py-3">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-ink">{sourceData.filename}</p>
                  <p className="text-xs text-muted">
                    Transcript loaded · {sourceData.charCount.toLocaleString()} characters
                  </p>
                </div>
                <button
                  type="button"
                  className="shrink-0 text-sm font-semibold text-muted hover:text-bad"
                  onClick={() => {
                    onSourceDataChange(null);
                    setYoutubeUrl("");
                  }}
                >
                  Remove
                </button>
              </div>
              {sourceData.truncated && (
                <p className="mt-2 rounded-lg bg-[#fef3c7] px-3 py-2 text-xs font-semibold text-[#92400e]">
                  This lecture is longer than 1 hour, so the quiz will be generated from the
                  first 1 hour. Create Quiz below or click Remove to try another video link.
                </p>
              )}
            </div>
          )}
        </div>
      )}
{/* 
      <div className="mb-5">
        <StepLabel number="2" htmlFor="topic-input">
          Topic <span className="font-normal text-muted">(optional)</span>
        </StepLabel>
        <input
          id="topic-input"
          type="text"
          maxLength={120}
          className="w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-ink outline-none transition-colors placeholder:text-muted/70 focus:border-accent focus:ring-3 focus:ring-accent/15"
          placeholder="e.g. Photosynthesis, or leave blank to auto-detect"
          value={settings.topic}
          onChange={(event) => setField("topic", event.target.value)}
        />
      </div> */}

      <div className="mb-5">
        <StepLabel number="2" htmlFor="question-count-input">
          Number of questions <span className="font-normal text-muted">(3–15)</span>
        </StepLabel>
        <div className="flex items-center gap-2 rounded-xl border border-line bg-white p-1.5 focus-within:border-accent focus-within:ring-3 focus-within:ring-accent/15">
          <button
            type="button"
            aria-label="Decrease number of questions"
            disabled={currentCount <= MIN_QUESTIONS}
            onClick={() => stepCount(-1)}
            className="grid size-10 shrink-0 place-items-center rounded-lg bg-paper text-xl font-semibold text-ink transition-colors hover:bg-accent-soft hover:text-accent-dark disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-paper disabled:hover:text-ink"
          >
            −
          </button>
          <input
            id="question-count-input"
            type="number"
            inputMode="numeric"
            min={MIN_QUESTIONS}
            max={MAX_QUESTIONS}
            aria-label="Custom number of questions"
            value={settings.questionCount}
            onChange={(event) => {
              const raw = event.target.value;
              setField("questionCount", raw === "" ? "" : String(Math.min(MAX_QUESTIONS, Math.max(1, Number(raw)))));
            }}
            onBlur={() => {
              const num = Number(settings.questionCount);
              setField("questionCount", String(num ? Math.min(MAX_QUESTIONS, Math.max(MIN_QUESTIONS, num)) : MIN_QUESTIONS));
            }}
            className="w-full min-w-0 bg-transparent text-center font-serif text-xl font-bold text-ink outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
          />
          <button
            type="button"
            aria-label="Increase number of questions"
            disabled={currentCount >= MAX_QUESTIONS}
            onClick={() => stepCount(1)}
            className="grid size-10 shrink-0 place-items-center rounded-lg bg-paper text-xl font-semibold text-ink transition-colors hover:bg-accent-soft hover:text-accent-dark disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-paper disabled:hover:text-ink"
          >
            +
          </button>
        </div>
        <p className="mt-2 text-xs text-muted">
          Choose any number of questions from {MIN_QUESTIONS} to {MAX_QUESTIONS}.
        </p>
      </div>

      <div className="mb-6">
        <StepLabel number="3">Difficulty</StepLabel>
        <div className="grid grid-cols-3 gap-2">
          {DIFFICULTIES.map((level) => (
            <button
              key={level.value}
              type="button"
              aria-pressed={settings.difficulty === level.value}
              onClick={() => setField("difficulty", level.value)}
              className={pillClass(settings.difficulty === level.value)}
            >
              <span className="block text-sm font-semibold">{level.label}</span>
              <span className="block text-xs text-muted">{level.hint}</span>
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="mb-4 rounded-xl bg-[#fef2f2] px-3.5 py-2.5 text-sm text-bad"
        >
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={!hasEnoughText || loadingSource}
        className="w-full rounded-xl bg-accent px-5 py-3 font-semibold text-white transition-colors hover:bg-accent-dark disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-accent"
      >
        Create quiz
      </button>
    </form>
  );
}
