import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import App from "./App.tsx";

beforeEach(() => localStorage.clear());

test("you name your company, and it is still there after a reload", () => {
  const first = render(<App />);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "Seed House" } });
  fireEvent.click(screen.getByText("Open the studio"));
  expect(screen.getByText("Seed House")).toBeInTheDocument();
  expect(screen.getByText("Hold auditions")).toBeInTheDocument();
  first.unmount();
  render(<App />);
  expect(screen.getByText("Seed House")).toBeInTheDocument();
});
