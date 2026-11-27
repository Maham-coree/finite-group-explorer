import { useEffect, useMemo, useState } from "react";
import { NavLink, Route, Routes, useNavigate } from "react-router-dom";
import {
  Atom, Calculator, ChevronRight, CircleDot, Grid3X3, Hexagon,
  LayoutDashboard, Network, RefreshCw, Shuffle, Sigma,
  Presentation,
} from "lucide-react";
import katex from "katex";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "./services/api";
import RealLifeProblemPage from "./pages/RealLifeProblemPage";

function MathText({ children }: { children: string }) {
  const html = katex.renderToString(children, { throwOnError: false, displayMode: false });
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

function PageHeader({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <header className="page-header">
      <div className="eyebrow">{eyebrow}</div>
      <h1>{title}</h1>
      <p>{description}</p>
    </header>
  );
}

function ErrorNotice({ error }: { error: string }) {
  return error ? <div className="error-notice">{error}</div> : null;
}

function distributionChart(data: Record<string, number> | undefined) {
  return Object.entries(data || {}).map(([order, count]) => ({ order: `ord ${order}`, count }));
}

function parseFactorInput(value: string): number[] {
  const tokens = value.split(",").map((token) => token.trim());
  if (!tokens.length || tokens.some((token) => !/^\d+$/.test(token))) {
    throw new Error("Enter positive integer factors separated by commas.");
  }
  const factors = tokens.map(Number);
  if (factors.some((factor) => !Number.isSafeInteger(factor) || factor < 1)) {
    throw new Error("Each group factor must be a positive integer.");
  }
  return factors;
}

function MappingView({ mapping }: { mapping: Record<string, number> }) {
  return (
    <div className="mapping-row">
      {Object.entries(mapping).map(([from, to]) => <span key={from}>{from}<b>→</b>{to}</span>)}
    </div>
  );
}

function Overview() {
  const navigate = useNavigate();
  const modules = [
    { path: "/cyclic", icon: CircleDot, title: "Cyclic groups", sub: "Zₙ", text: "Orders, generators, inverses, and modular traversal.", accent: "violet" },
    { path: "/abelian", icon: Grid3X3, title: "Finite abelian", sub: "Direct products", text: "Classification, invariant factors, and isomorphism.", accent: "cyan" },
    { path: "/permutations", icon: Shuffle, title: "Permutation groups", sub: "Sₙ & Aₙ", text: "Cycles, parity, composition, and permutation orders.", accent: "blue" },
    { path: "/dihedral", icon: Hexagon, title: "Dihedral groups", sub: "Dₙ", text: "Polygon symmetries, rotations, reflections, and center.", accent: "pink" },
    { path: "/cayley", icon: Calculator, title: "Cayley analyzer", sub: "Tables", text: "Operation tables, closure, identity, and properties.", accent: "green" },
    { path: "/real-life-problem", icon: Presentation, title: "Real-life permutations", sub: "Applications", text: "Assign presentation roles and explore all ordered arrangements.", accent: "cyan" },
  ];
  return (
    <main>
      <section className="hero">
        <div>
          <div className="eyebrow">Algebra II · Interactive laboratory</div>
          <h1>Finite Group<br /><span>Explorer</span></h1>
          <p>A verified computational workspace for exploring cyclic structures, abelian classifications, permutations, and polygon symmetries.</p>
          <button className="primary" onClick={() => navigate("/cyclic")}>Start exploring <ChevronRight size={17} /></button>
        </div>
        <div className="orbit" aria-label="Finite group visualization">
          <div className="orbit-ring ring-one" />
          <div className="orbit-ring ring-two" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <span key={deg} className="orbit-node" style={{ transform: `rotate(${deg}deg) translateX(118px) rotate(${-deg}deg)` }} />
          ))}
          <Atom size={62} />
        </div>
      </section>
      <section>
        <div className="section-heading"><div><div className="eyebrow">Exploration modules</div><h2>Choose a mathematical workspace</h2></div></div>
        <div className="module-grid">
          {modules.map(({ path, icon: Icon, title, sub, text, accent }) => (
            <button className={`module-card ${accent}`} key={path} onClick={() => navigate(path)}>
              <div className="module-icon"><Icon /></div>
              <span className="module-sub">{sub}</span>
              <h3>{title}</h3>
              <p>{text}</p>
              <span className="open-link">Open module <ChevronRight size={15} /></span>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}

function CyclicPage() {
  const [n, setN] = useState(12);
  const [selected, setSelected] = useState(5);
  const [a, setA] = useState(9);
  const [b, setB] = useState(5);
  const [data, setData] = useState<any>(null);
  const [operation, setOperation] = useState<any>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    api.cyclic(n).then((value) => {
      setData(value);
      setSelected((current) => current % n);
    }).catch((e) => setError(e.message));
  }, [n]);
  useEffect(() => { api.cyclicOperation(n, a, b).then(setOperation).catch((e) => setError(e.message)); }, [n, a, b]);
  const chart = distributionChart(data?.order_distribution);
  return (
    <main>
      <PageHeader eyebrow="Cyclic groups" title="Explore Zₙ" description="Inspect modular addition, element orders, inverses, and generators." />
      <ErrorNotice error={error} />
      <div className="toolbar">
        <label>Modulus n <input type="number" min="1" max="360" value={n} onChange={(e) => setN(Math.max(1, Number(e.target.value) || 1))} /></label>
        <div className="formula"><MathText>{`\\operatorname{ord}(a)=\\frac{n}{\\gcd(a,n)};\\quad \\#\\text{generators}=\\varphi(n)`}</MathText></div>
      </div>
      {data && (
        <div className="workspace-grid">
          <section className="panel span-7">
            <div className="panel-title"><div><span>Element ring</span><h3>Z<sub>{n}</sub></h3></div><span className="badge">{data.elements.length} elements</span></div>
            {n <= 24
              ? <div className="element-ring">{data.elements.map((element: number, index: number) => {
                const angle = (360 / data.elements.length) * index - 90;
                const style = { transform: `rotate(${angle}deg) translate(135px) rotate(${-angle}deg)` };
                return <button key={element} style={style} className={`ring-element ${selected === element ? "active" : ""}`} onClick={() => setSelected(element)}>{element}</button>;
              })}</div>
              : <div className="element-grid cyclic-element-grid">{data.elements.map((element: number) => <button key={element} className={selected === element ? "active" : ""} onClick={() => setSelected(element)}>{element}</button>)}</div>}
          </section>
          <section className="panel span-5">
            <div className="panel-title"><div><span>Selected element</span><h3>{selected}</h3></div><span className="badge accent">order {data.orders[String(selected)]}</span></div>
            <div className="stat-grid">
              <div><span>Inverse</span><strong>{data.inverse[String(selected)]}</strong></div>
              <div><span>Generator</span><strong>{data.generators.includes(selected) ? "Yes" : "No"}</strong></div>
              <div><span>Identity</span><strong>{data.identity}</strong></div>
              <div><span>φ({n})</span><strong>{data.totient}</strong></div>
            </div>
            <h4>Generators</h4>
            <div className="chip-row">{data.generators.map((g: number) => <button key={g} className={g === selected ? "chip active" : "chip"} onClick={() => setSelected(g)}>{g}</button>)}</div>
          </section>
          <section className="panel span-7">
            <div className="panel-title"><div><span>Modular addition</span><h3>Compute a + b mod {n}</h3></div></div>
            <div className="operation-controls">
              <input type="number" value={a} min={0} max={n - 1} onChange={(e) => setA(Number(e.target.value) % n)} />
              <span>+</span><input type="number" value={b} min={0} max={n - 1} onChange={(e) => setB(Number(e.target.value) % n)} />
              <span>mod {n} =</span><strong className="result">{operation?.result}</strong>
            </div>
          </section>
          <section className="panel span-5">
            <div className="panel-title"><div><span>Order distribution</span><h3>Element frequencies</h3></div></div>
            <div className="chart"><ResponsiveContainer width="100%" height="100%"><BarChart data={chart}><CartesianGrid strokeDasharray="3 3" stroke="#25324a" /><XAxis dataKey="order" stroke="#8290a8" /><YAxis stroke="#8290a8" /><Tooltip /><Bar dataKey="count" fill="#8b7cf6" radius={[4, 4, 0, 0]} /></BarChart></ResponsiveContainer></div>
          </section>
        </div>
      )}
    </main>
  );
}

