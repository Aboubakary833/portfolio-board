import { vi } from "vitest";

export const cookieStore = {
		get: vi.fn(),
		set: vi.fn(),
		delete: vi.fn(),
}

const cookies = vi.fn(async() => cookieStore)

vi.mock("next/headers", () => ({
	cookies,
}))
