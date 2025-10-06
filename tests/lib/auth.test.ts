import * as bcrypt from "bcrypt";
import * as jwtLib from "~/lib/jwt";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OtpType } from "~/constants/client";
import { AuthCookieType, generateOTP, storeUserOTP } from "~/lib/auth";
import { LOGIN_ATTEMPT_KEY_PREFIX, OTP_EXPIRED_AT, PASSWORD_RESET_KEY_PREFIX, redisStore, VERIFY_COOKIE_EXPIRATION } from "~/constants/server";
import { cookieStore } from "tests/mocks/next";
import { cookies } from "next/headers";


const UUID = crypto.randomUUID();
const token = "w3iwBVL5Sr3DyL6Bj4K5TkccbHjUVsBnPzrt271voHU=";
const hashValue = "d41d8cd98f00b204e9800998ecf8427e";

describe("generateOTP tests", function() {
	
	it("should generate numerical string value", async () => {
		const otp = await generateOTP();
		expect(Number.isNaN(Number(otp))).toBe(false);
	})

	it("should generate 6 digits code by default", async () => {
		const otp = await generateOTP();
		expect(otp.length).toBe(6);
	});

	it("should generate 10 digits code", async () => {
		const otp = await generateOTP(10);
		expect(otp.length).toBe(10);
	})
});

describe("storeUserOTP tests", function() {

	vi.spyOn(crypto, "randomUUID").mockReturnValue(UUID);
	vi.spyOn(jwtLib, "encrypt").mockResolvedValue(token);
	vi.spyOn(redisStore, "set");

	vi.mock("bcrypt", { spy: true })
	vi.mocked(bcrypt.hash).mockImplementation(() => hashValue);

	beforeEach(() => {
		vi.clearAllMocks();
 	});

	it("should store login OTP in redis and set login cookie", async () => {
		const otp = "962174";
		const email = "johndoe@gmail.com";
		
		await storeUserOTP(otp, email, OtpType.Login);
		expect(crypto.randomUUID.call(crypto)).toBe(UUID);
		expect(bcrypt.hash).toHaveBeenCalledWith(otp, 10)
		expect(jwtLib.encrypt).toHaveBeenCalledWith({ id: UUID, email });
		expect(cookies).toHaveResolved()
		expect(redisStore.set).toHaveBeenCalledWith(
			`${LOGIN_ATTEMPT_KEY_PREFIX}:${UUID}`,
			{ otp: hashValue, email },
			{ ex: OTP_EXPIRED_AT }
		);
		expect(cookieStore.set).toHaveBeenCalledWith(
			AuthCookieType.Login,
			token,
			{ expires: VERIFY_COOKIE_EXPIRATION }
		);
	});

	it("should store password reset OTP in redis and set login cookie", async () => {
		const otp = "431283";
		const email = "jeannettedoe@gmail.com";
		
		await storeUserOTP(otp, email, OtpType.PasswordReset);
		expect(crypto.randomUUID.call(crypto)).toBe(UUID);
		expect(bcrypt.hash).toHaveBeenCalledWith(otp, 10)
		expect(jwtLib.encrypt).toHaveBeenCalledWith({ id: UUID, email });
		expect(cookies).toHaveResolved()
		expect(redisStore.set).toHaveBeenCalledWith(
			`${PASSWORD_RESET_KEY_PREFIX}:${UUID}`,
			{ otp: hashValue, email },
			{ ex: OTP_EXPIRED_AT }
		);
		expect(cookieStore.set).toHaveBeenCalledWith(
			AuthCookieType.PasswordReset,
			token,
			{ expires: VERIFY_COOKIE_EXPIRATION }
		);
		
		
	});

});
