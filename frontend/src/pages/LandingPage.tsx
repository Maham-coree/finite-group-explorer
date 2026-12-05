import type { CSSProperties } from "react";
import { Link } from "react-router-dom";
import {
  Atom, BookOpen, CheckCircle2, ChevronRight, CircleDot, Grid3X3,
  Hexagon, Network, Presentation, Sigma, Shuffle,
} from "lucide-react";

const modules = [
  { to: "/cyclic", slug: "cyclic", icon: CircleDot, title: "Cyclic groups", notation: "Zₙ", description: "Follow modular addition, discover generators, and compare element orders.", accent: "violet" },
  { to: "/abelian", slug: "abelian", icon: Grid3X3, title: "Finite abelian groups", notation: "Direct products", description: "Build products and explore invariant factors and group classification.", accent: "cyan" },
  { to: "/permutations", slug: "permutations", icon: Shuffle, title: "Permutation groups", notation: "Sₙ & Aₙ", description: "Read cycle notation, compose mappings, and investigate parity.", accent: "blue" },
  { to: "/dihedral", slug: "dihedral", icon: Hexagon, title: "Dihedral groups", notation: "Dₙ", description: "See how rotations and reflections act on regular polygons.", accent: "pink" },
  { to: "/cayley", slug: "cayley", icon: Sigma, title: "Cayley tables", notation: "Group operations", description: "Inspect products, identity, inverses, and structural properties.", accent: "green" },
  { to: "/real-life-problem", icon: Presentation, title: "Permutations in context", notation: "Applications", description: "Connect ordered assignments to the mathematics of permutations.", accent: "cyan" },
];

const features = [
  { icon: CheckCircle2, title: "Mathematics you can inspect", body: "Group calculations come from a tested Python engine, with conventions and limits made explicit." },
  { icon: Network, title: "Move from idea to structure", body: "Connect elements, operations, symmetries, and classification through interactive visual tools." },
  { icon: BookOpen, title: "Learn by experimenting", body: "Change a group, test a claim, and see how its algebraic structure responds." },
];

export default function LandingPage() {
  return (
    <main className="landing-page">
      <section className="landing-hero">
        <div className="landing-hero-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> ALGEBRA II · INTERACTIVE MATHEMATICS</div>
          <h1>See the structure<br />behind <span>symmetry.</span></h1>
          <p className="landing-lede">
            Finite Group Explorer is a hands-on learning laboratory for abstract algebra.
            Explore how groups work through visual models, worked examples, and verified calculations.
          </p>
          <div className="landing-actions">
            <Link className="primary landing-primary" to="/learn">Start learning <ChevronRight size={17} /></Link>
            <a className="secondary landing-secondary" href="#explorers">Explore the modules</a>
          </div>
          <div className="landing-proof">
            <span><i /> Five connected group topics</span>
            <span><i /> Interactive, computed examples</span>
          </div>
        </div>
        <div className="math-visual" aria-label="A rotating diagram representing the elements of a finite group">
          <div className="math-visual-glow" />
          <div className="math-orbit math-orbit-outer">
            {[0, 60, 120, 180, 240, 300].map((degree, index) => (
              <span className="math-node" key={degree} style={{ "--node-angle": `${degree}deg` } as CSSProperties}>
                {index === 0 ? "e" : `g${index}`}
              </span>
            ))}
          </div>
          <div className="math-orbit math-orbit-inner"><span className="orbit-axis" /><span className="orbit-axis orbit-axis-cross" /></div>
          <div className="math-center"><Atom size={43} strokeWidth={1.3} /><span>G</span></div>
          <div className="math-visual-caption"><span className="caption-dot" /> ELEMENTS · OPERATIONS · STRUCTURE</div>
        </div>
        <a className="hero-scroll" href="#introduction"><span /> Discover the laboratory</a>
      </section>

      <section id="introduction" className="intro-section content-section">
        <div className="section-kicker">A different way to learn algebra</div>
        <div className="intro-layout">
          <h2>Abstract ideas.<br /><span>Concrete experiments.</span></h2>
          <p>
            A group is more than a definition on a page. It is a set of elements and a rule for
            combining them. Explore familiar examples, test the group axioms, and notice the
            patterns that connect number systems, permutations, and geometric symmetry.
          </p>
        </div>
        <div className="feature-grid">
          {features.map(({ icon: Icon, title, body }, index) => (
            <article className="feature-card" key={title} style={{ "--reveal-delay": `${index * 90}ms` } as CSSProperties}>
              <span className="feature-icon"><Icon size={20} /></span>
              <h3>{title}</h3>
              <p>{body}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="explorers" className="modules-section content-section">
        <div className="section-heading landing-section-heading">
          <div>
            <div className="section-kicker">Your mathematical workbench</div>
            <h2>Explore the building blocks</h2>
          </div>
          <p>Choose a structure to investigate. Every workspace keeps the mathematics visible while you experiment.</p>
        </div>
        <div className="landing-module-grid">
          {modules.map(({ to, slug, icon: Icon, title, notation, description, accent }, index) => (
            <article className={`landing-module-card ${accent}`} key={to} style={{ "--reveal-delay": `${index * 55}ms` } as CSSProperties}>
              <span className="landing-module-icon"><Icon size={19} /></span>
              <span className="landing-module-notation">{notation}</span>
              <h3>{title}</h3>
              <p>{description}</p>
              <div className="landing-module-actions">
                {slug && <Link className="landing-module-learn" to={`/learn/${slug}`}>Learn concept <ChevronRight size={14} /></Link>}
                <Link className="landing-module-link" to={to}>{slug ? "Open workspace" : "Open application"} <ChevronRight size={15} /></Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="journey-section content-section">
        <div className="section-kicker">A path through the ideas</div>
        <h2>From first intuition to deeper structure</h2>
        <p className="journey-intro">Take one idea at a time. Each step builds on the last and invites you to test what you have learned.</p>
        <div className="journey-steps">
          <article><span className="journey-number">01</span><div><h3>Meet the structure</h3><p>Start with elements, identity, and the operation that holds a group together.</p></div></article>
          <article><span className="journey-number">02</span><div><h3>Experiment in the lab</h3><p>Change the group and observe its orders, symmetries, and relationships.</p></div></article>
          <article><span className="journey-number">03</span><div><h3>Connect the patterns</h3><p>Compare examples and use the patterns to reason about new structures.</p></div></article>
        </div>
        <Link className="journey-link" to="/learn/cyclic">Begin with cyclic groups <ChevronRight size={16} /></Link>
      </section>

      <section className="landing-cta">
        <div className="landing-cta-icon"><CircleDot size={22} /></div>
        <div><span className="section-kicker">Curiosity is a good starting point</span><h2>Choose a group. See what it can do.</h2></div>
        <Link className="secondary landing-secondary" to="/resources">Browse resources</Link>
        <Link className="primary landing-primary" to="/cyclic">Open the explorer <ChevronRight size={17} /></Link>
      </section>
    </main>
  );
}
