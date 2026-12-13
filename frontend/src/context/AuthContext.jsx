import {createContext, useState, useEffect } from "react";
import {login,getProfile} from "../services/authService";

export const AuthContext = createContext(null);

export function AuthProvider({children}){
    const [user,setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const restoreSession = async () => {
            const token = sessionStorage.getItem("access_token");
    
            try{
                if (token){
                    const profile = await getProfile();
                    setUser(profile);
                }
            }catch (error){
                logoutUser();
            }finally{
                setLoading(false);
            }
        };
        restoreSession();
    }, []);


    const loginUser = async (username,password) => {
        const data = await login(username, password);
        sessionStorage.setItem("access_token", data.access);
        sessionStorage.setItem("refresh_token",data.refresh);

        try{
            const profile = await getProfile();
            setUser(profile);
            return profile;
        }catch(error){
            logoutUser();
            throw error;
        }
    };

    const logoutUser = () => {
        sessionStorage.removeItem("access_token");
        sessionStorage.removeItem("refresh_token");
        setUser(null);
    }
    
    return (
        <AuthContext.Provider 
            value={{user,loginUser,logoutUser, loading}}
        >
            {children}
        </AuthContext.Provider>
    );
}