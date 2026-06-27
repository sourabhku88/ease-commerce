const pino = require("pino");

const isDev = process.env.NODE_ENV !== "production";

const logger = pino({
    level: isDev ? "debug" : "info",
    transport: isDev
        ? {
            target: "pino-pretty",
            options: {
                colorize: true,
                translateTime: "SYS:standard",
                ignore: "pid,hostname",
            },
        }
        : undefined,
    redact: {
        paths: [
            "req.headers.authorization",
            "req.headers.cookie",
            "password",
            "token",
        ],
        remove: true,
    },
});

module.exports = { logger };