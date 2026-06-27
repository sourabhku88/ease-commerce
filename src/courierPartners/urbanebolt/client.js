// const axios = require("axios");
// const AppError = require("../../utils/AppError");

// const api = axios.create({
//     baseURL: process.env.URBANEBOLT_BASE_URL,
//     timeout: 10000,
// });

// api.interceptors.request.use((config) => {
//     config.headers.Authorization = `Bearer ${process.env.URBANEBOLT_TOKEN}`;
//     config.headers["Content-Type"] = "application/json";

//     return config;
// });

// module.exports = {

//     createOrder(payload) {
//         try {
//             return api.post("/manifest", payload);
//         } catch (error) {
//             throw new AppError("URBANEBOLT_API_ERROR", 400, error.response.data);
//         }
//     },

//     bulkCreateOrders(payload) {
//         try {
//             return api.post("/global-manifest/", payload, { headers: { 'Cookie': 'csrftoken=tK8oyHpfF2FcI2lS0F2pqVNmHx9YV0j8; sessionid=21bjwngg0x9s90ujff1cq4dpls3ufc2t' } });
//         } catch (error) {
//             throw new AppError("URBANEBOLT_API_ERROR", 400, error.response.data);
//         }
//     },

//     trackOrder(awb) {
//         try {
//             return api.get(`tracking-pub/?awb=${awb}`);
//         } catch (error) {
//             throw new AppError("URBANEBOLT_API_ERROR", 400, error.response.data);
//         }
//     },

//     cancelOrder(awb) {
//         try {
//             return api.post(`/cancel${awb}`, {}, { headers: { 'Cookie': 'csrftoken=ryXzwTVfW5ClrjcU6lW2w22a9rCVeqUR; sessionid=21bjwngg0x9s90ujff1cq4dpls3ufc2t' } });
//         } catch (error) {
//             throw new AppError("URBANEBOLT_API_ERROR", 400, error.response.data);
//         }
//     }

// };

const axios = require("axios");
const AppError = require("../../utils/AppError");

const api = axios.create({
    baseURL: process.env.URBANEBOLT_BASE_URL,
    timeout: 10000,
});

api.interceptors.request.use((config) => {
    config.headers.Authorization = `Bearer ${process.env.URBANEBOLT_TOKEN}`;
    config.headers["Content-Type"] = "application/json";

    if (process.env.URBANEBOLT_CSRF_TOKEN && process.env.URBANEBOLT_SESSION_ID) {
        config.headers.Cookie = `csrftoken=${process.env.URBANEBOLT_CSRF_TOKEN}; sessionid=${process.env.URBANEBOLT_SESSION_ID}`;
    }

    return config;
});

const handleError = (error) => {
    throw new AppError("URBANEBOLT_API_ERROR", error.response?.status || 500, error.response?.data || error.message);
};

module.exports = {
    async createOrder(payload) {
        try {
            const { data } = await api.post("/manifest", payload);
            return data;
        } catch (error) {
            handleError(error);
        }
    },

    async bulkCreateOrders(payload) {
        try {
            const { data } = await api.post("/global-manifest/", payload);
            return data;
        } catch (error) {
            handleError(error);
        }
    },

    async trackOrder(awb) {
        try {
            const { data } = await api.get(`/tracking-pub/?awb=${awb}`);
            return data;
        } catch (error) {
            handleError(error);
        }
    },

    async cancelOrder(awb) {
        try {
            const { data } = await api.post(`/cancel/${awb}`);
            return data;
        } catch (error) {
            handleError(error);
        }
    },
};