import "server-only";

import { cache } from "react";
import { db } from "~/server/db";
import { eq } from "drizzle-orm";
import { users } from "~/server/db/schema";
import logger from "logs";
import { cookies } from "next/headers";
import { decrypt } from "./jwt";
import { redirect } from "next/navigation";
import type { SessionPayload } from "./session";
import { RedirectType } from "next/navigation";

export const verifySession = cache(async () => {
  const cookie = (await cookies()).get("user_session")?.value;
  const session = await decrypt<SessionPayload>(cookie);

  if (!session?.id || session.expiresAt < new Date()) {
    redirect("/login", RedirectType.replace);
  }

  return { isAuth: true, userId: session.id };
});

export const getAuthUser = cache(async () => {
  const session = await verifySession();

  try {
    const data = await db.query.users.findFirst({
      where: eq(users.id, session.userId),
      columns: {
        id: true,
        name: true,
        email: true,
      },
    });

    return data;
  } catch (error) {
    if (error instanceof Error) {
      logger.error("Error fetching user", { trace: error.stack });
    }
    return;
  }
});
