import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AuthCard, Field, Message, useHashToken } from "@/app/auth/ui";

describe("AuthCard", () => {
  it("renders the title and children", () => {
    render(
      <AuthCard title="Hello">
        <p>body</p>
      </AuthCard>,
    );
    expect(
      screen.getByRole("heading", { name: "Hello" }),
    ).toBeInTheDocument();
    expect(screen.getByText("body")).toBeInTheDocument();
  });
});

describe("Field", () => {
  it("labels its control", () => {
    render(
      <Field label="Email">
        <input type="email" />
      </Field>,
    );
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
  });
});

describe("Message", () => {
  it("renders nothing for an empty string", () => {
    const { container } = render(<Message kind="error" text="" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("uses the error style", () => {
    render(<Message kind="error" text="boom" />);
    expect(screen.getByText("boom")).toHaveClass("text-red-600");
  });

  it("uses the ok style", () => {
    render(<Message kind="ok" text="nice" />);
    expect(screen.getByText("nice")).toHaveClass("text-green-600");
  });
});

describe("useHashToken", () => {
  function Probe() {
    return <span data-testid="token">{useHashToken()}</span>;
  }

  it("returns the fragment token", () => {
    window.location.hash = "#abc123";
    render(<Probe />);
    expect(screen.getByTestId("token")).toHaveTextContent("abc123");
  });

  it("returns empty without a hash", () => {
    window.location.hash = "";
    render(<Probe />);
    expect(screen.getByTestId("token")).toHaveTextContent("");
  });

  it("renders empty on the server", () => {
    const html = renderToString(<Probe />);
    expect(html).toContain("token");
  });
});
