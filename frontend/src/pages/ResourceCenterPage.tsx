import { useMemo, useState } from "react";
import { ArrowUpRight, BookOpen, Download, Search, Video } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import MathText from "../components/MathText";
import { formulaSheets, pdfNotes, resourceTopics, videos } from "../content/resources";
import { learningModules } from "../content/learningModules";
import practiceQuestions from "../content/practiceQuestions.json";

type ResourceItem = {
  title: string;
  description: string;
  topic: string;
  kind: string;
  href: string;
};

const quickLinks = [
  { title: "Video Learning Library", description: "Topic-based lectures with embedded playback and direct YouTube links.", href: "/videos", icon: Video },
  { title: "Learning modules", description: "Definitions, worked examples, and guided explanations.", href: "/learn", icon: BookOpen },
  { title: "Practice Center", description: "Work through all 45 curated exercises with hints and solutions.", href: "/practice", icon: ArrowUpRight },
  { title: "Group Explorers", description: "Experiment with cyclic, abelian, permutation, dihedral, and Cayley structures.", href: "/#explorers", icon: ArrowUpRight },
];

export default function ResourceCenterPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedTopic = searchParams.get("topic") ?? "all";
  const [search, setSearch] = useState("");
  const query = search.trim().toLocaleLowerCase();

  const searchableResources = useMemo<ResourceItem[]>(() => [
    ...videos.map((video) => ({
      title: video.title,
      description: `${video.channel} · ${video.duration}`,
      topic: video.topic,
      kind: "Video",
      href: `/videos?topic=${video.topic}`,
    })),
    ...pdfNotes.map((note) => ({
      title: note.title,
      description: note.description,
      topic: note.topic,
      kind: "PDF notes",
      href: note.href,
    })),
    ...formulaSheets.map((sheet) => ({
      title: `${sheet.title} quick sheet`,
      description: `${sheet.definitions.join(" ")} ${sheet.formulas.join(" ")} ${sheet.example}`,
      topic: sheet.topic,
      kind: "Formula sheet",
      href: `#formula-${sheet.topic}`,
    })),
    ...learningModules.map((module) => ({
      title: `${module.title} learning module`,
      description: `${module.summary} ${module.introduction}`,
      topic: module.slug,
      kind: "Lesson",
      href: `/learn/${module.slug}`,
    })),
  ], []);

  const filteredResources = searchableResources.filter((resource) => {
    const matchesTopic = selectedTopic === "all" || resource.topic === selectedTopic;
    const topicLabel = resourceTopics.find((topic) => topic.id === resource.topic)?.label ?? "";
    const matchesSearch = !query || `${resource.title} ${resource.description} ${topicLabel} ${resource.kind}`.toLocaleLowerCase().includes(query);
    return matchesTopic && matchesSearch;
  });

  function chooseTopic(value: string) {
    setSearchParams(value === "all" ? {} : { topic: value });
  }

  return (
    <main className="resource-page content-section">
      <header className="resource-page-heading">
        <div className="section-kicker">Study in one place</div>
        <h1>Resource Center</h1>
        <p>Find a lesson, reference sheet, practice activity, or video by topic. The formulas and examples below are designed for quick revision.</p>
      </header>

      <section className="resource-shortcuts" aria-label="Learning tools">
        {quickLinks.map(({ title, description, href, icon: Icon }) => (
          <Link className="resource-shortcut" key={title} to={href}>
            <span className="resource-shortcut-icon"><Icon size={18} /></span>
            <span><strong>{title}</strong><small>{description}</small></span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </Link>
        ))}
      </section>

      <section className="resource-library-section" aria-labelledby="resource-library-heading">
        <div className="resource-section-heading">
          <div><div className="section-kicker">Search the library</div><h2 id="resource-library-heading">Notes, videos, and lessons</h2></div>
          <Link to="/videos">Browse all videos <ArrowUpRight size={14} /></Link>
        </div>
        <div className="resource-controls">
          <label className="resource-search">
            <Search size={17} aria-hidden="true" />
            <span className="visually-hidden">Search learning resources</span>
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search a topic, formula, or resource" type="search" />
          </label>
          <label className="resource-topic-select">
            <span>Topic</span>
            <select value={selectedTopic} onChange={(event) => chooseTopic(event.target.value)}>
              <option value="all">All topics</option>
              {resourceTopics.map((topic) => <option key={topic.id} value={topic.id}>{topic.label}</option>)}
            </select>
          </label>
        </div>
        {filteredResources.length ? (
          <div className="resource-result-grid">
            {filteredResources.map((resource) => (
              resource.href.endsWith(".pdf") ? (
                <a className="resource-result" href={resource.href} key={`${resource.kind}-${resource.title}`} download>
                  <span className="resource-result-kind">{resource.kind} · {resourceTopics.find((topic) => topic.id === resource.topic)?.label ?? "Group theory"}</span>
                  <strong>{resource.title}</strong>
                  <span>{resource.description}</span>
                  <span className="resource-result-open">Download PDF <Download size={13} /></span>
                </a>
              ) : resource.kind === "Formula sheet" ? (
                <a className="resource-result" href={resource.href} key={`${resource.kind}-${resource.title}`}>
                  <span className="resource-result-kind">{resource.kind} · {resourceTopics.find((topic) => topic.id === resource.topic)?.label ?? "Group theory"}</span>
                  <strong>{resource.title}</strong>
                  <span>{resource.description}</span>
                  <span className="resource-result-open">Open resource <ArrowUpRight size={13} /></span>
                </a>
              ) : (
                <Link className="resource-result" to={resource.href} key={`${resource.kind}-${resource.title}`}>
                  <span className="resource-result-kind">{resource.kind} · {resourceTopics.find((topic) => topic.id === resource.topic)?.label ?? "Group theory"}</span>
                  <strong>{resource.title}</strong>
                  <span>{resource.description}</span>
                  <span className="resource-result-open">Open resource <ArrowUpRight size={13} /></span>
                </Link>
              )
            ))}
          </div>
        ) : (
          <div className="resource-empty" role="status">
            <h3>No resources match those filters</h3>
            <p>Try a broader search or choose all topics.</p>
            <button className="secondary" type="button" onClick={() => { setSearch(""); chooseTopic("all"); }}>Clear filters</button>
          </div>
        )}
      </section>

      <section className="resource-library-section" aria-labelledby="pdf-notes-heading">
        <div className="resource-section-heading">
          <div><div className="section-kicker">Offline study</div><h2 id="pdf-notes-heading">Downloadable PDF notes</h2></div>
        </div>
        <div className="pdf-card-grid">
          {pdfNotes.map((note) => (
            <a className="pdf-card" href={note.href} key={note.href} download>
              <span className="pdf-card-icon"><Download size={18} /></span>
              <span className="resource-result-kind">{resourceTopics.find((topic) => topic.id === note.topic)?.label}</span>
              <strong>{note.title}</strong>
              <span>{note.description}</span>
              <span className="resource-result-open">Download PDF <Download size={13} /></span>
            </a>
          ))}
          <a className="pdf-card formula-pdf-card" href="/resources/pdfs/group-theory-formula-sheet.pdf" download>
            <span className="pdf-card-icon"><Download size={18} /></span>
            <span className="resource-result-kind">All five topics</span>
            <strong>Quick Formula and Revision Sheet</strong>
            <span>Definitions, group axioms, key formulas, and one worked example per topic.</span>
            <span className="resource-result-open">Download PDF <Download size={13} /></span>
          </a>
        </div>
      </section>

      <section className="resource-library-section formula-section" aria-labelledby="formula-heading">
        <div className="resource-section-heading">
          <div><div className="section-kicker">Quick reference</div><h2 id="formula-heading">Formula sheets and important definitions</h2></div>
          <a href="/resources/pdfs/group-theory-formula-sheet.pdf" download>Download the complete sheet <Download size={14} /></a>
        </div>
        <div className="formula-sheet-grid">
          {formulaSheets.map((sheet) => (
            <article className="formula-sheet-card" id={`formula-${sheet.topic}`} key={sheet.topic}>
              <span className="resource-result-kind">{resourceTopics.find((topic) => topic.id === sheet.topic)?.label}</span>
              <h3>{sheet.title}</h3>
              <ul className="formula-list">{sheet.formulas.map((formula) => <li key={formula}><MathText>{formula}</MathText></li>)}</ul>
              <h4>Important definitions</h4>
              <ul>{sheet.definitions.map((definition) => <li key={definition}>{definition}</li>)}</ul>
              <p className="formula-example"><strong>Worked example:</strong> {sheet.example}</p>
              <Link to={`/videos?topic=${sheet.topic}`}>Related video <ArrowUpRight size={13} /></Link>
            </article>
          ))}
        </div>
      </section>

      <div className="resource-practice-callout">
        <div><span className="section-kicker">Ready to try one?</span><h2>Practice makes structures easier to see.</h2><p>Choose a topic and work through its existing guided exercises.</p></div>
        <div className="resource-callout-actions">
          {resourceTopics.filter((topic) => topic.id !== "fundamentals").map((topic) => {
            const module = learningModules.find((item) => item.slug === topic.id || (topic.id === "permutations" && item.slug === "permutations"));
            const count = practiceQuestions.filter((question) => question.moduleSlug === topic.id).length;
            return module ? <Link key={topic.id} to={`/practice?module=${module.slug}`}>{topic.label} · {count} exercises</Link> : null;
          })}
        </div>
      </div>
    </main>
  );
}
