import api from "../api/axios";

export const getCompanies = async () => {
    const response = await api.get("companies/");
    return response.data;
};

export const getDashboardStats = async () => {
    const response = await api.get("companies/dashboard/stats/");
    return response.data;
}

export const createCompany = async(companyData) => {
    const response = await api.post(
        "companies/create/",
        companyData
    );

    return response.data;
};

