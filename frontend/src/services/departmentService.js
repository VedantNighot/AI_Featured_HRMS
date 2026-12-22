import api from "../api/axios";

export const getDepartments = async (companyId) => {
    const response = await api.get(
        `companies/${companyId}/departments/`
    );
    return response.data;
};

export const createDepartment = async (companyId, data) => {
    const response = await api.post(
        `companies/${companyId}/departments/`,
        data
    );
    return response.data;
};

export const getDepartmentById = async (companyId, departmentId) => {
    const response = await api.get(
        `companies/${companyId}/departments/${departmentId}/`
    );
    return response.data;
};

export const updateDepartment = async (companyId, departmentId, data) => {
    const response = await api.patch(
        `companies/${companyId}/departments/${departmentId}/`,
        data
    );
    return response.data;
};

export const updateDepartmentStatus = async (companyId, departmentId, isActive) => {
    const response = await api.patch(
        `companies/${companyId}/departments/${departmentId}/status/`,
        { is_active: isActive }
    );
    return response.data;
};