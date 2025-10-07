import logger from "logs";
import { SignJWT, jwtVerify, type JWTPayload } from "jose";
import { env } from "~/env";

const appKey = env.APP_KEY;
const encodedKey = new TextEncoder().encode(appKey);

export async function encrypt<Payload extends JWTPayload>(payload: Payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(encodedKey);
}

export async function decrypt<Payload extends JWTPayload>(token = "") {
  try {
    const { payload } = await jwtVerify(token, encodedKey, {
      algorithms: ["HS256"],
    });

    return payload as Payload;
  } catch (error) {
    if (!(error instanceof Error)) return;
    logger.error("JWT token decryption failed", { trace: error.stack });
  }
}
