import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL,
    headers:{
        "Content-Type":"application/json",
    },
    timeout:15000,
});

api.interceptors.request.use(
    (config) => {
        const token = sessionStorage.getItem("access_token");

        if(token){
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error)=>{
        return Promise.reject(error);
    }
);

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const originalRequest = error.config;

        if(
            error.response?.status === 401 && 
            originalRequest && 
            !originalRequest._retry &&
            !originalRequest.url.includes("auth/login/") && 
            !originalRequest.url.includes("auth/refresh/")
        ){
            originalRequest._retry = true;
            const refresh = sessionStorage.getItem("refresh_token");
            if(refresh){
                try{
                    const response = await axios.post(
                        `${api.defaults.baseURL}auth/refresh/`,
                        {refresh}
                    );
                    const newAccessToken = response.data.access;

                    sessionStorage.setItem(
                        "access_token",
                        newAccessToken
                    );

                    originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;

                    return api(originalRequest);
                }catch (refreshError){
                    sessionStorage.removeItem("access_token");
                    sessionStorage.removeItem("refresh_token");

                    window.location.replace("/login");
                    return Promise.reject(refreshError);
                }
            }

            sessionStorage.removeItem("access_token");
            window.location.replace("/login");
        }
        return Promise.reject(error);
    }
);

export default api;