function AbelianPage() {
  const [n, setN] = useState(72);
  const [classification, setClassification] = useState<any>(null);
  const [factorText, setFactorText] = useState("2,4");
  const [product, setProduct] = useState<any>(null);
  const [comparison, setComparison] = useState<any>(null);
  const [leftFactors, setLeftFactors] = useState("2,2");
  const [rightFactors, setRightFactors] = useState("4");
  const [comparing, setComparing] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => { api.abelianClassify(n).then(setClassification).catch((e) => setError(e.message)); }, [n]);
  useEffect(() => { api.abelianProduct([2, 4]).then(setProduct).catch(() => null); }, []);
  const classify = () => api.abelianClassify(n).then(setClassification).catch((e) => setError(e.message));
  const loadProduct = () => {
    setError("");
    setProduct(null);
    try {
      api.abelianProduct(parseFactorInput(factorText)).then(setProduct).catch((e) => setError(e.message));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid group factors.");
    }
  };
  const compare = () => {
    setError("");
    setComparing(true);
    setComparison(null);
    try {
      api.abelianCompare(parseFactorInput(leftFactors), parseFactorInput(rightFactors))
        .then(setComparison)
        .catch((e) => setError(e.message))
        .finally(() => setComparing(false));
    } catch (e) {
      setComparing(false);
      setError(e instanceof Error ? e.message : "Invalid group factors.");
    }
  };
  const orderDistribution = (group: any) => Object.entries(group?.order_distribution || {})
    .map(([order, count]) => `ord ${order}: ${count}`).join(" · ");
  const renderStructure = (group: any) => (
    <div className="structure-card">
      <b>{group.notation || `Z_${group.factors.join(" × Z_")}`}</b>
      <span>Order {group.order} · invariant factors: {group.invariant_factors.join(" × ")}</span>
      <span>Elementary divisors: {group.elementary_divisors.join(" × ") || "trivial group"}</span>
      <em>{orderDistribution(group)}</em>
    </div>
  );
  return (
    <main>
      <PageHeader eyebrow="Finite abelian groups" title="Direct products & classification" description="Decompose group order and compare invariant structures." />
      <ErrorNotice error={error} />
      <div className="toolbar">
        <label>Group order n <input type="number" min="1" max="10000" value={n} onChange={(e) => setN(Math.max(1, Number(e.target.value) || 1))} /></label>
        <button className="secondary" onClick={classify}>Classify</button>
      </div>
      {classification && (
        <div className="workspace-grid">
          <section className="panel span-7">
            <div className="panel-title"><div><span>Classification of order {n}</span><h3>{classification.count} non-isomorphic groups</h3></div></div>
            <div className="table-scroll">
              <table><thead><tr><th>Invariant factors</th><th>Elementary divisors</th><th>Notation</th></tr></thead><tbody>
                {classification.types.map((item: any, i: number) => <tr key={i}><td>{item.invariant_factors.join(" | ")}</td><td>{item.elementary_divisors.join(" × ")}</td><td>{item.notation}</td></tr>)}
              </tbody></table>
            </div>
          </section>
          <section className="panel span-5">
            <div className="panel-title"><div><span>Direct product explorer</span><h3>Construction</h3></div></div>
            <div className="inline-form"><input value={factorText} onChange={(e) => setFactorText(e.target.value)} placeholder="2,4" /><button className="secondary" onClick={loadProduct}>Build</button></div>
            {product && <><div className="stat-grid"><div><span>Notation</span><strong>{product.notation}</strong></div><div><span>Order</span><strong>{product.order}</strong></div></div><h4>Element order distribution</h4><div className="chip-row">{Object.entries(product.order_distribution).map(([order, count]) => <span className="chip" key={order}>ord {order}: {String(count)}</span>)}</div></>}
          </section>
          <section className="panel span-12">
            <div className="panel-title"><div><span>Comparison mode</span><h3>Compare direct products</h3></div><span className="badge">Canonical structure test</span></div>
            <div className="comparison-inputs">
              <label>First group factors<input value={leftFactors} onChange={(e) => setLeftFactors(e.target.value)} aria-label="First group factors, comma separated" /></label>
              <label>Second group factors<input value={rightFactors} onChange={(e) => setRightFactors(e.target.value)} aria-label="Second group factors, comma separated" /></label>
              <button className="secondary" onClick={compare} disabled={comparing}>{comparing ? "Comparing…" : "Compare groups"}</button>
            </div>
            {comparison && <div className="comparison">
              {renderStructure(comparison.left)}
              <div className={`verdict ${comparison.isomorphic ? "yes" : "no"}`}>
                {comparison.isomorphic ? "Isomorphic" : "Not isomorphic"}
                <small>{comparison.same_order ? "Same order" : "Different orders"}</small>
              </div>
              {renderStructure(comparison.right)}
            </div>}
            <p className="comparison-explanation">
              {comparison && !comparison.isomorphic
                ? `Equal group order alone is not enough: these canonical invariant-factor decompositions differ. ${comparison.order_note}`
                : comparison?.order_note || "Finite abelian isomorphism is determined by the canonical invariant factors (equivalently, elementary divisors)."}
            </p>
          </section>
        </div>
      )}
    </main>
  );
}

