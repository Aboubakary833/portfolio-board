import { fireEvent, render, screen } from "@testing-library/react";
import * as react from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Page from "~/app/(auth)/password_reset/verify/page";

vi.mock("react", { spy: true });

global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

beforeEach(() => {
	vi.clearAllMocks()
	vi.useFakeTimers();
});

afterEach(() => {
  	vi.useRealTimers();
});

describe("Password reset verification page", () => {
  it("has a title `Login verification`", () => {
    render(<Page />);

    const title = screen.getByText("Email Verification");

    expect(title).toBeInstanceOf(HTMLDivElement);
    expect(title).toBeInTheDocument();
  });

  it("has a description", () => {
    render(<Page />);

    const description = screen.getByText(
      "Please, enter the code sent to your email.",
    );

    expect(description).toBeInstanceOf(HTMLDivElement);
    expect(description).toBeInTheDocument();
  });

  it("has a form", () => {
		const { container } = render(<Page />)

		const form = container.querySelector("form");

		expect(form).not.toBeNull();
		expect(form).toBeInstanceOf(HTMLFormElement);
		expect(form).toBeInTheDocument()
		
	});
});

describe("Verification form", () => {
	it("has otp input and submit button", () => {
		const { container } = render(<Page />)

		const form = container.querySelector("form")!;
		const input = form.querySelector("input[name='reset_otp']")
		const submitButton = form.querySelector("button[type='submit']")

		expect(input).not.toBeNull()
		expect(input).toBeInstanceOf(HTMLInputElement)
		expect(input).toBeInTheDocument()
		expect(submitButton).not.toBeNull()
		expect(submitButton).toBeInstanceOf(HTMLButtonElement)
		expect(submitButton).toBeInTheDocument()
	})

	it("submit verification form when submit button is pressed", () => {
		const verifyAction = vi.fn();
		const otp = "485723";
		vi.spyOn(react, "useActionState").mockReturnValue([undefined, verifyAction, false])

		const { container } = render(<Page />)

		const form = container.querySelector("form")!
		const otpInput = form.querySelector("input[name='reset_otp']")!
		const submitButton = form.querySelector("button[type='submit']")!

		fireEvent.input(otpInput, { target: { value: otp } })
		expect(otpInput).toHaveAttribute("value", otp)

		fireEvent.click(submitButton)
		expect(verifyAction).toBeCalledWith(new FormData(form))
	})
})
