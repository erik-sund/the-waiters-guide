import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Index } from "@/routes/index";

const INFO_TEXT =
  "the waiter's guide is an AI restaurant finder based on your criterias. It uses Google Gemini API and Google reviews to find the most optimal choice for you.";

describe("About popup", () => {
  it("opens from the info icon beside the headline and closes again", () => {
    render(<Index />);

    const trigger = screen.getByRole("button", { name: "About the waiter's guide" });
    expect(screen.queryByText(INFO_TEXT)).not.toBeInTheDocument();

    fireEvent.click(trigger);
    expect(screen.getByText(INFO_TEXT)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(screen.queryByText(INFO_TEXT)).not.toBeInTheDocument();
  });
});
