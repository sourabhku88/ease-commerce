const fs = require("fs");
const path = require("path");
const AppError = require("../../utils/AppError");

const couriers = {};

const basePath = __dirname + "/..";

const folders = fs.readdirSync(basePath);

folders.forEach(folder => {

    const fullPath = path.join(basePath, folder);

    if (!fs.statSync(fullPath).isDirectory()) return;

    if (["core"].includes(folder)) return;

    couriers[folder] = require(path.join(fullPath, "index"));
});

module.exports.getCourier = (courierName) => {
    const courier = couriers[courierName];

    if (!courier) {
        throw new AppError(
            "Unsupported courier_partner",
            400,
            {
                supported_couriers: Object.keys(couriers)
            }
        );
    }

    return courier;
};