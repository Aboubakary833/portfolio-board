import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import LoginForm from "~/app/(auth)/login/form";
import Page from "~/app/(auth)/login/page";
import * as react from "react";

vi.mock("react", { spy: true })

describe("Login page", () => {

	it("has a title `Welcome back`", () => {
		render(<Page />);

		const title = screen.getByText("Welcome back")

		expect(title).toBeInstanceOf(HTMLDivElement)
		expect(title).toBeInTheDocument()
	})

	it("has a description", () => {
		render(<Page />)

		const description = screen.getByText("Login with email and password");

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

	it("has a link to password reset page", () => {
		const { container } = render(<Page />)

		const link = container.querySelector("a");
		
		expect(link).not.toBeNull();
		expect(link).toBeInstanceOf(HTMLAnchorElement);
		expect(link).toBeInTheDocument()
		expect(link!.textContent).toBe("Reset your password")
		expect(link).toHaveAttribute("href", "/password_reset")
	})

})

describe("Login Form", () => {

	it("has email and password inputs & labels", () => {
		const { container } = render(<LoginForm />);

		const form = container.querySelector("form")!;
		const labels = [
			screen.getByText("Email address"),
			screen.getByText("Password"),
		];
		const inputs = [
			container.querySelector("input[name='email']"),
			container.querySelector("input[name='password']")
		];

		labels.forEach((label) => {
			expect(label).toBeInstanceOf(HTMLLabelElement)
			expect(label).toBeInTheDocument();
			expect(form).toContainElement(label);
		})
	
		inputs.forEach((input, idx) => {
			expect(input).not.toBeNull()
			expect(input).toBeInstanceOf(HTMLInputElement)
			expect(input).toBeInTheDocument();
			expect(form).toContainElement(input as HTMLInputElement);
			expect(input).toAppearAfter(labels[idx]!)
		})

	})

	it("has a submit button", () => {
		const { container } = render(<LoginForm />);

		const form = container.querySelector("form")!;
		const button = container.querySelector("button");
		
		expect(button).not.toBeNaN()
		expect(button).toBeInstanceOf(HTMLButtonElement);
		expect(button).toBeInTheDocument()
		expect(form).toContainElement(button)
	})

	it("submit login formdata when submit button is pressed", () => {
		const loginAction = vi.fn();
		const pending = false;
		const email = "example@gmail.com";
		const password = "user-password";

		vi.spyOn(react, "useActionState").mockReturnValue([undefined, loginAction, pending])

		const { container } = render(<LoginForm />)

		const form = container.querySelector("form")!
		const emailInput = form.querySelector("input[name='email']")!
		const passwordInput = form.querySelector("input[name='password']")!
		const submitButton = form.querySelector("button[type='submit']")!

		fireEvent.input(emailInput, { target: { value: email } })
		fireEvent.input(passwordInput, { target: { value: password } })

		expect(emailInput).toHaveAttribute("value", email)
		expect(passwordInput).toHaveAttribute("value", password)


		fireEvent.click(submitButton)
		expect(loginAction).toBeCalledWith(new FormData(form))
	})

});

