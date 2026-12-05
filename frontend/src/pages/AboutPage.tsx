import { Link } from "react-router-dom";
import { ArrowUpRight, Braces, Code2, Sigma } from "lucide-react";

export default function AboutPage() {
  return (
    <main className="about-page content-section">
      <div className="section-kicker">About the project</div>
      <h1>A laboratory for finite groups</h1>
      <p className="about-lede">
        Finite Group Explorer is an Algebra II learning project that brings the core structures
        of abstract algebra into an interactive, computational setting.
      </p>
      <div className="about-grid">
        <article className="about-card">
          <span className="about-icon"><Sigma size={20} /></span>
          <h2>Mathematics first</h2>
          <p>Explore cyclic and finite abelian groups, permutations, dihedral symmetries, and Cayley tables with explicit conventions and bounded computations.</p>
        </article>
        <article className="about-card">
          <span className="about-icon"><Braces size={20} /></span>
          <h2>Tested calculations</h2>
          <p>The React interface sends computations to a FastAPI service, which delegates to reusable Python math modules covered by mathematical and API tests.</p>
        </article>
        <article className="about-card">
          <span className="about-icon"><Code2 size={20} /></span>
          <h2>Built to explore</h2>
          <p>React, TypeScript, Vite, FastAPI, and Python support a clear separation between the learning interface and the mathematical engine.</p>
        </article>
      </div>
      <div className="about-actions">
        <Link className="primary landing-primary" to="/cyclic">Explore a group <ArrowUpRight size={16} /></Link>
        <Link className="about-back" to="/">Return home</Link>
      </div>
    </main>
  );
}
