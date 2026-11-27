import { useEffect, useMemo, useState } from "react";
import { api, type ArrangementResponse, type CalculationResponse, type LessonDetails } from "../services/api";

const DEFAULT_STUDENTS = ["Ali", "Sara", "Ahmed", "Ayesha", "Hamza"];
const DEFAULT_ROLES = ["Introduction", "Main Explanation", "Conclusion"];
const PAGE_SIZE = 10;

function parseNames(value: string): string[] {
  return value.split(",").map((name) => name.trim());
}

export default function RealLifeProblemPage() {
  const [studentsText, setStudentsText] = useState(DEFAULT_STUDENTS.join(", "));
  const [rolesText, setRolesText] = useState(DEFAULT_ROLES.join(", "));
  const [calculation, setCalculation] = useState<CalculationResponse | null>(null);
  const [lesson, setLesson] = useState<LessonDetails | null>(null);
  const [assignments, setAssignments] = useState<ArrangementResponse["assignments"]>([]);
  const [randomAssignment, setRandomAssignment] = useState<ArrangementResponse["assignments"][number] | null>(null);
  const [search, setSearch] = useState("");
  const [studentFilter, setStudentFilter] = useState("");
  const [page, setPage] = useState(0);
  const [loadingCalculation, setLoadingCalculation] = useState(true);
  const [loadingAssignments, setLoadingAssignments] = useState(false);
  const [error, setError] = useState("");
  const parsedStudents = parseNames(studentsText);
  const parsedRoles = parseNames(rolesText);
  const uniqueNames = (names: string[]) => new Set(names.map((name) => name.toLocaleLowerCase())).size === names.length
    && names.every(Boolean);
  const namesAreValid = uniqueNames(parsedStudents) && uniqueNames(parsedRoles);
  const enoughStudentsForRoles = parsedStudents.length >= parsedRoles.length;
  const inputNamesValid = namesAreValid && enoughStudentsForRoles;

  useEffect(() => {
    let active = true;
    api.realLifeDetails()
      .then((value) => { if (active) setLesson(value); })
      .catch((reason: unknown) => {
        if (active) setError(reason instanceof Error ? reason.message : "Could not load lesson details.");
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    if (!inputNamesValid) {
      setLoadingCalculation(false);
      setCalculation(null);
      setAssignments([]);
      setRandomAssignment(null);
      setPage(0);
      setError("");
      return () => { active = false; };
    }

    setLoadingCalculation(true);
    const timer = window.setTimeout(() => {
      setCalculation(null);
      setAssignments([]);
      setRandomAssignment(null);
      setPage(0);
      api.realLifeCalculate(parseNames(studentsText), parseNames(rolesText))
        .then((value) => { if (active) { setCalculation(value); setError(""); } })
        .catch((reason: unknown) => {
          if (active) {
            setError(reason instanceof Error ? reason.message : "Could not calculate the arrangement count.");
          }
        })
        .finally(() => { if (active) setLoadingCalculation(false); });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [inputNamesValid, studentsText, rolesText]);

  const loadAssignments = async (chooseRandom: boolean) => {
    setError("");
    setLoadingAssignments(true);
    try {
      const result = await api.realLifeGenerate(parseNames(studentsText), parseNames(rolesText));
      setAssignments(result.assignments);
      setPage(0);
      setRandomAssignment(
        chooseRandom && result.assignments.length
          ? result.assignments[Math.floor(Math.random() * result.assignments.length)]
          : null,
      );
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not generate assignments.");
    } finally {
      setLoadingAssignments(false);
    }
  };

  const reset = () => {
    const defaultStudentsText = DEFAULT_STUDENTS.join(", ");
    const defaultRolesText = DEFAULT_ROLES.join(", ");
    if (studentsText !== defaultStudentsText || rolesText !== defaultRolesText) {
      setLoadingCalculation(true);
    }
    setStudentsText(defaultStudentsText);
    setRolesText(defaultRolesText);
    setSearch("");
    setStudentFilter("");
    setAssignments([]);
    setRandomAssignment(null);
    setError("");
  };

  const filteredAssignments = useMemo(() => {
    const query = search.trim().toLocaleLowerCase();
    return assignments.filter(({ number, mapping }) => {
      const matchesSearch = !query
        || String(number).includes(query)
        || Object.entries(mapping).some(([role, student]) =>
          `${role} ${student}`.toLocaleLowerCase().includes(query));
      const matchesStudent = !studentFilter || Object.values(mapping).includes(studentFilter);
      return matchesSearch && matchesStudent;
    });
  }, [assignments, search, studentFilter]);
  const pageCount = Math.max(1, Math.ceil(filteredAssignments.length / PAGE_SIZE));
  const visibleAssignments = filteredAssignments.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);
  return (
    <main className="phase3-page">
      <header className="page-header">
        <div className="eyebrow">Real-life application · Permutation theory</div>
        <h1>Real-Life Applications of Permutations</h1>
        <p>Explore how ordered selections solve a practical presentation-role assignment problem.</p>
      </header>

      {error && <div className="error-notice" role="alert">{error}</div>}

      <section className="phase3-hero">
        <div>
          <div className="eyebrow">Project 03</div>
          <p className="phase3-project-title">Student Arrangement and Presentation Role Assignment System Using Permutations</p>
          <h2>One team. Three roles.<br /><span>Sixty possible lineups.</span></h2>
          <p>
            A teacher must assign Introduction, Main Explanation, and Conclusion to five
            students. Each person gets at most one role, while any two roles remain distinct.
          </p>
        </div>
        <div className="phase3-hero-count">
          <span>Default arrangements</span>
          <strong>{calculation?.result ?? "…"}</strong>
          <small>ordered, non-repeating assignments</small>
        </div>
      </section>

      <section className="phase3-section">
        <div className="section-heading">
          <div><div className="eyebrow">A · Problem overview</div><h2>The presentation challenge</h2></div>
          <span className="badge accent">Five students · three distinct roles</span>
        </div>
        <div className="phase3-overview-grid">
          <article className="panel phase3-overview">
            <h3>Scenario</h3>
            <p>
              The university teacher chooses three different students from a team of five and
              assigns one student to each named presentation role. Two students may remain
              unassigned.
            </p>
            <strong>How many different role assignments are possible?</strong>
          </article>
          <article className="panel">
            <h3>Students</h3>
            <div className="phase3-chip-list">{calculation?.students.map((name) => <span className="phase3-chip" key={name}>{name}</span>)}</div>
            <h3 className="phase3-subheading">Presentation roles</h3>
            <div className="phase3-chip-list">{calculation?.roles.map((name) => <span className="phase3-chip role" key={name}>{name}</span>)}</div>
          </article>
        </div>
      </section>

      <section className="phase3-section">
        <div className="section-heading">
          <div><div className="eyebrow">B · Given information</div><h2>What is fixed?</h2></div>
        </div>
        <div className="phase3-facts">
          <article><span>Total students</span><strong>{calculation?.n ?? "—"}</strong></article>
          <article><span>Available roles</span><strong>{calculation?.r ?? "—"}</strong></article>
          <article><span>Repetition</span><strong>Not allowed</strong></article>
          <article><span>Order matters</span><strong>Yes</strong></article>
        </div>
      </section>

      <section className="phase3-section">
        <div className="section-heading">
          <div><div className="eyebrow">C · Mathematical explanation</div><h2>Count the ordered choices</h2></div>
          <span className="badge">Permutation</span>
        </div>
        <div className="phase3-math-panel">
          <div className="phase3-equation">nPᵣ = n! / (n − r)!</div>
          {calculation ? (
            <div className="phase3-calculation" aria-live="polite">
              {calculation.calculation_steps.map((step, index) => (
                index === calculation.calculation_steps.length - 1
                  ? <strong key={step}>{step} arrangements</strong>
                  : <span key={step}>{step}</span>
              ))}
            </div>
          ) : (
            <p className="muted">{loadingCalculation ? "Calculating with the Python service…" : "Enter valid names to calculate."}</p>
          )}
          <div className="phase3-why-grid">
            <article><h3>Permutation</h3><p>{lesson?.concepts.permutation}</p></article>
            <article><h3>Factorial</h3><p>{lesson?.concepts.factorial}</p></article>
            <article><h3>Order matters</h3><p>{lesson?.concepts.order_matters}</p></article>
            <article><h3>No repetition</h3><p>{lesson?.concepts.no_repetition}</p></article>
            <article><h3>Why not a combination?</h3><p>{lesson?.concepts.why_not_combination}</p></article>
          </div>
        </div>
      </section>

      <section className="phase3-section">
        <div className="section-heading">
          <div><div className="eyebrow">D · Interactive arrangement generator</div><h2>Explore the assignments</h2></div>
          <span className="badge accent">{assignments.length} generated</span>
        </div>
        <div className="phase3-editor panel">
          <div className="phase3-input-grid">
            <label>
              Student names <span>Separate names with commas</span>
              <textarea value={studentsText} onChange={(event) => {
                setStudentsText(event.target.value);
                setLoadingCalculation(true);
                setError("");
              }} aria-label="Student names, comma separated" rows={3} />
            </label>
            <label>
              Role names <span>Each role is a distinct position</span>
              <textarea value={rolesText} onChange={(event) => {
                setRolesText(event.target.value);
                setLoadingCalculation(true);
                setError("");
              }} aria-label="Role names, comma separated" rows={3} />
            </label>
          </div>
          {!namesAreValid && <p className="phase3-validation">Names must be non-empty and unique (case-insensitive).</p>}
          {namesAreValid && !enoughStudentsForRoles && <p className="phase3-validation">Provide at least one student for each role.</p>}
          <div className="phase3-actions">
            <button className="primary" onClick={() => void loadAssignments(false)} disabled={loadingAssignments || loadingCalculation || !inputNamesValid}>
              {loadingAssignments ? "Generating…" : "Generate all arrangements"}
            </button>
            <button className="secondary" onClick={() => void loadAssignments(true)} disabled={loadingAssignments || loadingCalculation || !inputNamesValid}>
              Random valid assignment
            </button>
            <button className="secondary" onClick={reset}>Reset to default</button>
            <span className="muted">{calculation ? `${calculation.result} possible arrangements` : "Waiting for valid input"}</span>
          </div>
          {randomAssignment && (
            <div className="phase3-random">
              <div><span className="eyebrow">Random valid assignment</span><strong>Assignment #{randomAssignment.number}</strong></div>
              <div className="phase3-mapping">
                {Object.entries(randomAssignment.mapping).map(([role, student]) => <span key={role}><b>{role}</b>{student}</span>)}
              </div>
            </div>
          )}
        </div>

        {assignments.length > 0 && (
          <div className="panel phase3-results">
            <div className="phase3-results-toolbar">
              <div><span className="eyebrow">Generated results</span><h3>{assignments.length} assignments</h3></div>
              <label>Search assignments <input value={search} onChange={(event) => { setSearch(event.target.value); setPage(0); }} placeholder="Role, student, or number" /></label>
              <label>Includes student <select value={studentFilter} onChange={(event) => { setStudentFilter(event.target.value); setPage(0); }}>
                <option value="">All students</option>
                {calculation?.students.map((student) => <option key={student} value={student}>{student}</option>)}
              </select></label>
            </div>
            {visibleAssignments.length ? (
              <div className="phase3-assignment-grid">
                {visibleAssignments.map(({ number, mapping }) => (
                  <article className="phase3-assignment" key={number}>
                    <span>Assignment {number}</span>
                    {Object.entries(mapping).map(([role, student]) => <div key={role}><b>{role}</b><strong>{student}</strong></div>)}
                  </article>
                ))}
              </div>
            ) : <div className="empty-filter">No assignments match these filters.</div>}
            <div className="pagination">
              <span>{filteredAssignments.length} matching · page {page + 1} of {pageCount}</span>
              <button className="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
              <button className="secondary" disabled={page + 1 >= pageCount} onClick={() => setPage(page + 1)}>Next</button>
            </div>
          </div>
        )}
      </section>

      <section className="phase3-section">
        <div className="section-heading">
          <div><div className="eyebrow">E · Mathematical interpretation</div><h2>Different roles mean different permutations</h2></div>
        </div>
        <div className="phase3-interpretation panel">
          <p>These assignments use the same three students, but swapping Introduction and Main Explanation changes the role-to-student mapping, so they count separately.</p>
          <div className="phase3-samples">
            {lesson?.sample_assignments.map((sample, index) => (
              <article key={index}><span>Sample {index + 1}</span>{Object.entries(sample).map(([role, student]) => <div key={role}><b>{role}</b><strong>{student}</strong></div>)}</article>
            ))}
          </div>
        </div>
      </section>

      <section className="phase3-section">
        <div className="section-heading">
          <div><div className="eyebrow">F · Connection with Artifact 1</div><h2>Partial assignments and S₅</h2></div>
        </div>
        <div className="phase3-interpretation panel">
          <p>{lesson?.concepts.artifact_1_connection}</p>
          <div className="phase3-group-connection">
            <strong>S₅ has 5! = 120 full permutations</strong>
            <span>Choosing and ordering three distinct students for the three roles gives 5P3 = 60 partial assignments.</span>
          </div>
        </div>
      </section>
    </main>
  );
}
