import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LoginForm from "~/app/(auth)/login/form";
import Page from "~/app/(auth)/login/page";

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

	it("has email and password inputs", () => {
		const { container } = render(<LoginForm />);

		const form = container.querySelector("form")!;
		const inputs = [
			container.querySelector("input[name='email']"),
			container.querySelector("input[name='password']")
		];

		inputs.forEach((input) => {
			expect(input).not.toBeNull()
			expect(input).toBeInstanceOf(HTMLInputElement)
			expect(input).toBeInTheDocument();
			expect(form).toContainElement(input as HTMLInputElement)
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
});
