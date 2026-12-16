import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { REVIEW_STATS_HELP, ReviewStats } from "@/components/review-stats";
import { Index } from "@/routes/index";

describe("ReviewStats", () => {
  it("shows the rating as a level, a proportional healthbar, and the review count", () => {
    render(<ReviewStats googleRating={3.4} googleReviewCount={1024} />);

    expect(screen.getByText("Lv. 3.4")).toBeInTheDocument();
    expect(screen.getByText("1024 reviews")).toBeInTheDocument();

    const bar = screen.getByRole("progressbar", { name: "Google reviews" });
    expect(bar).toHaveAttribute("aria-valuenow", "34.1");

    expect(screen.getByTestId("review-healthbar-fill")).toHaveStyle({ width: "34.1%" });
  });

  it("fills the bar completely at 3000+ reviews", () => {
    render(<ReviewStats googleRating={4.8} googleReviewCount={5200} />);

    expect(screen.getByTestId("review-healthbar-fill")).toHaveStyle({ width: "100%" });
    expect(screen.getByText("5200 reviews")).toBeInTheDocument();
  });

  it("leaves the bar empty for a single review", () => {
    render(<ReviewStats googleRating={5} googleReviewCount={1} />);

    expect(screen.getByTestId("review-healthbar-fill")).toHaveStyle({ width: "0%" });
    expect(screen.getByText("1 review")).toBeInTheDocument();
  });

  it("explains the level and the healthbar when you hover the box", async () => {
    render(<ReviewStats googleRating={3.4} googleReviewCount={1024} />);

    expect(screen.queryByText(REVIEW_STATS_HELP)).not.toBeInTheDocument();

    const box = screen.getByText("Lv. 3.4").closest("div");
    expect(box).not.toBeNull();
    fireEvent.pointerMove(box as HTMLElement, { pointerType: "mouse" });

    await waitFor(() => expect(screen.getByText(REVIEW_STATS_HELP)).toBeInTheDocument());
  });
});

describe("stat box visibility", () => {
  it("is not shown before any result comes back", () => {
    render(<Index />);

    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });
});
