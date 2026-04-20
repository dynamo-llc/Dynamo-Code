import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Loadingdynamo } from "../Loadingdynamo";
import chat from "@/shared/i18n/locales/en/chat.json";

const { thinking, responding } = chat.loading;

describe("Loadingdynamo", () => {
  it("renders thinking copy for the thinking state", () => {
    render(<Loadingdynamo chatState="thinking" />);

    expect(screen.getByRole("status", { name: thinking })).toBeInTheDocument();
  });

  it("renders responding copy for active response states", () => {
    const { rerender } = render(<Loadingdynamo chatState="streaming" />);

    expect(
      screen.getByRole("status", { name: responding }),
    ).toBeInTheDocument();

    rerender(<Loadingdynamo chatState="waiting" />);
    expect(
      screen.getByRole("status", { name: responding }),
    ).toBeInTheDocument();

    rerender(<Loadingdynamo chatState="compacting" />);
    expect(
      screen.getByRole("status", { name: responding }),
    ).toBeInTheDocument();
  });

  it("renders nothing while idle", () => {
    const { container } = render(<Loadingdynamo chatState="idle" />);

    expect(container).toBeEmptyDOMElement();
  });
});

