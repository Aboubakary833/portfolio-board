import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import "./mocks";

vi.mock("server-only", () => ({}));

afterEach(() => {
  cleanup();
});

afterAll(() => {
  vi.restoreAllMocks();
});
