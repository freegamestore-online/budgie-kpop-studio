import "@testing-library/jest-dom/vitest";

// The test page cannot draw, so pictures stay empty there
HTMLCanvasElement.prototype.getContext = () => null;
