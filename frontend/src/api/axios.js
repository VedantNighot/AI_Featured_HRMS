import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    timeout: 15000,
});

let refreshPromise = null;

// Request interceptor
api.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem("access_token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

// Refresh access token
const refreshAccessToken = async () => {
    const refresh = sessionStorage.getItem("refresh_token");

    if (!refresh) {
        throw new Error("Refresh token not found.");
    }

    const response = await axios.post(
        `${api.defaults.baseURL}auth/refresh/`,
        { refresh },
        { timeout: 15000 }
    );

    const newAccessToken = response.data.access;

    sessionStorage.setItem("access_token", newAccessToken);

    if (response.data.refresh) {
        sessionStorage.setItem(
            "refresh_token",
            response.data.refresh
        );
    }

    return newAccessToken;
};

// Response interceptor
api.interceptors.response.use(
    (response) => response,

    async (error) => {
        const originalRequest = error.config;

        if (
            error.response?.status === 401 &&
            originalRequest &&
            !originalRequest._retry &&
            !originalRequest.url?.includes("auth/login/") &&
            !originalRequest.url?.includes("auth/refresh/")
        ) {
            originalRequest._retry = true;

            try {
                const currentToken =
                    sessionStorage.getItem("access_token");

                // Check whether another request already refreshed the token
                if (
                    currentToken &&
                    originalRequest.headers.Authorization !==
                        `Bearer ${currentToken}`
                ) {
                    originalRequest.headers.Authorization =
                        `Bearer ${currentToken}`;

                    return api(originalRequest);
                }

                // Allow only one refresh request at a time
                if (!refreshPromise) {
                    refreshPromise = refreshAccessToken().finally(() => {
                        refreshPromise = null;
                    });
                }

                const newAccessToken = await refreshPromise;

                originalRequest.headers.Authorization =
                    `Bearer ${newAccessToken}`;

                return api(originalRequest);

            } catch (refreshError) {
                sessionStorage.removeItem("access_token");
                sessionStorage.removeItem("refresh_token");

                window.location.replace("/login");

                return Promise.reject(refreshError);
            }
        }

        return Promise.reject(error);
    }
);

export default api;