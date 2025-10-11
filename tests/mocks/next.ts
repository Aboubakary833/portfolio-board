import { RedirectType } from "next/navigation";
import { vi } from "vitest";

class TestRedirect extends Error {
  readonly url: string;
  readonly type: RedirectType;

  constructor(url: string, type?: RedirectType) {
    super("NEXT_REDIRECT");
    this.url = url;
    this.type = type ?? RedirectType.push;
  }
}

export const cookieStore = {
  get: vi.fn(),
  set: vi.fn(),
  delete: vi.fn(),
};

const cookies = vi.fn(async () => cookieStore);

vi.mock("next/headers", () => ({
  cookies,
}));

vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  redirect: vi.fn((url: string, type?: RedirectType) => {
    throw new TestRedirect(url, type);
  }),
  useSearchParams: vi.fn(),
}));