function PermutationPage() {
  const [n, setN] = useState(4);
  const [alternating, setAlternating] = useState(false);
  const [text, setText] = useState("2,1,4,3");
  const [analyzed, setAnalyzed] = useState<any>(null);
  const [compositionLeft, setCompositionLeft] = useState("2,3,1");
  const [compositionRight, setCompositionRight] = useState("1,3,2");
  const [composition, setComposition] = useState<any>(null);
  const [group, setGroup] = useState<any>(null);
  const [examples, setExamples] = useState<any>(null);
  const [parityFilter, setParityFilter] = useState("all");
  const [orderFilter, setOrderFilter] = useState("all");
  const [cycleTypeFilter, setCycleTypeFilter] = useState("all");
  const [page, setPage] = useState(0);
  const [loadingGroup, setLoadingGroup] = useState(true);
  const [loadingComposition, setLoadingComposition] = useState(false);
  const [error, setError] = useState("");
  const pageSize = 15;
  useEffect(() => {
    setLoadingGroup(true);
    api.symmetric(n, alternating)
      .then(setGroup)
      .catch((e) => setError(e.message))
      .finally(() => setLoadingGroup(false));
  }, [n, alternating]);
  useEffect(() => {
    api.permutationExamples().then(setExamples).catch((e) => setError(e.message));
  }, []);
  const allGroup = examples?.groups?.[String(n)];
  const cycleSummaries = useMemo(() => {
    const grouped = new Map<string, { type: string; count: number; even: number; odd: number; orderCounts: Record<string, number> }>();
    for (const item of examples?.groups?.["4"]?.elements || []) {
      const type = item.cycle_type.join(" + ");
      const summary: { type: string; count: number; even: number; odd: number; orderCounts: Record<string, number> } =
        grouped.get(type) || { type, count: 0, even: 0, odd: 0, orderCounts: {} };
      summary.count += 1;
      if (item.parity.even) summary.even += 1;
      else summary.odd += 1;
      summary.orderCounts[String(item.order)] = (summary.orderCounts[String(item.order)] || 0) + 1;
      grouped.set(type, summary);
    }
    return [...grouped.values()];
  }, [examples]);
  const filteredElements = useMemo(() => {
    return (group?.elements || []).filter((item: any) => {
      if (parityFilter === "even" && !item.parity.even) return false;
      if (parityFilter === "odd" && !item.parity.odd) return false;
      if (orderFilter !== "all" && String(item.order) !== orderFilter) return false;
      if (cycleTypeFilter !== "all" && item.cycle_type.join(",") !== cycleTypeFilter) return false;
      return true;
    });
  }, [group, parityFilter, orderFilter, cycleTypeFilter]);
  const pageCount = Math.max(1, Math.ceil(filteredElements.length / pageSize));
  const visibleElements = filteredElements.slice(page * pageSize, (page + 1) * pageSize);
  useEffect(() => setPage(0), [n, alternating, parityFilter, orderFilter, cycleTypeFilter]);
  const runAnalyze = () => {
    setError("");
    const permutation = text.split(",").map((v) => Number(v.trim()));
    api.permutationAnalyze(permutation).then(setAnalyzed).catch((e) => setError(e.message));
  };
  const runComposition = () => {
    setError("");
    const parse = (value: string) => value.split(",").map((v) => Number(v.trim()));
    setLoadingComposition(true);
    api.permutationCompose(parse(compositionLeft), parse(compositionRight))
      .then(setComposition)
      .catch((e) => setError(e.message))
      .finally(() => setLoadingComposition(false));
  };
  const exampleS3 = examples?.groups?.["3"];
  const exampleS5 = examples?.groups?.["5"];
  const orderSix = examples?.order_six;
  return (
    <main>
      <PageHeader eyebrow="Permutation groups" title="Explore Sₙ and Aₙ" description="Analyze mappings, cycle decomposition, parity, and element orders." />
      <ErrorNotice error={error} />
      <div className="toolbar">
        <label>Degree <select value={n} onChange={(e) => setN(Number(e.target.value))}><option value={3}>S₃</option><option value={4}>S₄</option><option value={5}>S₅</option></select></label>
        <label className="toggle"><input type="checkbox" checked={alternating} onChange={(e) => setAlternating(e.target.checked)} /> Alternating group Aₙ</label>
      </div>
      <div className="workspace-grid">
        <section className="panel span-5">
          <div className="panel-title"><div><span>Permutation input</span><h3>One-line notation</h3></div></div>
          <div className="inline-form"><input value={text} onChange={(e) => setText(e.target.value)} placeholder="2,1,4,3" aria-label="Permutation in one-line notation" /><button className="secondary" onClick={runAnalyze}>Analyze</button></div>
          {analyzed ? <div className="analysis"><MappingView mapping={analyzed.mapping} /><div className="stat-grid"><div><span>Cycle decomposition</span><strong>{analyzed.cycle_notation}</strong></div><div><span>Order</span><strong>{analyzed.order}</strong></div><div><span>Parity</span><strong>{analyzed.parity.even ? "Even" : "Odd"}</strong></div><div><span>Sign</span><strong>{analyzed.parity.sign}</strong></div></div></div> : <p className="muted">Enter the image of 1, 2, …, n.</p>}
        </section>
        <section className="panel span-7">
          <div className="panel-title"><div><span>{group?.name || "Symmetric group"}</span><h3>{group?.count ?? "…"} elements</h3></div><span className="badge accent">|S<sub>{n}</sub>| = {allGroup?.count ?? "…"}</span></div>
          {allGroup && <div className="permutation-summary">
            <span>Total <b>{allGroup.count}</b></span><span>Even <b>{allGroup.elements.filter((item: any) => item.parity.even).length}</b></span><span>Odd <b>{allGroup.elements.filter((item: any) => item.parity.odd).length}</b></span>
          </div>}
          <div className="filter-row">
            <label>Parity<select value={parityFilter} onChange={(e) => setParityFilter(e.target.value)}><option value="all">All</option><option value="even">Even</option><option value="odd">Odd</option></select></label>
            <label>Order<select value={orderFilter} onChange={(e) => setOrderFilter(e.target.value)}><option value="all">All orders</option>{[...new Set((group?.elements || []).map((item: any) => String(item.order)))].sort((a: any, b: any) => Number(a) - Number(b)).map((order: any) => <option value={order} key={order}>{order}</option>)}</select></label>
            <label>Cycle type<select value={cycleTypeFilter} onChange={(e) => setCycleTypeFilter(e.target.value)}><option value="all">All cycle types</option>{[...new Set((group?.elements || []).map((item: any) => item.cycle_type.join(",")))].map((type: any) => <option value={type} key={type}>{type.replaceAll(",", " + ")}</option>)}</select></label>
          </div>
          {loadingGroup ? <p className="muted">Loading {alternating ? "A" : "S"}<sub>{n}</sub> elements…</p> : (
            <>
              {filteredElements.length
                ? <div className="permutation-list">{visibleElements.map((item: any, i: number) => <div className={item.parity.even ? "permutation even" : "permutation odd"} key={`${item.permutation.join("")}-${i}`}><strong>{item.cycle_notation}</strong><span>mapping [{item.permutation.join(", ")}] · ord {item.order} · {item.parity.even ? "even" : "odd"}</span></div>)}</div>
                : <div className="empty-filter">No permutations match these filters. <button className="text-button" onClick={() => { setParityFilter("all"); setOrderFilter("all"); setCycleTypeFilter("all"); }}>Clear filters</button></div>}
              <div className="pagination"><span>{filteredElements.length} matching · page {page + 1} of {pageCount}</span><button className="secondary" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button><button className="secondary" disabled={page + 1 >= pageCount} onClick={() => setPage(page + 1)}>Next</button></div>
            </>
          )}
        </section>
        <section className="panel span-12 composition-panel">
          <div className="panel-title"><div><span>Permutation composition</span><h3>Compose σ ∘ τ</h3></div><span className="badge">Backend computation</span></div>
          <p className="muted">Convention: <MathText>{`(\\sigma\\circ\\tau)(x)=\\sigma(\\tau(x))`}</MathText> — apply τ first, then σ. Enter both permutations in one-line notation, using the same set.</p>
          <div className="composition-input-grid">
            <label>σ (left)<input value={compositionLeft} onChange={(e) => setCompositionLeft(e.target.value)} aria-label="Left permutation sigma" /><small>Comma-separated images, e.g. 2,3,1</small></label>
            <label>τ (right)<input value={compositionRight} onChange={(e) => setCompositionRight(e.target.value)} aria-label="Right permutation tau" /><small>Comma-separated images, e.g. 1,3,2</small></label>
            <button className="secondary" onClick={runComposition} disabled={loadingComposition}>{loadingComposition ? "Composing…" : "Compute σ ∘ τ"}</button>
          </div>
          {composition && <div className="composition-result">
            {[["σ", composition.left], ["τ", composition.right], ["σ ∘ τ", composition.result]].map(([label, details]: any) => <div className="composition-permutation" key={label}>
              <span>{label}</span><strong>{details.cycle_notation}</strong><MappingView mapping={details.mapping} />
              <small>Order {details.order} · {details.parity.even ? "even" : "odd"} parity</small>
            </div>)}
            <div className="composition-steps"><h4>Pointwise composition steps</h4>{composition.steps.map((step: any) => <span key={step.input}>{step.input} →<b>{step.right_image}</b> via τ →<b>{step.left_image}</b> via σ</span>)}</div>
          </div>}
        </section>
        <section className="panel span-12 worked-examples">
          <div className="panel-title"><div><span>Worked examples · backend-generated</span><h3>S₃, S₄, and S₅</h3></div></div>
          {!examples ? <p className="muted">Loading worked examples…</p> : <div className="examples-grid">
            <article><span className="eyebrow">S₃</span><h4>All six elements</h4><p>{examples.structure_notes.S_3}</p><div className="example-element-list">{exampleS3.elements.map((item: any) => <div key={item.permutation.join("")}><b>{item.cycle_notation}</b><span>order {item.order} · {item.parity.even ? "even" : "odd"}</span></div>)}</div></article>
            <article><span className="eyebrow">S₄ / A₄</span><h4>Cycle types and parity</h4><p>{examples.structure_notes.S_4}</p><div className="cycle-summary">{cycleSummaries.map((item) => <div key={item.type}><b>{item.type}</b><span>{item.count} elements · {item.even} even / {item.odd} odd</span></div>)}</div></article>
            <article><span className="eyebrow">S₅</span><h4>Parity split</h4><p>{examples.structure_notes.S_5}</p><div className="example-stat-row"><span>Total <b>{exampleS5.count}</b></span><span>Even <b>{exampleS5.elements.filter((item: any) => item.parity.even).length}</b></span><span>Odd <b>{exampleS5.elements.filter((item: any) => item.parity.odd).length}</b></span></div><button className="text-button" onClick={() => { setN(5); setAlternating(false); }}>Browse S₅ with filters</button></article>
            <article className="order-six-example"><span className="eyebrow">Worked permutation</span><h4>Order 6 in S₅</h4><strong>{orderSix.cycle_notation}</strong><MappingView mapping={orderSix.mapping} /><span>Cycle lengths: {orderSix.cycle_lengths.join(" and ")}</span><span>ord = lcm({orderSix.cycle_lengths.join(", ")}) = {orderSix.order}</span><span>Parity: {orderSix.parity.even ? "even" : "odd"}. {orderSix.parity_explanation}</span></article>
          </div>}
        </section>
      </div>
    </main>
  );
}

