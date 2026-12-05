import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import TutorPage from "./TutorPage";
import { api } from "../services/api";

vi.mock("../services/api", () => ({
  api: {
    tutorStatus: vi.fn(),
    tutorChat: vi.fn(),
  },
}));

function renderTutor() {
  return render(
    <MemoryRouter>
      <TutorPage />
    </MemoryRouter>,
  );
}

describe("TutorPage", () => {
  beforeEach(() => {
    vi.mocked(api.tutorStatus).mockReset();
    vi.mocked(api.tutorChat).mockReset();
  });

  it("shows the disabled fallback and keeps lesson links available", async () => {
    vi.mocked(api.tutorStatus).mockResolvedValue({
      enabled: false,
      providerConfigured: false,
      rateLimitActive: true,
      rateLimitMode: "shared",
    });
    renderTutor();

    expect(await screen.findByText("AI TUTOR NOT READY")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    expect(screen.getByRole("link", { name: /Open full lesson/ })).toBeInTheDocument();
  });

  it("changes topic and mode selections", async () => {
    vi.mocked(api.tutorStatus).mockResolvedValue({
      enabled: false,
      providerConfigured: false,
      rateLimitActive: true,
      rateLimitMode: "shared",
    });
    renderTutor();

    fireEvent.change(screen.getByLabelText("Topic"), { target: { value: "cyclic" } });
    fireEvent.change(screen.getByLabelText("Tutor mode"), { target: { value: "hint" } });

    expect(screen.getByLabelText("Topic")).toHaveValue("cyclic");
    expect(screen.getByLabelText("Tutor mode")).toHaveValue("hint");
  });

  it("keeps chat disabled when shared request protection is missing", async () => {
    vi.mocked(api.tutorStatus).mockResolvedValue({
      enabled: true,
      providerConfigured: true,
      rateLimitActive: false,
      rateLimitMode: "unavailable",
    });
    renderTutor();

    expect(await screen.findByText(/Rate-limiting status is unavailable/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
  });

  it("discloses that fallback rate limits are per instance", async () => {
    vi.mocked(api.tutorStatus).mockResolvedValue({
      enabled: true,
      providerConfigured: true,
      rateLimitActive: true,
      rateLimitMode: "instance",
    });
    renderTutor();

    expect(await screen.findByRole("note")).toHaveTextContent(
      "limits are not shared across Vercel instances",
    );
    expect(screen.getByLabelText("Your question")).toBeEnabled();
  });

  it("sends a message and renders loading and tutor states", async () => {
    vi.mocked(api.tutorStatus).mockResolvedValue({
      enabled: true,
      providerConfigured: true,
      rateLimitActive: true,
      rateLimitMode: "shared",
    });
    vi.mocked(api.tutorChat).mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 20));
      return { message: "Start with the identity.", topic: "cyclic", mode: "explain" };
    });
    renderTutor();

    await waitFor(() => expect(screen.queryByText("AI TUTOR NOT READY")).not.toBeInTheDocument());
    const input = screen.getByLabelText("Your question");
    fireEvent.change(input, { target: { value: "What is the identity?" } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));

    expect(await screen.findByText("What is the identity?", {}, { timeout: 1000 })).toBeInTheDocument();
    expect(await screen.findByText("Start with the identity.", {}, { timeout: 1000 })).toBeInTheDocument();
  });

  it("shows an API error and offers retry", async () => {
    vi.mocked(api.tutorStatus).mockResolvedValue({
      enabled: true,
      providerConfigured: true,
      rateLimitActive: true,
      rateLimitMode: "shared",
    });
    vi.mocked(api.tutorChat).mockRejectedValue(new Error("The tutor is temporarily unavailable."));
    renderTutor();

    await waitFor(() => expect(screen.queryByText("AI TUTOR NOT READY")).not.toBeInTheDocument());
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "Explain an inverse." } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("temporarily unavailable");
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("shows a friendly rate-limit message and keeps retry available", async () => {
    vi.mocked(api.tutorStatus).mockResolvedValue({
      enabled: true,
      providerConfigured: true,
      rateLimitActive: true,
      rateLimitMode: "shared",
    });
    vi.mocked(api.tutorChat).mockRejectedValue(
      new Error("You have reached the tutor request limit. Please wait before trying again."),
    );
    renderTutor();

    await waitFor(() => expect(screen.queryByText("AI TUTOR NOT READY")).not.toBeInTheDocument());
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "Explain an inverse." } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("request limit");
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("explains free Gemini quota exhaustion without suggesting a paid fallback", async () => {
    vi.mocked(api.tutorStatus).mockResolvedValue({
      enabled: true,
      providerConfigured: true,
      rateLimitActive: true,
      rateLimitMode: "shared",
    });
    vi.mocked(api.tutorChat).mockRejectedValue(
      new Error("The Gemini free-tier quota is temporarily exhausted. Please wait and try again; the tutor will not switch to a paid model."),
    );
    renderTutor();

    await waitFor(() => expect(screen.queryByText("AI TUTOR NOT READY")).not.toBeInTheDocument());
    fireEvent.change(screen.getByLabelText("Your question"), { target: { value: "Explain a group identity." } });
    fireEvent.click(screen.getByRole("button", { name: "Send" }));

    const alert = await screen.findByRole("alert");
    expect(alert).toHaveTextContent("free-tier quota");
    expect(alert).toHaveTextContent("will not switch to a paid model");
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });
});
