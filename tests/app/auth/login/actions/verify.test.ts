import { eq } from "drizzle-orm";
import { describe, expect, it, test, vi } from "vitest";
import { verifyLoginOTP } from "~/app/(auth)/login/verify/action";
import { users } from "~/server/db/schema";
import * as authLib from "~/lib/auth";
import * as sessionLib from "~/lib/session";
import { keysPrefixes, redisStore } from "~/constants/server";
import { cookieStore } from "tests/mocks/next";
import { OtpType } from "~/constants/client";
import bcrypt from "bcrypt";
import { db } from "~/server/db";
import { redirect, RedirectType } from "next/navigation";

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
		formData.set("login_otp", "");

		const state = await verifyLoginOTP(undefined, formData);
		
		expect(state).toBeDefined()
		expect(state.message).toBe("OTP must be 6 digits long.");
	})

	it("return invalid input type error", async () => {
		const formData = new FormData();
		formData.set("login_otp", "3D2J40");

		const state = await verifyLoginOTP(undefined, formData);
		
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
	formData.append("login_otp", otp);
	
	const state = await verifyLoginOTP(undefined, formData)

	expect(getOtpInfoFromCookiesSpy).toHaveBeenCalled()
	expect(getOtpInfoFromCookiesSpy).toHaveResolved()
	expect(redisStore.get).toHaveBeenCalledWith(`${keysPrefixes.loginAttempt}:${id}`)
	expect(redisStore.get).toHaveResolvedWith(undefined);

	expect(state.message).toBe("Provided OTP has expired.")
})

test("action clear and redirect to login when emails mismatch", async () => {
	const id = crypto.randomUUID();
	const otpInfo = { otp, email: "johndoe@gmail.com" };

	const getOtpInfoFromCookiesSpy = vi.spyOn(authLib, "getOtpInfoFromCookies")
	const deleteOtpCacheSpy = vi.spyOn(authLib, "deleteOtpCache")

	getOtpInfoFromCookiesSpy.mockResolvedValue({ id, email })
	vi.spyOn(redisStore, "get").mockResolvedValue(otpInfo)
	vi.spyOn(cookieStore, "delete")
	

	const formData = new FormData();
	formData.append("login_otp", otp);
	
	await expect(async() => {
		await verifyLoginOTP(undefined, formData)

		expect(getOtpInfoFromCookiesSpy).toHaveBeenCalled()
		expect(getOtpInfoFromCookiesSpy).toHaveResolved()
		expect(redisStore.get).toHaveBeenCalledWith(`${keysPrefixes.loginAttempt}:${id}`)
		expect(redisStore.get).toHaveResolvedWith(otpInfo);
		expect(deleteOtpCacheSpy).toHaveBeenCalledWith(id, OtpType.Login)
		expect(cookieStore.delete).toHaveBeenCalledWith(authLib.AuthCookieType.Login)
		
	}).rejects.toThrowError("NEXT_REDIRECT");
	expect(redirect).toHaveBeenCalledWith("/login", RedirectType.replace)

})

test("action return invalid message", async () => {
	const id = crypto.randomUUID();
	const otpInfo = { otp: "846104", email };

	const getOtpInfoFromCookiesSpy = vi.spyOn(authLib, "getOtpInfoFromCookies")
	getOtpInfoFromCookiesSpy.mockResolvedValue({ id, email })
	vi.spyOn(redisStore, "get").mockResolvedValue(otpInfo)
	vi.spyOn(bcrypt, "compareSync").mockReturnValue(false);
	

	const formData = new FormData();
	formData.append("login_otp", otp);
	
	const state = await verifyLoginOTP(undefined, formData)

	expect(getOtpInfoFromCookiesSpy).toHaveBeenCalled()
	expect(getOtpInfoFromCookiesSpy).toHaveResolved()
	expect(redisStore.get).toHaveBeenCalledWith(`${keysPrefixes.loginAttempt}:${id}`)
	expect(redisStore.get).toHaveResolvedWith(otpInfo);

	expect(state.message).toBe("Provided OTP is invalid.")
})

test("action clear all and redirect to login when user is not found", async () => {
	const id = crypto.randomUUID();
	const otpInfo = { otp, email };

	const getOtpInfoFromCookiesSpy = vi.spyOn(authLib, "getOtpInfoFromCookies")
	const findFirstQuerySpy = vi.spyOn(db.query.users, "findFirst");

	getOtpInfoFromCookiesSpy.mockResolvedValue({ id, email })
	findFirstQuerySpy.mockResolvedValue(undefined)

	vi.spyOn(redisStore, "get").mockResolvedValue(otpInfo)
	vi.spyOn(bcrypt, "compareSync").mockReturnValue(true);
	

	const formData = new FormData();
	formData.append("login_otp", otp);
	
	await expect(async() => {
		await verifyLoginOTP(undefined, formData)

		expect(getOtpInfoFromCookiesSpy).toHaveBeenCalled()
		expect(getOtpInfoFromCookiesSpy).toHaveResolved()
		expect(findFirstQuerySpy).toHaveBeenCalledWith(findFirstArgs);
		expect(findFirstQuerySpy).toHaveResolvedWith(undefined);
		expect(redisStore.get).toHaveBeenCalledWith(`${keysPrefixes.loginAttempt}:${id}`)
		expect(redisStore.get).toHaveResolvedWith(otpInfo);
		
	}).rejects.toThrowError("NEXT_REDIRECT");
	expect(redirect).toHaveBeenCalledWith("/login", RedirectType.replace)
})

test("action clear all, create user session and redirect to home", async() => {
	const id = crypto.randomUUID();
	const otpInfo = { otp, email };
	const data = {
		id: crypto.randomUUID(),
	} as typeof users.$inferSelect

	const getOtpInfoFromCookiesSpy = vi.spyOn(authLib, "getOtpInfoFromCookies")
	const findFirstQuerySpy = vi.spyOn(db.query.users, "findFirst");
	const createSessionSpy = vi.spyOn(sessionLib, "createSession").mockImplementation(() => Promise.resolve());

	getOtpInfoFromCookiesSpy.mockResolvedValue({ id, email })
	findFirstQuerySpy.mockResolvedValue(data)

	vi.spyOn(redisStore, "get").mockResolvedValue(otpInfo)
	vi.spyOn(bcrypt, "compareSync").mockReturnValue(true);
	

	const formData = new FormData();
	formData.append("login_otp", otp);
	
	await expect(async() => {
		await verifyLoginOTP(undefined, formData)

		expect(getOtpInfoFromCookiesSpy).toHaveBeenCalled()
		expect(getOtpInfoFromCookiesSpy).toHaveResolved()
		expect(findFirstQuerySpy).toHaveBeenCalledWith(findFirstArgs);
		expect(findFirstQuerySpy).toHaveResolvedWith(data);
		expect(createSessionSpy).toHaveBeenCalledWith(data.id)
		expect(redisStore.get).toHaveBeenCalledWith(`${keysPrefixes.loginAttempt}:${id}`)
		expect(redisStore.get).toHaveResolvedWith(otpInfo);
		
	}).rejects.toThrow("NEXT_REDIRECT");
	expect(redirect).toHaveBeenCalledWith("/", RedirectType.replace)
})
