import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useMatch, useNavigate, useParams } from "react-router-dom";
import { generateMindMap, generateQuiz, getHealth } from "./api.js";
import BackgroundShapes from "./components/BackgroundShapes.jsx";
import ModeChooser from "./components/ModeChooser.jsx";
import SourceChooser from "./components/SourceChooser.jsx";
import UploadForm from "./components/UploadForm.jsx";
import MindMapForm from "./components/MindMapForm.jsx";
import MindMapView from "./components/MindMapView.jsx";
import LoadingView from "./components/LoadingView.jsx";
import QuizView from "./components/QuizView.jsx";
import ResultsView from "./components/ResultsView.jsx";

const DEFAULT_SETTINGS = { topic: "", questionCount: "10", difficulty: "medium" };
const SOURCE_TYPES = ["pdf", "text", "youtube"];
const SOURCE_LABELS = { pdf: "PDF", text: "notes", youtube: "YouTube lecture" };

export default function App() {
  const navigate = useNavigate();
  const setupMatch = useMatch("/setup/:sourceType");
  const mindMapMatch = useMatch("/mindmap/*");
  const [loading, setLoading] = useState(false);
  const [banner, setBanner] = useState("");
  const [error, setError] = useState("");
  const [sourceData, setSourceData] = useState(null);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [attempt, setAttempt] = useState(0);
  const [mindMapTopic, setMindMapTopic] = useState("");
  const [mindMapClass, setMindMapClass] = useState("Class 9–10");
  const [mindMapDepth, setMindMapDepth] = useState("overview");
  const [mindMap, setMindMap] = useState(null);

  useEffect(() => {
    getHealth()
      .then((health) => {
        if (!health.openaiConfigured) {
          setBanner(
            "Add OPENAI_API_KEY to a .env file and restart the server before generating a quiz."
          );
        }
      })
      .catch(() => {
        setBanner("The API server is not reachable. Start it with npm run dev.");
      });
  }, []);

  function handleChooseMode(mode) {
    setError("");
    if (mode === "mindmap") {
      navigate("/mindmap");
    } else {
      navigate("/quiz/source");
    }
  }

  function handleChooseSource(type) {
    setSourceData(null);
    setError("");
    navigate(`/setup/${type}`);
  }

  async function handleGenerateMindMap() {
    if (mindMapTopic.trim().length < 2) {
      setError("Please enter a topic.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const data = await generateMindMap({
        topic: mindMapTopic.trim(),
        classLevel: mindMapClass,
        depth: mindMapDepth,
      });
      setMindMap(data);
      navigate("/mindmap/view");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerate() {
    if (!sourceData?.text) {
      setError("Add your study material first.");
      return;
    }

    setError("");
    setLoading(true);
    try {
      const data = await generateQuiz({ text: sourceData.text, ...settings });
      setQuiz(data);
      setAnswers([]);
      setAttempt((n) => n + 1);
      navigate("/quiz");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleFinish(finalAnswers) {
    setAnswers(finalAnswers);
    navigate("/results");
  }

  function handleRetake() {
    setAnswers([]);
    setAttempt((n) => n + 1);
    navigate("/quiz");
  }

  function handleNewQuiz() {
    setSourceData(null);
    setQuiz(null);
    setAnswers([]);
    setSettings(DEFAULT_SETTINGS);
    setError("");
    navigate("/");
  }

  return (
    <div className="relative mx-auto w-[min(1080px,calc(100%-32px))] pb-16 pt-7">
      <BackgroundShapes />
      <header className="mb-9 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <img
            src="/logo.jpg"
            alt="QuizGenix logo"
            className="h-11 w-auto rounded-xl object-contain"
          />
          <div>
            <p className="text-lg font-bold leading-tight">QuizGenix</p>
            <p className="text-sm text-muted">Quizzes from your PDFs, notes &amp; lectures</p>
          </div>
        </div>
        {banner && (
          <p className="max-w-md rounded-xl bg-[#fef2f2] px-3.5 py-2.5 text-sm text-bad">
            {banner}
          </p>
        )}
      </header>

      <main>
        {loading ? (
          <LoadingView
            mode={mindMapMatch ? "mindmap" : "quiz"}
            sourceType={setupMatch?.params.sourceType}
            sourceName={mindMapMatch ? mindMapTopic.trim() : sourceData?.filename}
            settings={settings}
            mindMapClass={mindMapClass}
            mindMapDepth={mindMapDepth}
          />
        ) : (
          <Routes>
            <Route path="/" element={<ModeChooser onSelect={handleChooseMode} />} />
            <Route
              path="/quiz/source"
              element={
                <SourceChooser
                  onSelect={handleChooseSource}
                  onBack={() => navigate("/")}
                />
              }
            />
            <Route
              path="/setup/:sourceType"
              element={
                <SetupPage
                  onChangeSource={() => {
                    setSourceData(null);
                    setError("");
                    navigate("/quiz/source");
                  }}
                  sourceData={sourceData}
                  onSourceDataChange={setSourceData}
                  settings={settings}
                  onSettingsChange={setSettings}
                  error={error}
                  onError={setError}
                  onSubmit={handleGenerate}
                />
              }
            />
            <Route
              path="/quiz"
              element={
                quiz ? (
                  <QuizView
                    key={attempt}
                    quiz={quiz}
                    onFinish={handleFinish}
                    onQuit={handleNewQuiz}
                  />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route
              path="/results"
              element={
                quiz && answers.length > 0 ? (
                  <ResultsView
                    quiz={quiz}
                    answers={answers}
                    onRetake={handleRetake}
                    onNewPdf={handleNewQuiz}
                  />
                ) : (
                  <Navigate to={quiz ? "/quiz" : "/"} replace />
                )
              }
            />
            <Route
              path="/mindmap"
              element={
                <MindMapForm
                  topic={mindMapTopic}
                  onTopicChange={setMindMapTopic}
                  classLevel={mindMapClass}
                  onClassLevelChange={setMindMapClass}
                  depth={mindMapDepth}
                  onDepthChange={setMindMapDepth}
                  error={error}
                  onChangeSource={() => {
                    setError("");
                    navigate("/");
                  }}
                  onSubmit={handleGenerateMindMap}
                />
              }
            />
            <Route
              path="/mindmap/view"
              element={
                mindMap ? (
                  <MindMapView
                    mindMap={mindMap}
                    onNewMindMap={() => {
                      setMindMapTopic("");
                      setError("");
                      navigate("/mindmap");
                    }}
                    onHome={() => {
                      setError("");
                      navigate("/");
                    }}
                  />
                ) : (
                  <Navigate to="/mindmap" replace />
                )
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        )}
      </main>
    </div>
  );
}

function SetupPage({ onChangeSource, ...formProps }) {
  const { sourceType } = useParams();

  if (!SOURCE_TYPES.includes(sourceType)) {
    return <Navigate to="/" replace />;
  }

  return (
    <section className="mx-auto max-w-[560px]">
      <div className="mb-8 text-center">
        <p className="inline-block rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-dark">
          Study smarter
        </p>
        <h1 className="mb-3 mt-4 text-3xl leading-[1.12] sm:text-4xl">
          Turn your {SOURCE_LABELS[sourceType]} into a quiz in seconds.
        </h1>
        <p className="mx-auto max-w-md text-base leading-relaxed text-muted">
          QuizGenix reads your material and creates multiple-choice questions with a score
          and short explanations.
        </p>
      </div>
      <UploadForm key={sourceType} sourceType={sourceType} onChangeSource={onChangeSource} {...formProps} />
    </section>
  );
}
