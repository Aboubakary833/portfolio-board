import { describe, expect, it } from "vitest";
import { login } from "~/app/(auth)/login/action";

describe("login action validation", () => {


	it("return validation errors", async() => {
		const formData = new FormData();
		formData.append("email", "example@gmail.com");
		formData.append("password", "")

		const state = await login(undefined, formData);

		expect(state.errors).toBeDefined();
		expect(state.errors!.password).toBeDefined()
		expect(state.errors!.password![0]).toBe("Password is required.")

	});

/* 	it("return validation message", async() => {
		const formData = new FormData();
		formData.append("email", "example@gmail.com");
		formData.append("password", "password-1234");

		const state = await login(undefined, formData);
		
		expect(state.message).toBeDefined()
		expect(state.message).toBe("Invalid credentials.")
	}) */
})
