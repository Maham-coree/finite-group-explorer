import { ArrowLeft, ArrowRight, BookOpenCheck, Compass, Download, Lightbulb, Play, Sparkles } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import MathText from "../components/MathText";
import { learningModules } from "../content/learningModules";
import { moduleResources, pdfNotes, videos } from "../content/resources";
import practiceQuestions from "../content/practiceQuestions.json";

export default function LearningModulePage() {
  const { slug } = useParams();
  const moduleIndex = learningModules.findIndex((item) => item.slug === slug);
  const module = learningModules[moduleIndex];

  if (!module) {
    return (
      <main className="learning-page content-section">
        <div className="section-kicker">Learning modules</div>
        <h1>That lesson isn’t available.</h1>
        <p className="learning-lede">Choose one of the finite group topics to continue.</p>
        <Link className="primary landing-primary" to="/learn">Browse the learning path</Link>
      </main>
    );
  }

  const previous = learningModules[moduleIndex - 1];
  const next = learningModules[moduleIndex + 1];
  const resources = moduleResources[module.slug];
  const video = resources ? videos.find((item) => item.id === resources.videoId) : undefined;
  const notes = resources ? pdfNotes.find((item) => item.href === resources.noteHref) : undefined;
  const practiceCount = practiceQuestions.filter((question) => question.moduleSlug === module.slug).length;

  return (
    <main className="learning-page content-section">
      <nav className="learning-breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span>/</span><Link to="/learn">Learn</Link><span>/</span><span aria-current="page">{module.shortTitle}</span>
      </nav>
      <header className="learning-hero">
        <div>
          <div className="section-kicker">MODULE {String(moduleIndex + 1).padStart(2, "0")} · {module.symbol}</div>
          <h1>{module.title}</h1>
          <p>{module.summary}</p>
        </div>
        <Link className="primary landing-primary" to={module.explorerPath}>
          <Compass size={16} /> {module.explorerLabel}
        </Link>
      </header>

      <div className="learning-layout">
        <aside className="learning-toc" aria-label="On this page">
          <span>ON THIS PAGE</span>
          <a href="#overview">Overview</a>
          <a href="#key-ideas">Key ideas</a>
          <a href="#worked-examples">Worked examples</a>
          <a href="#lesson-resources">Related resources</a>
          <a href="#common-mistakes">Common mistakes</a>
          <a href="#takeaway">Takeaway</a>
          <Link to={`/practice?module=${module.slug}`}>Practice this module <ArrowRight size={13} /></Link>
          <Link to={module.explorerPath}>Open the explorer <ArrowRight size={13} /></Link>
        </aside>

        <div className="lesson-content">
          <section id="overview" className="lesson-section">
            <div className="lesson-section-heading"><BookOpenCheck size={17} /><span>Start with the idea</span></div>
            <p className="lesson-introduction">{module.introduction}</p>
            <div className="definition-card">
              <span>DEFINITION</span>
              <p>{module.definition}</p>
            </div>
          </section>

          <section className="lesson-visual-card" aria-label="Visual explanation">
            <div className="lesson-section-heading"><Lightbulb size={17} /><span>{module.visualExplanation.title}</span></div>
            <div className="lesson-visual-steps">
              {module.visualExplanation.steps.map((step, index) => (
                <span className="lesson-visual-step" key={`${step}-${index}`}>
                  {index > 0 && <span className="lesson-visual-arrow" aria-hidden="true">→</span>}
                  <span>{step}</span>
                </span>
              ))}
            </div>
            <p>Use the interactive explorer to change the group and inspect the same idea dynamically.</p>
          </section>

          <section id="key-ideas" className="lesson-section">
            <div className="lesson-section-heading"><span className="lesson-section-index">01</span><span>Key ideas</span></div>
            <div className="key-idea-list">
              {module.keyIdeas.map((idea, index) => (
                <article className="key-idea" key={idea.title}>
                  <span className="key-idea-number">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h2>{idea.title}</h2>
                    <p>{idea.explanation}</p>
                    {idea.formula && <div className="lesson-formula"><MathText>{idea.formula}</MathText></div>}
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section id="worked-examples" className="lesson-section">
            <div className="lesson-section-heading"><span className="lesson-section-index">02</span><span>Worked examples</span></div>
            <div className="worked-example-list">
              {module.workedExamples.map((example, index) => (
                <article className="worked-example" key={example.title}>
                  <div className="worked-example-heading">
                    <span>EXAMPLE {index + 1}</span><h2>{example.title}</h2>
                  </div>
                  <p className="worked-prompt">{example.prompt}</p>
                  {example.formula && <div className="lesson-formula worked-formula"><MathText display>{example.formula}</MathText></div>}
                  <ol>{example.steps.map((step) => <li key={step}>{step}</li>)}</ol>
                  <div className="worked-conclusion"><strong>Conclusion</strong><p>{example.conclusion}</p></div>
                </article>
              ))}
            </div>
          </section>

          <section id="common-mistakes" className="lesson-common-mistakes">
            <details>
              <summary>Common mistakes to avoid</summary>
              <ul>{module.commonMistakes.map((mistake) => <li key={mistake}>{mistake}</li>)}</ul>
            </details>
          </section>

          <section id="lesson-resources" className="lesson-resource-panel" aria-labelledby="lesson-resources-heading">
            <div className="lesson-section-heading"><Sparkles size={17} /><span id="lesson-resources-heading">Keep learning</span></div>
            <div className="lesson-resource-grid">
              {video && (
                <Link className="lesson-resource-card" to={`/videos?topic=${resources.topic}`}>
                  <Play size={17} />
                  <span><strong>Watch a related lesson</strong><small>{video.title} · {video.duration}</small></span>
                  <ArrowRight size={14} />
                </Link>
              )}
              {notes && (
                <a className="lesson-resource-card" href={notes.href} download>
                  <Download size={17} />
                  <span><strong>Download topic notes</strong><small>{notes.title} · printable PDF</small></span>
                  <ArrowRight size={14} />
                </a>
              )}
              <Link className="lesson-resource-card" to={`/practice?module=${module.slug}`}>
                <BookOpenCheck size={17} />
                <span><strong>Practice this module</strong><small>{practiceCount} guided exercises with hints and solutions</small></span>
                <ArrowRight size={14} />
              </Link>
              <a className="lesson-resource-card" href="/resources/pdfs/group-fundamentals.pdf" download>
                <Download size={17} />
                <span><strong>Group fundamentals reference</strong><small>Definitions, axioms, and identity/inverse properties</small></span>
                <ArrowRight size={14} />
              </a>
            </div>
          </section>

          <section id="takeaway" className="lesson-takeaway">
            <span>KEEP IN MIND</span>
            <p>{module.takeaway}</p>
            <div className="lesson-recap"><strong>Quick recap</strong><p>{module.recap}</p></div>
          </section>

          <section className="lesson-next-step">
            <div><span className="section-kicker">Put the idea to work</span><h2>Explore {module.shortTitle.toLowerCase()} interactively</h2><p>Change the inputs and inspect the computed structure in the mathematical workspace.</p></div>
            <div className="lesson-next-actions">
              <Link className="secondary lesson-practice-link" to={`/practice?module=${module.slug}`}>Practice this module</Link>
              <Link className="primary landing-primary" to={module.explorerPath}>Open the explorer <Compass size={15} /></Link>
            </div>
          </section>

          <nav className="lesson-pagination" aria-label="Learning module navigation">
            {previous ? <Link to={`/learn/${previous.slug}`}><ArrowLeft size={15} /><span><small>PREVIOUS MODULE</small>{previous.title}</span></Link> : <Link to="/learn"><ArrowLeft size={15} /><span><small>ALL MODULES</small>Learning path</span></Link>}
            {next ? <Link to={`/learn/${next.slug}`}><span><small>NEXT MODULE</small>{next.title}</span><ArrowRight size={15} /></Link> : <Link to="/learn"><span><small>FINISH</small>Back to learning path</span><ArrowRight size={15} /></Link>}
          </nav>
        </div>
      </div>
    </main>
  );
}
