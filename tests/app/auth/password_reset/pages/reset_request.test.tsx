import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Page from "~/app/(auth)/password_reset/page";
import * as react from "react";
import PasswordResetForm from "~/app/(auth)/password_reset/form";

vi.mock("react", { spy: true })

describe("Reset request page", () => {

	it("has a title `Reset password`", () => {
		render(<Page />);

		const title = screen.getByText("Reset password")

		expect(title).toBeInstanceOf(HTMLDivElement)
		expect(title).toBeInTheDocument()
	})

	it("has a description", () => {
		render(<Page />)

		const description = screen.getByText("Enter your email address to receive the reset confirmation code.");

		expect(description).toBeInstanceOf(HTMLDivElement)
		expect(description).toBeInTheDocument()
	})

	it("has a form", () => {
		const { container } = render(<Page />)

		const form = container.querySelector("form");

		expect(form).not.toBeNull();
		expect(form).toBeInstanceOf(HTMLFormElement);
		expect(form).toBeInTheDocument()
		
	})

	it("has a link to login page", () => {
		const { container } = render(<Page />)

		const link = container.querySelector("a");
		
		expect(link).not.toBeNull();
		expect(link).toBeInstanceOf(HTMLAnchorElement);
		expect(link).toBeInTheDocument()
		expect(link!.textContent).toBe("Go to login")
		expect(link).toHaveAttribute("href", "/login")
	})

})

describe("Reset request Form", () => {

	it("has email and password inputs & labels", () => {
		const { container } = render(<PasswordResetForm />);

		const form = container.querySelector("form")!;
		const label = screen.getByText("Email address");
		const input = container.querySelector("input[name='email']");

		expect(label).toBeInstanceOf(HTMLLabelElement)
		expect(label).toBeInTheDocument();
		expect(form).toContainElement(label);
		expect(input).not.toBeNull()
		expect(input).toBeInstanceOf(HTMLInputElement)
		expect(input).toBeInTheDocument();
		expect(form).toContainElement(input as HTMLInputElement);
		expect(input).toAppearAfter(label)

	})

	it("has a submit button", () => {
		const { container } = render(<PasswordResetForm />);

		const form = container.querySelector("form")!;
		const button = container.querySelector("button");
		
		expect(button).not.toBeNaN()
		expect(button).toBeInstanceOf(HTMLButtonElement);
		expect(button).toBeInTheDocument()
		expect(form).toContainElement(button)
	})

	it("submit reset request formdata when submit button is pressed", () => {
		const resetAction = vi.fn();
		const email = "example@gmail.com";

		vi.spyOn(react, "useActionState").mockReturnValue([undefined, resetAction, false])

		const { container } = render(<PasswordResetForm />)

		const form = container.querySelector("form")!
		const emailInput = form.querySelector("input[name='email']")!
		const submitButton = form.querySelector("button[type='submit']")!

		fireEvent.input(emailInput, { target: { value: email } })

		expect(emailInput).toHaveAttribute("value", email)

		fireEvent.click(submitButton)
		expect(resetAction).toBeCalledWith(new FormData(form))
	})

});
