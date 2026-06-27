const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const retryHandler = async (fn, { retries = 3, baseDelay = 300 }) => {
    let lastErr;

    for (let i = 0; i < retries; i++) {
        try {
            return await fn();
        } catch (err) {
            lastErr = err;
            if (err.status >= 400 && err.status < 500) {
                throw err;
            }

            await sleep(baseDelay * Math.pow(2, i));
        }
    }

    throw lastErr;
};

module.exports = retryHandler;