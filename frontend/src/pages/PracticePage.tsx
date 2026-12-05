import { useEffect, useMemo, useState } from "react";
import { ArrowRight, BookOpenCheck, Check, Lightbulb, RotateCcw } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import practiceQuestions from "../content/practiceQuestions.json";
import { learningModules } from "../content/learningModules";

type Difficulty = "easy" | "medium" | "advanced";
type PracticeQuestion = {
  id: string;
  moduleSlug: string;
  topic: string;
  difficulty: Difficulty;
  answerType?: "multiple-choice" | "short-answer";
  skillType?: string;
  prompt: string;
  choices?: string[];
  answer: string;
  hint: string;
  solution: string[];
};

type PracticeProgress = {
  completedIds: string[];
  attemptedIds: string[];
  attemptCount: number;
};

const questions = practiceQuestions as PracticeQuestion[];
const progressStorageKey = "finite-group-explorer-practice-v1";

function readProgress(): PracticeProgress {
  const saved = window.localStorage.getItem(progressStorageKey);
  if (saved === null) return { completedIds: [], attemptedIds: [], attemptCount: 0 };

  const parsed: unknown = JSON.parse(saved);
  if (
    typeof parsed !== "object" ||
    parsed === null ||
    !("version" in parsed) ||
    parsed.version !== 1 ||
    !("completedIds" in parsed) ||
    !Array.isArray(parsed.completedIds) ||
    !parsed.completedIds.every((id) => typeof id === "string" && questions.some((question) => question.id === id)) ||
    new Set(parsed.completedIds).size !== parsed.completedIds.length
  ) {
    throw new Error("Saved practice progress has an invalid format.");
  }
  const completedIds = parsed.completedIds;
  const attemptedIds = "attemptedIds" in parsed ? parsed.attemptedIds : completedIds;
  const attemptCount = "attemptCount" in parsed ? parsed.attemptCount : completedIds.length;
  if (
    !Array.isArray(attemptedIds) ||
    !attemptedIds.every((id) => typeof id === "string" && questions.some((question) => question.id === id)) ||
    new Set(attemptedIds).size !== attemptedIds.length ||
    typeof attemptCount !== "number" ||
    !Number.isSafeInteger(attemptCount) ||
    attemptCount < completedIds.length ||
    attemptCount < attemptedIds.length
  ) {
    throw new Error("Saved practice progress has an invalid format.");
  }
  return { completedIds, attemptedIds, attemptCount };
}

function normalizeAnswer(value: string) {
  return value.trim().toLowerCase().replace(/\s+/g, "");
}

