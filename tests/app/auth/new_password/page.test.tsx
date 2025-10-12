import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import NewPasswordForm from "~/app/(auth)/new_password/form";
import Page from "~/app/(auth)/new_password/page";
import * as react from "react";

const token =
  "VVrwIvqKWN6FExmLjiiGGtJ48icwO21GW0N4A2tZ8d7ZvkkGsjRpf65Uvhi48JjwsZ2T1fcwdRvNxVJlCtbZ2qQmeazAmeTR";

vi.mock("react", { spy: true });
vi.mock("next/navigation", async (importOriginal) => ({
  ...(await importOriginal<typeof import("next/navigation")>()),
  useSearchParams: vi.fn(() => ({
    get: () => vi.fn(() => token),
  })),
}));

describe("New password page", () => {
  it("has a title `New password`", () => {
    const { container } = render(<Page />);

    const title = container.querySelector("[data-slot='card-title']");

    expect(title).toBeInstanceOf(HTMLDivElement);
    expect(title).toBeInTheDocument();
  });

  it("has a description", () => {
    render(<Page />);

    const description = screen.getByText("Please, define your new password.");

    expect(description).toBeInstanceOf(HTMLDivElement);
    expect(description).toBeInTheDocument();
  });

  it("has a form", () => {
    const { container } = render(<Page />);

    const form = container.querySelector("form");

    expect(form).not.toBeNull();
    expect(form).toBeInstanceOf(HTMLFormElement);
    expect(form).toBeInTheDocument();
  });
});

describe("New password form", () => {
  it("has all required field", () => {
    const { container } = render(<NewPasswordForm />);

    const form = container.querySelector("form")!;
    const inputs = [
      container.querySelector("input[name='token']"),
      container.querySelector("input[name='password']"),
      container.querySelector("input[name='password_confirmation']"),
    ];

    inputs.forEach((input) => {
      expect(input).not.toBeNull();
      expect(input).toBeInstanceOf(HTMLInputElement);
      expect(form).toContainElement(input as HTMLInputElement);
    });

    expect(inputs[0]).toHaveAttribute("value", token);
  });

  it("has a submit button", () => {
    const { container } = render(<NewPasswordForm />);

    const form = container.querySelector("form")!;
    const button = container.querySelector("button");

    expect(button).not.toBeNaN();
    expect(button).toBeInstanceOf(HTMLButtonElement);
    expect(button).toBeInTheDocument();
    expect(form).toContainElement(button);
  });

  it("submit new password formdata when submit button is pressed", () => {
    const updateAction = vi.fn();
    const password = "user-password";

    vi.spyOn(react, "useActionState").mockReturnValue([
      undefined,
      updateAction,
      false,
    ]);

    const { container } = render(<NewPasswordForm />);

    const form = container.querySelector("form")!;
    const inputs = [
      form.querySelector("input[name='password']")!,
      form.querySelector("input[name='password_confirmation']")!,
    ];
    const submitButton = container.querySelector("button[type='submit']")!;

    inputs.forEach((input) => {
      fireEvent.input(input, { target: { value: password } });
      expect(input).toHaveAttribute("value", password);
    });

    fireEvent.click(submitButton);
    expect(updateAction).toBeCalledWith(new FormData(form));
  });
});
