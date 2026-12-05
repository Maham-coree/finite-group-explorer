import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import LearningModulePage from "./LearningModulePage";

const moduleCases = [
  ["cyclic", "Cyclic Groups", "/resources/pdfs/cyclic-groups.pdf", "Cyclic Groups (Abstract Algebra)"],
  ["abelian", "Finite Abelian Groups", "/resources/pdfs/abelian-groups.pdf", "Group Theory | Examples Of Group & Abelian Group | Discrete Mathematics"],
  ["permutations", "Permutation Groups", "/resources/pdfs/permutation-groups.pdf", "Symmetric Groups (Abstract Algebra)"],
  ["dihedral", "Dihedral Groups", "/resources/pdfs/dihedral-groups.pdf", "Dihedral Group (Abstract Algebra)"],
  ["cayley", "Cayley Tables", "/resources/pdfs/cayley-tables.pdf", "Group Multiplication Tables | Cayley Tables (Abstract Algebra)"],
];

describe("learning module resources", () => {
  it.each(moduleCases)("connects %s to its video, notes, and existing practice", (slug, title, pdfHref, videoTitle) => {
    render(
      <MemoryRouter initialEntries={[`/learn/${slug}`]}>
        <Routes>
          <Route path="/learn/:slug" element={<LearningModulePage />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: title })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Watch a related lesson/ })).toHaveAttribute(
      "href",
      expect.stringContaining("/videos?topic="),
    );
    expect(screen.getByRole("link", { name: /Watch a related lesson/ })).toHaveTextContent(videoTitle);
    expect(screen.getByRole("link", { name: /Download topic notes/ })).toHaveAttribute("href", pdfHref);
    expect(screen.getAllByRole("link", { name: /Practice this module/ }).some(
      (link) => link.getAttribute("href") === `/practice?module=${slug}`,
    )).toBe(true);
    expect(screen.getByText("9 guided exercises with hints and solutions")).toBeInTheDocument();
  });
});
