import { Redis } from "@upstash/redis";

export const redisStore = Redis.fromEnv();
