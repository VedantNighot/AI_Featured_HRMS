import api from "../api/axios";


export const getEmployees = async (companyId) => {
    const response = await api.get(
        `companies/${companyId}/employees/`
    );
    return response.data;
};

export const getEmployee = async (companyId, employeeId) => {
    const response = await api.get(
        `companies/${companyId}/employees/${employeeId}/`
    );
    return response.data;
};
// Get Designations
export const getDesignations = async (companyId) => {
    const response = await api.get(
        `companies/${companyId}/designations/`
    );

    return response.data;
};

// Get Employment Types
export const getEmploymentTypes = async (companyId) => {
    const response = await api.get(
        `companies/${companyId}/employment-types/`
    );

    return response.data;
};

export const createEmployee = async (companyId, data) => {
    const response = await api.post(
        `companies/${companyId}/employees/`,
        data
    );
    return response.data;
};

export const updateEmployee = async (companyId, employeeId, data) => {
    const response = await api.patch(
        `companies/${companyId}/employees/${employeeId}/`,
        data
    );
    return response.data;
};

export const updateEmployeeStatus = async (
    companyId,
    employeeId,
    employmentStatus
) => {
    const response = await api.patch(
        `companies/${companyId}/employees/${employeeId}/status/`,
        { employment_status: employmentStatus }
    );
    return response.data;
};