const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const dotenv = require("dotenv");
const rateLimit = require("express-rate-limit");

const db = require("./database/models");
const routes = require("./routers");
const { httpLogger } = require("./middleware/logger");
const { errorHandler } = require("./middleware/errorHandler");
const { response } = require("./utils/response");

dotenv.config();

async function dbConnect() {
    try {
        await db.sequelize.authenticate();
        console.log("DB connected");
    } catch (err) {
        console.error("DB error:", err);
    }
}

dbConnect();
const app = express();

app.use(helmet());
app.use(cors({
    origin: process.env.CORS_ORIGIN || "*",
    credentials: true
}));


app.use(
    rateLimit({
        windowMs: 15 * 60 * 1000,
        limit: 100,
        standardHeaders: "draft-8",
        legacyHeaders: false,
    })
);


app.use(express.json());
app.use(httpLogger);
app.get("/health", (req, res) => {
    return response(res, 200, "OK", null, "Server is healthy");
});

app.use("/api", routes);

app.use((req, res) => {
    return response(res, 404, "", null, "Route not found");
});


app.use(errorHandler);

module.exports = app;