function DihedralPage() {
  const [n, setN] = useState(6);
  const [selected, setSelected] = useState("r0");
  const [data, setData] = useState<any>(null);
  const [vertexAction, setVertexAction] = useState<number[]>([]);
  const [error, setError] = useState("");
  useEffect(() => { api.dihedral(n).then((value) => { setData(value); setSelected("r0"); }).catch((e) => setError(e.message)); }, [n]);
  useEffect(() => {
    api.dihedralVertexAction(n, selected)
      .then((value) => setVertexAction(value.vertex_images))
      .catch((e) => setError(e.message));
  }, [n, selected]);
  const isReflection = selected.startsWith("s");
  const k = Number(selected.slice(1));
  const vertices = useMemo(() => Array.from({ length: n }, (_, i) => {
    const angle = (2 * Math.PI * i) / n - Math.PI / 2;
    return { x: 150 + 105 * Math.cos(angle), y: 150 + 105 * Math.sin(angle) };
  }), [n]);
  const points = vertices.map((point) => `${point.x},${point.y}`).join(" ");
  const selectedImage = vertexAction[0];
  const imagePoint = vertices[selectedImage];
  return (
    <main>
      <PageHeader eyebrow="Dihedral groups" title="Regular polygon symmetries" description="Apply rotations and reflections to a regular n-gon." />
      <ErrorNotice error={error} />
      <div className="toolbar">
        <label>Polygon n <input type="number" min="3" max="24" value={n} onChange={(e) => setN(Math.max(3, Math.min(24, Number(e.target.value) || 3)))} /></label>
        <div className="formula"><MathText>{`|D_n|=2n`}</MathText></div>
      </div>
      {data && (
        <div className="workspace-grid">
          <section className="panel span-7 polygon-panel">
            <div className="panel-title"><div><span>Symmetry visualization</span><h3>D<sub>{n}</sub> polygon</h3></div><span className="badge accent">{selected}</span></div>
            <svg viewBox="0 0 300 300" className="polygon"><polygon points={points} />{vertices.map((point, index) => <circle key={index} cx={point.x} cy={point.y} r={index === selectedImage ? 8 : index === 0 ? 6 : 3.5} className={index === selectedImage ? "image-vertex" : index === 0 ? "source-vertex" : "ordinary-vertex"} />)}{imagePoint && <line x1="150" y1="150" x2={imagePoint.x} y2={imagePoint.y} className="image-ray" />}<text x="150" y="24" textAnchor="middle">0 → {selectedImage}</text></svg>
            <div className="symmetry-controls"><button onClick={() => setSelected(`r${(k + 1) % n}`)}>Rotate +1</button><button onClick={() => setSelected(`s${k % n}`)}>Reflect</button><button onClick={() => setSelected("r0")}><RefreshCw size={15} /> Identity</button></div>
            <p className="muted">Vertex 0 maps to vertex {selectedImage ?? "…"} under {selected}. The backend supplies this action using r<sub>k</sub>(i)=i+k and s<sub>k</sub>(i)=−i−k (mod n).</p>
          </section>
          <section className="panel span-5">
            <div className="panel-title"><div><span>Group elements</span><h3>Select an element</h3></div></div>
            <div className="element-grid">{data.elements.map((element: string) => <button key={element} className={selected === element ? "active" : ""} onClick={() => setSelected(element)}><span>{element}</span><small>ord {data.orders[element]}</small></button>)}</div>
            <div className="stat-grid"><div><span>Type</span><strong>{isReflection ? "Reflection" : "Rotation"}</strong></div><div><span>Inverse</span><strong>{data.inverses[selected]}</strong></div><div><span>Center</span><strong>{data.center.join(", ")}</strong></div><div><span>Order</span><strong>2n = {data.order}</strong></div></div>
          </section>
        </div>
      )}
    </main>
  );
}

