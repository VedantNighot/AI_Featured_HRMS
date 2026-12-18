import api from "../api/axios";

export const getCompanies = async () => {
    const response = await api.get("companies/");
    return response.data;
};

export const getDashboardStats = async () => {
    const response = await api.get("companies/dashboard/stats/");
    return response.data;
}

export const createCompany = async (companyData) => {
    const response = await api.post(
        "companies/create/",
        companyData
    );

    return response.data;
};

export const getCompanyById = async (companyId) => {
    const response = await api.get(
        `companies/${companyId}/`
    );

    return response.data;
}

export const updateCompany = async (companyId, companyData) => {
    const response = await api.patch(
        `companies/${companyId}/update/`,
        companyData
    );

    return response.data;
};

export const deactivateCompany = async (companyId) => {
    const response = await api.patch(
        `companies/${companyId}/deactivate/`
    );

    return response.data;
};

export const activateCompany = async (companyId) => {
    const response = await api.patch(
        `companies/${companyId}/activate/`
    );

    return response.data;
};