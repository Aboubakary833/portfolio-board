import * as bcrypt from "bcrypt";
import { cookies } from "next/headers";
import { redirect, RedirectType } from "next/navigation";
import { cookieStore } from "tests/mocks/next";
import { afterAll, beforeEach, describe, expect, it, test, vi } from "vitest";
import { OtpType } from "~/constants/client";
import {
  LOGIN_ATTEMPT_KEY_PREFIX,
  NOT_ALLOWED_ACTION,
  OTP_EXPIRED_AT,
  PASSWORD_RESET_KEY_PREFIX,
  redisStore,
  SESSION_COOKIE_EXPIRATION,
  VERIFY_COOKIE_EXPIRATION,
} from "~/constants/server";
import {
  AuthCookieType,
  createSession,
  deleteOtpCache,
  generateOTP,
  getOtpInfoFromCookies,
  storeUserOTP,
} from "~/lib/auth";
import * as jwtLib from "~/lib/jwt";
import * as storage from "~/lib/storage";

describe("generateOTP tests", () => {
  it("generate numerical string value", async () => {
    const otp = await generateOTP();
    expect(Number.isNaN(Number(otp))).toBe(false);
  });

  it("generate 6 digits code by default", async () => {
    const otp = await generateOTP();
    expect(otp.length).toBe(6);
  });

  it("generate 10 digits code", async () => {
    const otp = await generateOTP(10);
    expect(otp.length).toBe(10);
  });
});

describe("storeUserOTP tests", () => {
  const UUID = crypto.randomUUID();
  const token = "778b9048000c6110fec6672e6d2486394959181a";
  const hashValue = "d41d8cd98f00b204e9800998ecf8427e";

  vi.mock("bcrypt", { spy: true });
  vi.mocked(bcrypt.hash).mockImplementation(() => hashValue);

  vi.spyOn(crypto, "randomUUID").mockReturnValue(UUID);
  vi.spyOn(jwtLib, "encrypt").mockResolvedValue(token);
  vi.spyOn(redisStore, "set");

  it("stores login OTP in redis and set login cookie", async () => {
    const otp = "962174";
    const email = "johndoe@gmail.com";

    await storeUserOTP(otp, email, OtpType.Login);
    expect(crypto.randomUUID.call(crypto)).toBe(UUID);
    expect(bcrypt.hash).toHaveBeenCalledWith(otp, 10);
    expect(jwtLib.encrypt).toHaveBeenCalledWith({ id: UUID, email });
    expect(cookies).toHaveResolved();
    expect(redisStore.set).toHaveBeenCalledWith(
      `${LOGIN_ATTEMPT_KEY_PREFIX}:${UUID}`,
      { otp: hashValue, email },
      { ex: OTP_EXPIRED_AT },
    );
    expect(cookieStore.set).toHaveBeenCalledWith(AuthCookieType.Login, token, {
      expires: VERIFY_COOKIE_EXPIRATION,
    });
  });

  it("stores password reset OTP in redis and set login cookie", async () => {
    const otp = "431283";
    const email = "jeannettedoe@gmail.com";

    await storeUserOTP(otp, email, OtpType.PasswordReset);
    expect(crypto.randomUUID.call(crypto)).toBe(UUID);
    expect(bcrypt.hash).toHaveBeenCalledWith(otp, 10);
    expect(jwtLib.encrypt).toHaveBeenCalledWith({ id: UUID, email });
    expect(cookies).toHaveResolved();
    expect(redisStore.set).toHaveBeenCalledWith(
      `${PASSWORD_RESET_KEY_PREFIX}:${UUID}`,
      { otp: hashValue, email },
      { ex: OTP_EXPIRED_AT },
    );
    expect(cookieStore.set).toHaveBeenCalledWith(
      AuthCookieType.PasswordReset,
      token,
      { expires: VERIFY_COOKIE_EXPIRATION },
    );
  });
});

