import "server-only";

import path from "node:path";
import { createLogger, format, transports } from "winston";

const { combine, json, prettyPrint, timestamp } = format;
const formatCombination = [json(), timestamp(), prettyPrint()];
const levels = ["info", "warn", "error", "fatal"] as const;

function getFilter(level: (typeof levels)[number]) {
  return format((log, _) => log.level === level ? log : false);
}

const logTransports = levels.map((level) => {
  const name = level === "warn" ? "warnings.log" : `${level}s.log`;
  const filename = path.resolve(path.resolve(__dirname, name));
  const filter = getFilter(level);

  return new transports.File({
    level,
    filename,
    format: combine(
		filter(),
		...formatCombination
	),
  });
});

const logger = createLogger({
  transports: logTransports,
});

export default logger;
