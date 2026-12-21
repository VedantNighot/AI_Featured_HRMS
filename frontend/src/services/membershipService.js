import api from "../api/axios";

// Get company memberships
export const getMemberships = async (params = {}) => {
    const response = await api.get(
        "companies/memberships/",
        { params }
    );
    return response.data;
};

// Create membership
export const createMembership = async (data) => {
    const response = await api.post(
        "companies/memberships/create/",
        data
    );
    return response.data;
};

// Update membership status
export const updateMembershipStatus = async (membershipId, isActive) => {
    const response = await api.patch(
        `companies/memberships/${membershipId}/status/`,
        { is_active: isActive }
    );
    return response.data;
};

// Update membership role
export const updateMembershipRole = async (membershipId, role) => {
    const response = await api.patch(
        `companies/memberships/${membershipId}/role/`,
        { role }
    );
    return response.data;
};

export const getMyMemberships = async () => {
    const response = await api.get("companies/my-memberships/");
    return response.data;
};