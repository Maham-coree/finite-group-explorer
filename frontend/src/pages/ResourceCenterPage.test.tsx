import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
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
});
