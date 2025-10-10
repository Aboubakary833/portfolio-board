import { eq } from "drizzle-orm";
import { describe, expect, it, test, vi } from "vitest";
import { users } from "~/server/db/schema";
import * as authLib from "~/lib/auth";
import * as jwtLib from "~/lib/jwt";
import { keysPrefixes, redisStore } from "~/constants/server";
import { cookieStore } from "tests/mocks/next";
import { OtpType } from "~/constants/client";
import bcrypt from "bcrypt";
import { db } from "~/server/db";
import { redirect, RedirectType } from "next/navigation";
import { verifyResetPasswordOTP } from "~/app/(auth)/password_reset/verify/action";

const email = "tester@gmail.com";
const otp = "182749";

const findFirstArgs = {
  where: eq(users.email, email),
  columns: {
	id: true,
  },
};

describe("validation message", () => {

	it("return length error", async () => {
		const formData = new FormData();
		formData.set("reset_otp", "");

		const state = await verifyResetPasswordOTP(undefined, formData);
		
		expect(state).toBeDefined()
		expect(state.message).toBe("OTP must be 6 digits long.");
	})

	it("return invalid input type error", async () => {
		const formData = new FormData();
		formData.set("reset_otp", "3D2J40");

		const state = await verifyResetPasswordOTP(undefined, formData);
		
		expect(state).toBeDefined()
		expect(state.message).toBe("OTP must contain only digits.");
	})
})

test("action return expiration message", async () => {
	const id = crypto.randomUUID();

	const getOtpInfoFromCookiesSpy = vi.spyOn(authLib, "getOtpInfoFromCookies")
	getOtpInfoFromCookiesSpy.mockResolvedValue({ id, email })
	vi.spyOn(redisStore, "get").mockResolvedValue(undefined)
	

	const formData = new FormData();
	formData.append("reset_otp", otp);
	
	const state = await verifyResetPasswordOTP(undefined, formData)

	expect(getOtpInfoFromCookiesSpy).toHaveBeenCalled()
	expect(getOtpInfoFromCookiesSpy).toHaveResolved()
	expect(redisStore.get).toHaveBeenCalledWith(`${keysPrefixes.passwordReset}:${id}`)
	expect(redisStore.get).toHaveResolvedWith(undefined);

	expect(state.message).toBe("Provided OTP has expired.")
})

test("action clear and redirect to password reset page when emails mismatch", async () => {
	const id = crypto.randomUUID();
	const otpInfo = { otp, email: "johndoe@gmail.com" };

	const getOtpInfoFromCookiesSpy = vi.spyOn(authLib, "getOtpInfoFromCookies")
	const deleteOtpCacheSpy = vi.spyOn(authLib, "deleteOtpCache")

	getOtpInfoFromCookiesSpy.mockResolvedValue({ id, email })
	vi.spyOn(redisStore, "get").mockResolvedValue(otpInfo)
	vi.spyOn(cookieStore, "delete")
	

	const formData = new FormData();
	formData.append("reset_otp", otp);
	
	await expect(async() => {
		await verifyResetPasswordOTP(undefined, formData)

		expect(getOtpInfoFromCookiesSpy).toHaveBeenCalled()
		expect(getOtpInfoFromCookiesSpy).toHaveResolved()
		expect(redisStore.get).toHaveBeenCalledWith(`${keysPrefixes.loginAttempt}:${id}`)
		expect(redisStore.get).toHaveResolvedWith(otpInfo);
		expect(deleteOtpCacheSpy).toHaveBeenCalledWith(id, OtpType.PasswordReset)
		expect(cookieStore.delete).toHaveBeenCalledWith(authLib.AuthCookieType.PasswordReset)
		
	}).rejects.toThrowError("NEXT_REDIRECT");
	expect(redirect).toHaveBeenCalledWith("/password_reset", RedirectType.replace)

})

