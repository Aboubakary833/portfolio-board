import bcrypt from "bcrypt";
import { users } from "./schema";
import { db } from ".";
import { exit } from "node:process";
import { env } from "~/env";
import { eq } from "drizzle-orm";

void (async function () {
  //DEFAULT USER SEEDERc
  const hashedPassword = await bcrypt.hash(env.DEFAULT_USER_PASSWORD, 10);
  const data: typeof users.$inferInsert = {
    name: env.DEFAULT_USER_NAME,
    email: env.DEFAULT_USER_EMAIL,
    password: hashedPassword,
  };
  const user = await db.query.users.findFirst({
    where: eq(users.email, data.email),
  });

  if (user) {
    console.log("User %s already exist.", data.name);
    exit(0);
  }

  db.insert(users)
    .values(data)
    .then(() => {
      console.log("Default user created successfully.");
      exit(0);
    })
    .catch((_) => {
      console.log("Error while creating the user.");
    });
})();
