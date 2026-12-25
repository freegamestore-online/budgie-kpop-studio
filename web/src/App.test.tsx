import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, test } from "vitest";
import App from "./App.tsx";

beforeEach(() => localStorage.clear());

test("you name your company, and it is still there after a reload", () => {
  const first = render(<App />);
  fireEvent.change(screen.getByRole("textbox"), { target: { value: "Seed House" } });
  fireEvent.click(screen.getByText("Girl group"));
  // You start at your desk in the audition room
  expect(screen.getByText(/^1 of 24\. Meeting/)).toBeInTheDocument();
  fireEvent.click(screen.getByLabelText("Back"));
  expect(screen.getByText("Seed House")).toBeInTheDocument();
  expect(screen.getByText("Back to the audition room")).toBeInTheDocument();
  first.unmount();
  render(<App />);
  fireEvent.click(screen.getByLabelText("Back"));
  expect(screen.getByText("Seed House")).toBeInTheDocument();
});
