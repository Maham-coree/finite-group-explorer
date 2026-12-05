import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it } from "vitest";
import VideoLibraryPage from "./VideoLibraryPage";

describe("VideoLibraryPage", () => {
  it("filters by topic and search and offers inline playback with a YouTube fallback", () => {
    render(
      <MemoryRouter initialEntries={["/videos?topic=cyclic"]}>
        <VideoLibraryPage />
      </MemoryRouter>,
    );

    expect(screen.getByRole("heading", { name: "Cyclic Groups (Abstract Algebra)" })).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "Dihedral Group (Abstract Algebra)" })).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole("searchbox", { name: "Search videos" }), { target: { value: "not found" } });
    expect(screen.getByRole("status")).toHaveTextContent("No videos match those filters");
    fireEvent.change(screen.getByRole("searchbox", { name: "Search videos" }), { target: { value: "" } });

    fireEvent.click(screen.getByRole("button", { name: "Play Cyclic Groups (Abstract Algebra) inline" }));
    expect(screen.getByTitle("Cyclic Groups (Abstract Algebra)")).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/8A84sA1YuPw",
    );
    expect(screen.getByText(/If playback is blocked or the video is unavailable/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Watch on YouTube" })).toHaveAttribute(
      "href",
      "https://www.youtube.com/watch?v=8A84sA1YuPw",
    );
  });
});
