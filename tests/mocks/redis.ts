/* eslint-disable @typescript-eslint/no-unused-vars */
import type { RedisConfigNodejs, SetCommandOptions } from "@upstash/redis";
import { vi } from "vitest";

export class Redis {
  private configs: RedisConfigNodejs;
  constructor(options: RedisConfigNodejs) {
    this.configs = options;
  }

  get = vi.fn((key: string) => Promise.resolve(null));
  set = vi.fn((key: string, value: unknown, options?: SetCommandOptions) =>
    Promise.resolve(),
  );
  del = vi.fn((key: string) => Promise.resolve(1));
  incr = vi.fn((key: string) => Promise.resolve());
}

vi.mock("@upstash/redis", () => ({ Redis }));
