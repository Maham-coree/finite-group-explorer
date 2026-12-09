import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import { learningModules } from "../content/learningModules";
import { pdfNotes } from "../content/resources";
import LearningModulePage from "./LearningModulePage";
import ResourceCenterPage from "./ResourceCenterPage";

describe("ResourceCenterPage", () => {
  it("provides searchable notes and all five topic formula sheets", () => {
    render(
      <MemoryRouter initialEntries={["/resources"]}>
        <ResourceCenterPage />
      </MemoryRouter>,
    );

    for (const topic of ["Group fundamentals", "Cyclic groups", "Abelian groups", "Permutation groups", "Dihedral groups"]) {
      expect(screen.getByRole("heading", { name: topic })).toBeInTheDocument();
    }

    expect(screen.getAllByRole("link", { name: /Group Theory Fundamentals/ }).some(
      (link) => link.getAttribute("href") === "/resources/pdfs/group-fundamentals.pdf",
    )).toBe(true);
    expect(screen.getAllByRole("link", { name: /Quick Formula and Revision Sheet/ }).some(
      (link) => link.getAttribute("href") === "/resources/pdfs/group-theory-formula-sheet.pdf",
    )).toBe(true);

    fireEvent.change(screen.getByRole("searchbox", { name: "Search learning resources" }), {
      target: { value: "generate" },
    });
    expect(screen.getByText(/Cyclic Groups learning module/)).toBeInTheDocument();
    expect(screen.queryByText(/Dihedral Groups learning module/)).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole("searchbox", { name: "Search learning resources" }), {
      target: { value: "not found" },
    });
    expect(screen.getByRole("status")).toHaveTextContent("No resources match those filters");
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(screen.getByText(/Cyclic Groups learning module/)).toBeInTheDocument();
  });

  it("uses native links to the matching formula sheets", () => {
    render(
      <MemoryRouter initialEntries={["/resources"]}>
        <ResourceCenterPage />
      </MemoryRouter>,
    );

    for (const [topic, label] of [
      ["fundamentals", "Group fundamentals"],
      ["cyclic", "Cyclic groups"],
      ["abelian", "Abelian groups"],
      ["permutations", "Permutation groups"],
      ["dihedral", "Dihedral groups"],
    ]) {
      const link = screen.getByRole("link", { name: new RegExp(`${label} quick sheet`) });
      expect(link.tagName).toBe("A");
      expect(link).toHaveAttribute("href", `#formula-${topic}`);
      expect(document.getElementById(`formula-${topic}`)).toBeInTheDocument();
    }
  });

  it("does not render empty or placeholder destinations for resource results", () => {
    render(
      <MemoryRouter initialEntries={["/resources"]}>
        <ResourceCenterPage />
      </MemoryRouter>,
    );

    for (const link of document.querySelectorAll<HTMLAnchorElement>(".resource-result")) {
      expect(link.getAttribute("href")).toBeTruthy();
      expect(link.getAttribute("href")).not.toBe("#");
    }
  });

  it.each(learningModules)("opens the %s lesson from its resource link", (module) => {
    render(
      <MemoryRouter initialEntries={["/resources"]}>
        <Routes>
          <Route path="/resources" element={<ResourceCenterPage />} />
          <Route path="/learn/:slug" element={<LearningModulePage />} />
        </Routes>
      </MemoryRouter>,
    );

    const link = screen.getByRole("link", { name: new RegExp(`${module.title} learning module`) });
    expect(link).toHaveAttribute("href", `/learn/${module.slug}`);
    fireEvent.click(link);
    expect(screen.getByRole("heading", { name: module.title })).toBeInTheDocument();
  });

  it("preserves the existing PDF download destinations", () => {
    render(
      <MemoryRouter initialEntries={["/resources"]}>
        <ResourceCenterPage />
      </MemoryRouter>,
    );

    for (const note of pdfNotes) {
      const noteLink = screen.getAllByRole("link").find((link) => link.getAttribute("href") === note.href);
      expect(noteLink).toHaveAttribute("download");
    }
    expect(screen.getByRole("link", { name: /Quick Formula and Revision Sheet/ }))
      .toHaveAttribute("download");
  });
});
