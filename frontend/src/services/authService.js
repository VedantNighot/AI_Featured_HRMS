import api from "../api/axios";

export const login = async (username,password) => {
    const response = await api.post("auth/login/", {
        username,
        password,
    });

    return response.data;
};

export const getProfile = async () => {
    const response = await api.get("auth/profile/");
    return response.data;
}

export const refreshtoken = async (refresh) => {
    const response = await api.post("auth/refresh/", {
        refresh,
    });
    return response.data;
}