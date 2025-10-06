// Testing mock for ~/env file

import { vi } from "vitest";

export const testEnv = {
  APP_KEY: "yJ33l8z8MpdoRR1/79osgOmgr/oSTAeVJMs5o4m3ZkE=",
  DATABASE_URL: "postgresql://root:root@localhost:5432/portboard_test_db",

  UPSTASH_REDIS_URL: "",
  UPSTASH_REDIS_TOKEN: "",

  ZOHO_SMTP_HOST: "",
  ZOHO_SMTP_PORT: "",
  ZOHO_USER_EMAIL: "",
  ZOHO_USER_PASSWORD: "",

  DEFAULT_USER_NAME: "John Doe",
  DEFAULT_USER_EMAIL: "johndoe@gmail.com",
  DEFAULT_USER_PASSWORD: "X9oz4zDbTMiLqjiw",
};

vi.mock("~/env", () => ({ env: testEnv }));