test("createSession should store user session cookie", async () => {
  const id = crypto.randomUUID();
  const expiresAt = SESSION_COOKIE_EXPIRATION;
  const sessionToken = "b1fae460729f496c2d6f3f77ec24733302c6519b";

  const spy = vi.spyOn(jwtLib, "encrypt");
  spy.mockResolvedValue(sessionToken);

  afterAll(() => spy.mockRestore())

  await createSession(id);

  expect(jwtLib.encrypt).toHaveBeenCalledWith({ id, expiresAt });
  expect(cookies).toHaveResolved();
  expect(cookieStore.set).toHaveBeenCalledWith("user_session", sessionToken, {
    httpOnly: true,
    secure: true,
    expires: expiresAt,
    sameSite: "strict",
    path: "/",
  });
});

describe("getOtpInfoFromCookies tests", () => {
  vi.spyOn(storage, "storeToastCookie");
  
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("redirect if cookie is not found", async () => {
    const type = AuthCookieType.Login;

    vi.spyOn(cookieStore, "get").mockReturnValue(undefined);

    await expect(async () => {
      await getOtpInfoFromCookies(type);
      expect(cookies).toHaveResolved();
      expect(cookieStore.get).toHaveBeenCalledWith(type);
      expect(storage.storeToastCookie).toHaveBeenCalledWith(NOT_ALLOWED_ACTION);
      expect(redirect).toHaveBeenCalledWith("/login", RedirectType.replace);
    }).rejects.toThrowError("NEXT_REDIRECT");
  });

  it("redirect if cookie decryption failed", async () => {
    const type = AuthCookieType.PasswordReset;
    const token = "778b9048000c6110fec6672e6d2486394959181a";

    vi.spyOn(cookieStore, "get").mockReturnValue(token);
    vi.spyOn(jwtLib, "decrypt").mockResolvedValue(undefined);

    await expect(async () => {
      await getOtpInfoFromCookies(type);
      expect(cookies).toHaveResolved();
      expect(cookieStore.get).toHaveBeenCalledWith(type);
      expect(jwtLib.decrypt).toHaveBeenCalledWith(token);
      expect(jwtLib.decrypt).toHaveResolved();
      expect(storage.storeToastCookie).toHaveBeenCalledWith(NOT_ALLOWED_ACTION);
      expect(redirect).toHaveBeenCalledWith(
        "/password_reset",
        RedirectType.replace,
      );
    }).rejects.toThrowError("NEXT_REDIRECT");
  });

  it("returns otp infos", async () => {
    const payload = {
      id: crypto.randomUUID(),
      email: "johndoe@gmail.com",
    };
    const token = await jwtLib.encrypt(payload);
    const type = AuthCookieType.Login;

    vi.spyOn(cookieStore, "get").mockReturnValue({ name: type, value: token });
    vi.spyOn(jwtLib, "decrypt").mockResolvedValue(payload);

    const otpInfo = await getOtpInfoFromCookies(type);

    expect(cookies).toHaveResolved();
    expect(cookieStore.get).toHaveBeenCalledWith(type);
    expect(jwtLib.decrypt).toHaveBeenCalledWith(token);
    expect(jwtLib.decrypt).toHaveResolved();
    expect(otpInfo).toBe(payload);
  });
});

describe("deleteOtpCache tests", () => {
  vi.spyOn(redisStore, "del");

  beforeEach(() => {
    vi.clearAllMocks();
  })

  it("delete login related cache", async () => {
    const id = crypto.randomUUID();
    const type = OtpType.Login;

    await deleteOtpCache(id, type);

    expect(redisStore.del).toHaveBeenCalledWith(
      `${LOGIN_ATTEMPT_KEY_PREFIX}:${id}`,
    );
    expect(redisStore.del).toHaveResolved();
  });

  it("delete password reset related cache", async () => {
    const id = crypto.randomUUID();
    const type = OtpType.PasswordReset;

    await deleteOtpCache(id, type);

    expect(redisStore.del).toHaveBeenCalledWith(
      `${PASSWORD_RESET_KEY_PREFIX}:${id}`,
    );
    expect(redisStore.del).toHaveResolved();
  });
});