export default function PracticePage() {
  const [searchParams] = useSearchParams();
  const initialModule = learningModules.some((module) => module.slug === searchParams.get("module"))
    ? searchParams.get("module")!
    : "all";
  const [moduleFilter, setModuleFilter] = useState(initialModule);
  const [difficultyFilter, setDifficultyFilter] = useState("all");
  const [topicFilter, setTopicFilter] = useState("all");
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [progress, setProgress] = useState<PracticeProgress>({ completedIds: [], attemptedIds: [], attemptCount: 0 });
  const [progressReady, setProgressReady] = useState(false);
  const [canPersist, setCanPersist] = useState(false);
  const [storageError, setStorageError] = useState("");

  useEffect(() => {
    try {
      setProgress(readProgress());
      setCanPersist(true);
    } catch (error) {
      setStorageError(error instanceof Error ? error.message : "Could not read saved practice progress.");
    } finally {
      setProgressReady(true);
    }
  }, []);

  useEffect(() => {
    if (!progressReady || !canPersist) return;
    try {
      window.localStorage.setItem(progressStorageKey, JSON.stringify({ version: 1, ...progress }));
      setStorageError("");
    } catch (error) {
      setCanPersist(false);
      setStorageError(error instanceof Error ? `Practice progress could not be saved: ${error.message}` : "Practice progress could not be saved.");
    }
  }, [canPersist, progress, progressReady]);

  useEffect(() => {
    setModuleFilter(initialModule);
  }, [initialModule]);

  const topicOptions = useMemo(() => {
    const topicQuestions = moduleFilter === "all"
      ? questions
      : questions.filter((question) => question.moduleSlug === moduleFilter);
    return [...new Set(topicQuestions.map((question) => question.topic))].sort();
  }, [moduleFilter]);

  useEffect(() => {
    if (topicFilter !== "all" && !topicOptions.includes(topicFilter)) setTopicFilter("all");
    setQuestionIndex(0);
    setSelectedAnswer("");
    setSubmitted(false);
    setShowHint(false);
  }, [difficultyFilter, moduleFilter, topicFilter, topicOptions]);

  const filteredQuestions = useMemo(
    () => questions.filter((question) =>
      (moduleFilter === "all" || question.moduleSlug === moduleFilter) &&
      (difficultyFilter === "all" || question.difficulty === difficultyFilter) &&
      (topicFilter === "all" || question.topic === topicFilter)
    ),
    [difficultyFilter, moduleFilter, topicFilter]
  );
  const currentQuestion = filteredQuestions[questionIndex % Math.max(filteredQuestions.length, 1)];
  const correct = submitted && normalizeAnswer(selectedAnswer) === normalizeAnswer(currentQuestion?.answer ?? "");
  const currentModule = learningModules.find((module) => module.slug === currentQuestion?.moduleSlug);
  const completedInModule = currentQuestion
    ? progress.completedIds.filter((id) => questions.some((question) => question.id === id && question.moduleSlug === currentQuestion.moduleSlug)).length
    : 0;
  const moduleQuestionCount = currentQuestion
    ? questions.filter((question) => question.moduleSlug === currentQuestion.moduleSlug).length
    : 0;

  function checkAnswer() {
    if (!currentQuestion || !selectedAnswer || submitted) return;
    setSubmitted(true);
    setProgress((existing) => ({
      completedIds: selectedAnswer.trim() && normalizeAnswer(selectedAnswer) === normalizeAnswer(currentQuestion.answer) && !existing.completedIds.includes(currentQuestion.id)
        ? [...existing.completedIds, currentQuestion.id]
        : existing.completedIds,
      attemptedIds: existing.attemptedIds.includes(currentQuestion.id)
        ? existing.attemptedIds
        : [...existing.attemptedIds, currentQuestion.id],
      attemptCount: existing.attemptCount + 1,
    }));
  }

  function nextQuestion() {
    if (filteredQuestions.length < 1) return;
    setQuestionIndex((index) => (index + 1) % filteredQuestions.length);
    setSelectedAnswer("");
    setSubmitted(false);
    setShowHint(false);
  }

  return (
    <main className="practice-page content-section">
      <nav className="learning-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span>/</span><Link to="/learn">Learn</Link><span>/</span><span aria-current="page">Practice</span>
      </nav>
      <header className="practice-heading">
        <div>
          <div className="section-kicker">GUIDED PRACTICE</div>
          <h1>Build confidence by working it out.</h1>
          <p>Choose a topic and difficulty, try a question, then use a hint and worked solution to learn from each attempt.</p>
        </div>
        <div className="practice-total"><BookOpenCheck size={18} /><span><strong>{progress.completedIds.length} / {questions.length}</strong><small>{progress.attemptCount} attempts · {progress.attemptedIds.length} exercises tried</small></span></div>
      </header>

      {storageError && <p className="practice-storage-error" role="status">{storageError} Progress is available for this visit but may not persist.</p>}

      <section className="practice-filters" aria-label="Practice filters">
        <label>
          Module
          <select value={moduleFilter} onChange={(event) => setModuleFilter(event.target.value)}>
            <option value="all">All modules</option>
            {learningModules.map((module) => <option key={module.slug} value={module.slug}>{module.title}</option>)}
          </select>
        </label>
        <label>
          Topic
          <select value={topicFilter} onChange={(event) => setTopicFilter(event.target.value)}>
            <option value="all">All topics</option>
            {topicOptions.map((topic) => <option key={topic} value={topic}>{topic}</option>)}
          </select>
        </label>
        <label>
          Difficulty
          <select value={difficultyFilter} onChange={(event) => setDifficultyFilter(event.target.value)}>
            <option value="all">All levels</option>
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="advanced">Advanced</option>
          </select>
        </label>
      </section>

      <div className="practice-layout" aria-busy={!progressReady}>
        <section className="practice-card" aria-labelledby="practice-question-title">
          {currentQuestion ? (
            <>
              <div className="practice-card-meta">
                <span>{currentModule?.shortTitle ?? "Finite groups"} · {currentQuestion.topic} · {currentQuestion.skillType ?? (currentQuestion.answerType === "short-answer" ? "Short answer" : "Multiple choice")}</span>
                <span className={`practice-difficulty ${currentQuestion.difficulty}`}>{currentQuestion.difficulty}</span>
              </div>
              <div className="practice-count">QUESTION {String(questionIndex + 1).padStart(2, "0")} OF {filteredQuestions.length}</div>
              <h2 id="practice-question-title">{currentQuestion.prompt}</h2>
              {currentQuestion.answerType === "short-answer" ? (
                <label className="practice-short-answer">
                  Your answer
                  <input
                    type="text"
                    value={selectedAnswer}
                    onChange={(event) => setSelectedAnswer(event.target.value)}
                    onKeyDown={(event) => { if (event.key === "Enter") checkAnswer(); }}
                    aria-label="Enter your answer"
                    disabled={submitted || !progressReady}
                  />
                </label>
              ) : (
                <div className="practice-choices" role="group" aria-label="Answer choices">
                  {(currentQuestion.choices ?? []).map((choice) => {
                    const isCorrectAnswer = submitted && normalizeAnswer(choice) === normalizeAnswer(currentQuestion.answer);
                    const isIncorrectSelection = submitted && normalizeAnswer(choice) === normalizeAnswer(selectedAnswer) && !correct;
                    return (
                      <button
                        type="button"
                        key={choice}
                        className={`practice-choice${selectedAnswer === choice ? " selected" : ""}${isCorrectAnswer ? " answer-correct" : ""}${isIncorrectSelection ? " answer-incorrect" : ""}`}
                        onClick={() => !submitted && setSelectedAnswer(choice)}
                        aria-pressed={selectedAnswer === choice}
                        disabled={submitted || !progressReady}
                      >
                        <span>{choice}</span>
                        {isCorrectAnswer && <Check size={16} aria-label="Correct answer" />}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="practice-actions">
                <button className="secondary practice-hint-button" type="button" onClick={() => setShowHint((visible) => !visible)} aria-expanded={showHint}>
                  <Lightbulb size={15} /> {showHint ? "Hide hint" : "Show hint"}
                </button>
                {!submitted ? (
                  <button className="primary landing-primary" type="button" onClick={checkAnswer} disabled={!selectedAnswer || !progressReady}>Check answer</button>
                ) : (
                  <>
                    {!correct && <button className="secondary practice-retry" type="button" onClick={() => { setSelectedAnswer(""); setSubmitted(false); setShowHint(false); }}>Retry question</button>}
                    <button className="primary landing-primary" type="button" onClick={nextQuestion}>Next question <ArrowRight size={15} /></button>
                  </>
                )}
              </div>

              {showHint && <div className="practice-hint"><Lightbulb size={15} /><p>{currentQuestion.hint}</p></div>}
              {submitted && (
                <div className={`practice-feedback ${correct ? "correct" : "incorrect"}`} role="status">
                  <strong>{correct ? "Correct — well done." : "Not quite. Review the reasoning and try another."}</strong>
                  <span>{correct ? "This question is counted in your progress." : `The correct answer is ${currentQuestion.answer}.`}</span>
                  <h3>Step-by-step solution</h3>
                  <ol>{currentQuestion.solution.map((step) => <li key={step}>{step}</li>)}</ol>
                </div>
              )}
            </>
          ) : (
            <div className="practice-empty">
              <h2>No questions match these filters.</h2>
              <p>Choose another topic or difficulty to continue practicing.</p>
              <button className="secondary" type="button" onClick={() => { setModuleFilter("all"); setTopicFilter("all"); setDifficultyFilter("all"); }}>Reset filters <RotateCcw size={14} /></button>
            </div>
          )}
        </section>

        <aside className="practice-progress-card" aria-label="Module progress">
          <div className="section-kicker">YOUR PRACTICE</div>
          <h2>{currentModule ? currentModule.title : "All modules"}</h2>
          {currentModule ? (
            <>
              <div className="practice-progress-track" role="progressbar" aria-label={`${currentModule.shortTitle} progress`} aria-valuenow={completedInModule} aria-valuemin={0} aria-valuemax={moduleQuestionCount}>
                <span style={{ width: `${moduleQuestionCount ? (completedInModule / moduleQuestionCount) * 100 : 0}%` }} />
              </div>
              <p>{completedInModule === moduleQuestionCount ? "Module mastered" : `${completedInModule} of ${moduleQuestionCount} questions mastered`}</p>
              <div className="practice-level-progress" aria-label="Progress by difficulty">
                {(["easy", "medium", "advanced"] as const).map((level) => {
                  const levelQuestions = questions.filter((question) => question.moduleSlug === currentModule.slug && question.difficulty === level);
                  const mastered = levelQuestions.filter((question) => progress.completedIds.includes(question.id)).length;
                  return <span key={level}><i>{level}</i><b>{mastered}/{levelQuestions.length}</b></span>;
                })}
              </div>
              <Link to={`/learn/${currentModule.slug}`}>Review the lesson <ArrowRight size={14} /></Link>
              <Link to={currentModule.explorerPath}>Open the interactive explorer <ArrowRight size={14} /></Link>
            </>
          ) : (
            <>
              <p>Master questions to track your progress across all five learning modules.</p>
              <div className="practice-module-progress">
                {learningModules.map((module) => {
                  const count = progress.completedIds.filter((id) => questions.some((question) => question.id === id && question.moduleSlug === module.slug)).length;
                  const tried = progress.attemptedIds.filter((id) => questions.some((question) => question.id === id && question.moduleSlug === module.slug)).length;
                  const total = questions.filter((question) => question.moduleSlug === module.slug).length;
                  return <span className={count === total ? "is-complete" : ""} key={module.slug}>{module.shortTitle}<b>{count}/{total} · {tried} tried</b></span>;
                })}
              </div>
            </>
          )}
          {!progressReady && <small className="practice-loading">Loading saved progress…</small>}
        </aside>
      </div>
    </main>
  );
}
