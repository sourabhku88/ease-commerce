const pinoHttp = require("pino-http");
const { logger } = require("../utils/logger");

const httpLogger = pinoHttp({
    logger,
    serializers: {
        req(req) {
            return {
                method: req.method,
                url: req.url,
                ip: req.ip,
                body: req.body,
                query: req.query,

            };
        },

        res(res) {
            return {
                statusCode: res.statusCode,
            };
        },
    },

    customLogLevel: (req, res, err) => {
        if (err || res.statusCode >= 500) return "error";
        if (res.statusCode >= 400) return "warn";
        return "info";
    },

    autoLogging: {
        ignore: (req) => {
            return req.url === "/health";
        },
    },
});

module.exports = { httpLogger };