function CayleyPage() {
  const [groupType, setGroupType] = useState<"cyclic" | "abelian" | "dihedral" | "permutation">("cyclic");
  const [parameter, setParameter] = useState(6);
  const [factors, setFactors] = useState("2,3");
  const [data, setData] = useState<any>(null);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  const [selectedColumn, setSelectedColumn] = useState<number | null>(null);
  const [selectedCell, setSelectedCell] = useState<{ row: number; column: number; value: any } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const generate = () => {
    setError("");
    setData(null);
    let parsed: number[] | undefined;
    try {
      if (groupType === "abelian") parsed = parseFactorInput(factors);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid group factors.");
      return;
    }
    setLoading(true);
    api.cayley(groupType, parameter, parsed)
      .then((value) => {
        setData(value);
        setSelectedRow(0);
        setSelectedColumn(null);
        setSelectedCell(null);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };
  useEffect(() => { generate(); }, []);
  const labelAt = (value: any) => {
    const index = data?.elements.findIndex((element: any) => JSON.stringify(element) === JSON.stringify(value)) ?? -1;
    return index >= 0 ? data.labels[index] : String(value);
  };
  const indexAt = (value: any) => data?.elements.findIndex((element: any) => JSON.stringify(element) === JSON.stringify(value)) ?? -1;
  const identityIndex = data ? indexAt(data.identity) : -1;
  const resultIndex = selectedCell ? indexAt(selectedCell.value) : -1;
  return (
    <main>
      <PageHeader eyebrow="Cayley table analyzer" title="Group operation table" description="Verify closure, identity, inverses, and element orders." />
      <ErrorNotice error={error} />
      <div className="toolbar">
        <label>Group type <select value={groupType} onChange={(e) => {
          const next = e.target.value as typeof groupType;
          setGroupType(next);
          setParameter(next === "permutation" ? 3 : 6);
        }}><option value="cyclic">Cyclic Zₙ</option><option value="abelian">Abelian product</option><option value="dihedral">Dihedral Dₙ</option><option value="permutation">Permutation Sₙ</option></select></label>
        {groupType === "permutation"
          ? <label>Degree <select value={parameter} onChange={(e) => setParameter(Number(e.target.value))}><option value={3}>S₃</option><option value={4}>S₄</option></select></label>
          : <label>Parameter n <input type="number" min="1" max={groupType === "cyclic" || groupType === "abelian" ? 144 : 24} value={parameter} onChange={(e) => setParameter(Number(e.target.value) || 1)} /></label>}
        {groupType === "abelian" && <label>Factors <input value={factors} onChange={(e) => setFactors(e.target.value)} /></label>}
        <button className="secondary" onClick={generate} disabled={loading}>{loading ? "Generating…" : "Generate table"}</button>
      </div>
      {groupType === "permutation" && <p className="muted convention-note">Permutation entry (σ, τ) is σ ∘ τ: apply τ first, then σ.</p>}
      {loading && !data && <div className="panel muted">Generating operation table…</div>}
      {data && (
        <div className="workspace-grid">
          <section className="panel span-9">
            <div className="panel-title"><div><span>{data.name}</span><h3>Cayley table</h3></div><div className="property-row"><span className={data.closed ? "ok" : "bad"}>{data.closed ? "Closed" : "Not closed"}</span><span className={data.identity_property ? "ok" : "bad"}>Identity</span><span className={data.inverse_property ? "ok" : "bad"}>Inverses</span></div></div>
            <div className="table-scroll cayley-scroll"><table className="cayley"><thead><tr><th>·</th>{data.elements.map((element: any, i: number) => <th key={i} className={`${i === identityIndex ? "identity-header" : ""} ${i === selectedColumn ? "selected-header" : ""}`} onClick={() => setSelectedColumn(i)}>{labelAt(element)}</th>)}</tr></thead><tbody>{data.elements.map((row: any, i: number) => <tr key={i}><th className={`${i === identityIndex ? "identity-header" : ""} ${i === selectedRow ? "selected-header" : ""}`} onClick={() => setSelectedRow(i)}>{labelAt(row)}</th>{data.table[i].map((cell: any, j: number) => <td key={j} className={`${JSON.stringify(cell) === JSON.stringify(data.identity) ? "identity-cell" : ""} ${i === selectedRow || j === selectedColumn ? "selected-cell" : ""} ${selectedCell?.row === i && selectedCell?.column === j ? "chosen-cell" : ""}`} onClick={() => { setSelectedRow(i); setSelectedColumn(j); setSelectedCell({ row: i, column: j, value: cell }); }}>{labelAt(cell)}</td>)}</tr>)}</tbody></table></div>
          </section>
          <section className="panel span-3">
            <div className="panel-title"><div><span>Selected operation</span><h3>{selectedCell ? `${labelAt(data.elements[selectedCell.row])} · ${labelAt(data.elements[selectedCell.column])}` : "Choose a cell"}</h3></div></div>
            {selectedCell ? <><div className="operation-result"><span>Product</span><strong>{labelAt(selectedCell.value)}</strong></div><div className="stat-grid"><div><span>Row element order</span><strong>{data.element_orders[selectedCell.row]}</strong></div><div><span>Column element order</span><strong>{data.element_orders[selectedCell.column]}</strong></div><div><span>Result element order</span><strong>{resultIndex >= 0 ? data.element_orders[resultIndex] : "—"}</strong></div><div><span>Row inverse</span><strong>{labelAt(data.element_inverses[selectedCell.row])}</strong></div></div></> : <p className="muted">Select a row, column, or product to inspect the operation.</p>}
            <div className="stat-grid cayley-properties"><div><span>Identity</span><strong>{labelAt(data.identity)}</strong></div><div><span>Group order</span><strong>{data.elements.length}</strong></div></div>
            <h4>Order distribution</h4><div className="chip-row">{Object.entries(data.order_distribution).map(([order, count]) => <span className="chip" key={order}>ord {order}: {String(count)}</span>)}</div>
          </section>
        </div>
      )}
    </main>
  );
}

export default function App() {
  const nav = [
    { path: "/", icon: LayoutDashboard, label: "Overview" },
    { path: "/cyclic", icon: CircleDot, label: "Cyclic" },
    { path: "/abelian", icon: Grid3X3, label: "Abelian" },
    { path: "/permutations", icon: Shuffle, label: "Permutations" },
    { path: "/dihedral", icon: Hexagon, label: "Dihedral" },
    { path: "/cayley", icon: Calculator, label: "Cayley Table" },
    { path: "/real-life-problem", icon: Presentation, label: "Real-life" },
  ];
  return (
    <div className="app-shell">
      <aside>
        <div className="brand"><div className="brand-mark"><Sigma /></div><div><strong>Group Lab</strong><span>Finite structures</span></div></div>
        <nav>{nav.map(({ path, icon: Icon, label }) => <NavLink key={path} to={path} end={path === "/"}><Icon size={18} /><span>{label}</span></NavLink>)}</nav>
        <div className="side-status"><span className="status-dot" /> Backend ready</div>
      </aside>
      <div className="content">
        <div className="topbar"><div>Finite Group Explorer</div><Network size={17} /><span>API service</span></div>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/cyclic" element={<CyclicPage />} />
          <Route path="/abelian" element={<AbelianPage />} />
          <Route path="/permutations" element={<PermutationPage />} />
          <Route path="/dihedral" element={<DihedralPage />} />
          <Route path="/cayley" element={<CayleyPage />} />
          <Route path="/real-life-problem" element={<RealLifeProblemPage />} />
        </Routes>
      </div>
    </div>
  );
}