test("action return invalid message", async () => {
	const id = crypto.randomUUID();
	const otpInfo = { otp: "846104", email };

	const getOtpInfoFromCookiesSpy = vi.spyOn(authLib, "getOtpInfoFromCookies")
	getOtpInfoFromCookiesSpy.mockResolvedValue({ id, email })
	vi.spyOn(redisStore, "get").mockResolvedValue(otpInfo)
	vi.spyOn(bcrypt, "compareSync").mockReturnValue(false);
	

	const formData = new FormData();
	formData.append("reset_otp", otp);
	
	const state = await verifyResetPasswordOTP(undefined, formData)

	expect(getOtpInfoFromCookiesSpy).toHaveBeenCalled()
	expect(getOtpInfoFromCookiesSpy).toHaveResolved()
	expect(redisStore.get).toHaveBeenCalledWith(`${keysPrefixes.passwordReset}:${id}`)
	expect(redisStore.get).toHaveResolvedWith(otpInfo);

	expect(state.message).toBe("Provided OTP is invalid.")
})

test("action clear all and redirect to password reset page when user is not found", async () => {
	const id = crypto.randomUUID();
	const otpInfo = { otp, email };

	const getOtpInfoFromCookiesSpy = vi.spyOn(authLib, "getOtpInfoFromCookies")
	const findFirstQuerySpy = vi.spyOn(db.query.users, "findFirst");

	getOtpInfoFromCookiesSpy.mockResolvedValue({ id, email })
	findFirstQuerySpy.mockResolvedValue(undefined)

	vi.spyOn(redisStore, "get").mockResolvedValue(otpInfo)
	vi.spyOn(bcrypt, "compareSync").mockReturnValue(true);
	

	const formData = new FormData();
	formData.append("reset_otp", otp);
	
	await expect(async() => {
		await verifyResetPasswordOTP(undefined, formData)

		expect(getOtpInfoFromCookiesSpy).toHaveBeenCalled()
		expect(getOtpInfoFromCookiesSpy).toHaveResolved()
		expect(findFirstQuerySpy).toHaveBeenCalledWith(findFirstArgs);
		expect(findFirstQuerySpy).toHaveResolvedWith(undefined);
		expect(redisStore.get).toHaveBeenCalledWith(`${keysPrefixes.passwordReset}:${id}`)
		expect(redisStore.get).toHaveResolvedWith(otpInfo);
		
	}).rejects.toThrowError("NEXT_REDIRECT");
	expect(redirect).toHaveBeenCalledWith("/password_reset", RedirectType.replace)
})

test("action clear all, create user session and redirect to new password page", async() => {
	const id = crypto.randomUUID();
	const otpInfo = { otp, email };
	const data = {
		id: crypto.randomUUID(),
	} as typeof users.$inferSelect
	const token = "tiQxn1UTqjWIdteUyVJerjzOILmkxg5G9pOaD90qvf92NsgJpv62LdmBCyDvtPSrmoNCjfcVJM";

	const getOtpInfoFromCookiesSpy = vi.spyOn(authLib, "getOtpInfoFromCookies")
	const findFirstQuerySpy = vi.spyOn(db.query.users, "findFirst");
	const createSessionSpy = vi.spyOn(authLib, "createSession").mockImplementation(() => Promise.resolve());

	getOtpInfoFromCookiesSpy.mockResolvedValue({ id, email })
	findFirstQuerySpy.mockResolvedValue(data)

	vi.spyOn(redisStore, "get").mockResolvedValue(otpInfo)
	vi.spyOn(bcrypt, "compareSync").mockReturnValue(true);
	vi.spyOn(jwtLib, "encrypt").mockResolvedValue(token);

	const formData = new FormData();
	formData.append("reset_otp", otp);
	
	await expect(async() => {
		await verifyResetPasswordOTP(undefined, formData)

		expect(getOtpInfoFromCookiesSpy).toHaveBeenCalled()
		expect(getOtpInfoFromCookiesSpy).toHaveResolved()
		expect(findFirstQuerySpy).toHaveBeenCalledWith(findFirstArgs);
		expect(findFirstQuerySpy).toHaveResolvedWith(data);
		expect(createSessionSpy).toHaveBeenCalledWith(data.id)
		expect(redisStore.get).toHaveBeenCalledWith(`${keysPrefixes.loginAttempt}:${id}`)
		expect(redisStore.get).toHaveResolvedWith(otpInfo);
		
	}).rejects.toThrow("NEXT_REDIRECT");
	expect(redirect).toHaveBeenCalledWith(`/new_password?token=${token}`, RedirectType.replace)
})
