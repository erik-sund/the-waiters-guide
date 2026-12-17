import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BillReviewStats } from "@/components/bill-mode";
import { Index } from "@/routes/index";

describe("Bill mode", () => {
  it("switches between layouts and preserves the entered city", () => {
    render(<Index />);

    fireEvent.change(screen.getByRole("textbox", { name: "enter a city or region:" }), {
      target: { value: "Lisbon" },
    });
    fireEvent.click(screen.getByRole("button", { name: "ENTER BILL MODE" }));

    expect(screen.getByTestId("bill-mode")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "enter a city or region:" })).toHaveValue("Lisbon");

    fireEvent.click(screen.getByRole("button", { name: "ENTER DEFAULT MODE" }));

    expect(screen.queryByTestId("bill-mode")).not.toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "enter a city or region:" })).toHaveValue("Lisbon");
  });

  it("uses a star for the Google rating instead of a level", () => {
    render(<BillReviewStats googleRating={4.6} googleReviewCount={1024} />);

    expect(screen.getByText("★ 4.6")).toBeInTheDocument();
    expect(screen.queryByText(/Lv\./)).not.toBeInTheDocument();
    expect(screen.getByText("1024 reviews")).toBeInTheDocument();
    expect(screen.getByTestId("bill-review-healthbar-fill")).toHaveStyle({ width: "34.1%" });
  });
});
