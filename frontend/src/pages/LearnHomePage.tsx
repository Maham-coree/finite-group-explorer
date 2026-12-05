import { BookOpen, ChevronRight, Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { learningModules } from "../content/learningModules";

export default function LearnHomePage() {
  return (
    <main className="learn-home content-section">
      <div className="section-kicker">The learning path</div>
      <h1>Learn finite groups, one idea at a time.</h1>
      <p className="learn-home-intro">
        Start with the concept, follow a worked example, then continue into its interactive
        workspace. Each module builds a different view of finite group structure.
      </p>
      <div className="learn-path-note">
        <BookOpen size={19} />
        <span>Five modules · definitions · key ideas · worked examples</span>
      </div>
      <div className="learn-home-grid">
        {learningModules.map((module, index) => (
          <article className="learn-home-card" key={module.slug}>
            <div className="learn-home-card-top">
              <span className="learn-number">MODULE {String(index + 1).padStart(2, "0")}</span>
              <span className="learn-symbol">{module.symbol}</span>
            </div>
            <h2>{module.title}</h2>
            <p>{module.summary}</p>
            <div className="learn-home-actions">
              <Link to={`/learn/${module.slug}`}>Read the lesson <ChevronRight size={15} /></Link>
              <Link className="learn-tool-link" to={module.explorerPath}><Compass size={14} /> Open tool</Link>
            </div>
          </article>
        ))}
      </div>
      <div className="learn-home-footer">
        <span>Prefer to experiment first?</span>
        <Link to="/cyclic">Open the interactive explorer <ChevronRight size={15} /></Link>
        <Link to="/practice">Start guided practice <ChevronRight size={15} /></Link>
      </div>
    </main>
  );
}
