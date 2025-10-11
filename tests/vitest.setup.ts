import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, vi } from "vitest";
import "@testing-library/jest-dom/vitest";
import "./mocks";

vi.mock("server-only", () => ({}));

vi.mock("~/lib/mails", () => ({
  sendPasswordResetOtpMail: vi.fn().mockResolvedValue({ succeeded: true }),
  sendLoginOtpMail: vi.fn().mockResolvedValue({ succeeded: true }),
  sendPasswordChangedMail: vi.fn(),
}));

afterEach(() => {
  cleanup();
});

afterAll(() => {
  vi.restoreAllMocks();
});
