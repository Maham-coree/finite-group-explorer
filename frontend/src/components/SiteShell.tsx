import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { ChevronDown, Menu, Moon, Sigma, Sun, X } from "lucide-react";

const explorerLinks = [
  { to: "/cyclic", label: "Cyclic groups", symbol: "Zₙ" },
  { to: "/abelian", label: "Finite abelian groups", symbol: "Products" },
  { to: "/permutations", label: "Permutation groups", symbol: "Sₙ, Aₙ" },
  { to: "/dihedral", label: "Dihedral groups", symbol: "Dₙ" },
  { to: "/cayley", label: "Cayley tables", symbol: "Operations" },
  { to: "/real-life-problem", label: "Real-life permutations", symbol: "Applications" },
];

export default function SiteShell({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="site-app">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <div className="site-header-inner">
          <Link className="site-brand" to="/" aria-label="Finite Group Explorer home">
            <span className="site-brand-mark"><Sigma size={23} strokeWidth={2.2} /></span>
            <span><strong>Finite Group Explorer</strong><small>Abstract algebra, made tangible</small></span>
          </Link>
          <button
            className="mobile-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <nav id="primary-navigation" className={`site-nav ${menuOpen ? "is-open" : ""}`} aria-label="Primary navigation">
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/learn">Learn</NavLink>
            <NavLink to="/practice">Practice</NavLink>
            <NavLink to="/tutor">AI Tutor</NavLink>
            <details className="explore-menu">
              <summary>Explore <ChevronDown size={14} /></summary>
              <div className="explore-menu-popover">
                {explorerLinks.map(({ to, label, symbol }) => (
                  <NavLink key={to} to={to} onClick={(event) => {
                    event.currentTarget.closest("details")?.removeAttribute("open");
                  }}>
                    <span>{label}</span><small>{symbol}</small>
                  </NavLink>
                ))}
              </div>
            </details>
            <details className="explore-menu resource-menu">
              <summary>Resources <ChevronDown size={14} /></summary>
              <div className="explore-menu-popover">
                {[
                  { to: "/resources", label: "Resource Center", symbol: "Notes + formulas" },
                  { to: "/videos", label: "Video library", symbol: "YouTube lessons" },
                ].map(({ to, label, symbol }) => (
                  <NavLink key={to} to={to} onClick={(event) => {
                    event.currentTarget.closest("details")?.removeAttribute("open");
                  }}>
                    <span>{label}</span><small>{symbol}</small>
                  </NavLink>
                ))}
              </div>
            </details>
            <NavLink to="/about">About</NavLink>
          </nav>
          <button
            className="theme-toggle"
            type="button"
            onClick={() => setTheme((current) => current === "dark" ? "light" : "dark")}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
            <span>{theme === "dark" ? "Light" : "Dark"}</span>
          </button>
        </div>
      </header>
      <div id="main-content" className="site-content">{children}</div>
      <footer className="site-footer">
        <div className="site-footer-inner">
          <Link className="site-footer-brand" to="/">
            <span className="site-brand-mark"><Sigma size={19} /></span>
            <span><strong>Finite Group Explorer</strong><small>Learn · explore · understand</small></span>
          </Link>
          <p>An interactive Algebra II learning laboratory for finite groups and their symmetries.</p>
          <nav aria-label="Footer navigation">
            <Link to="/about">About the project</Link>
            <a href="/#explorers">Explore modules</a>
            <Link to="/resources">Resource Center</Link>
            <Link to="/videos">Video library</Link>
            <Link to="/cyclic">Start exploring</Link>
          </nav>
        </div>
        <div className="site-footer-bottom">Built for mathematical curiosity. Calculations are powered by the project’s Python engine.</div>
      </footer>
    </div>
  );
}
