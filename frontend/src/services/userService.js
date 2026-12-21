import api from "../api/axios"

// Get all Users
export const getUsers = async () => {
    const response = await api.get("users/");
    return response.data;
};

export const createUser = async (data) => {
    const response = await api.post("users/create/", data);
    return response.data;
};

// Get user Statistics
export const getUserStats = async ()=>{
    const response = await api.get("users/dashboard/stats/");
    return response.data;
};

// Get user details
export const getUserById = async (userId) => {
    const response = await api.get(`users/${userId}/`);
    return response.data;
};

// Update User
export const updateUser = async(userId,data) => {
    const response = await api.patch(`users/${userId}/update/`,data);
    return response.data;
};

// Activate User
export const activateUser = async (userId) => {
    const response = await api.patch(`users/${userId}/activate/`);
    return response.data;
};

// Deactivate user
export const deactivateUser = async (userId) => {
    const response = await api.patch(`users/${userId}/deactivate/`);
    return response.data;
};

// Reset user password
export const resetUserPassword = async (userId, data) => {
    const response = await api.post(`users/${userId}/reset-password/`,data);
    return response.data;
};

