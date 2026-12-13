import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import loginBg from "../../assets/images/login-bg.png";
import { useAuth } from "../../hooks/useAuth";
import { useNavigate } from "react-router-dom";

function Login() {
    const { loginUser } = useAuth();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            const user = await loginUser(username, password);

            if (user.is_superuser) {
                navigate("/admin/dashboard");
            } else {
                navigate("/company/dashboard");
            }
        } catch (err) {
            console.log("Login Error", err);
            
            setError(
                err.response?.data?.detail ||
                "Unable to sign in. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full bg-[#292534] font-sans">
            <div className="w-full min-h-screen grid grid-cols-1 md:grid-cols-2 bg-[#292534] p-3">
                {/* Left Section */}
                <div 
                    className="relative hidden md:flex flex-col justify-between rounded-xl overflow-hidden bg-cover bg-center p-10"
                    style={{backgroundImage: `url(${loginBg})` }}
                >
                    {/* Image Overlay */}
                    <div className="absolute inset-0 bg-black/15"/>
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />

                    {/* Brand */}
                    <div className="relative z-10">
                        <h1 className="text-white text-xl font-semibold tracking-tight">
                            PeopleOS AI
                        </h1>
                    </div>
                    {/* Bottom Content */}
                    <div className="relative z-10 text-container pb-6">

                        <h2 className="text-white text-2xl font-normal leading-snug tracking-tight">
                            Enpowering People,
                            <br />
                            Transforming Work
                        </h2>

                        <p className="text-white/60 text-xs mt-3">
                            Intelligent HR. Smarter Workforce. 
                        </p>

                    </div>
                </div>
                {/* Right Section */}
                <div className="flex items-center justify-center px-5 py-10 md:px-12">
                    <div className="w-full max-w-[350px]">
                        <h2 className="md:hidden text-lg font-semibol text-[#a78bfa] mb-8">
                            PeopleOS AI
                        </h2>
                        {/* heading */}
                        <h1 className="text-3xl font-medium text-white tracking-tight">
                            Welcome back
                        </h1>

                        <p className="text-xs text-[#aaa5b5] mt-3">
                            Sign in to your PeopleOS AI workspace.
                        </p>

                        {/* Login Form */}
                        <form 
                            className="mt-8 space-y-4"
                            onSubmit={handleLogin}
                        >
                            {/* Username */}
                        <div>
                            <input
                                type="text"
                                value={username}
                                onChange={(e) =>
                                    setUsername(e.target.value)
                                }
                                placeholder="Enter your username"
                                aria-label="Username"
                                autoComplete="username"
                                className="w-full h-11 bg-[#393546] border border-transparent focus:border-[#a78bfa] rounded-md px-4 text-sm text-white placeholder:text-[#8e899b] outline-none transition-all duration-200"
                                required
                            />
                        </div>

                        <div className="relative">
                            <input 
                                type={
                                    showPassword ? "text" : "password"
                                } 
                                value={password}
                                onChange={(e) => 
                                    setPassword(e.target.value)
                                }
                                placeholder="Enter your password"
                                arial-label="Password"
                                autoComplete = "current-password"
                                className="w-full h-11 bg-[#393546] border border-transparent focus:border-[#a78bfa] rounded-md pl-4 pr-11 text-sm text-white placeholder:text-[#8e899b] outline-none transition-all duration-200"
                                required
                            />
                            <button 
                                type="button"
                                onClick={
                                    () => setShowPassword(!showPassword)
                                }
                                
                                aria-label={
                                    showPassword ? "Hide password" : "Show password"
                                }
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#aaa5b5] hover:text-white cursor-pointer transition-colors"
                            >
                                {showPassword ? (
                                    <EyeOff size={17}/>
                                ):(
                                    <Eye size={17}/>
                                )}
                            </button>  
                        </div>
                            {/* Error Message */}
                            {error && (
                                <div
                                    role="alert"
                                    className="bg-red-500/10 border border-red-599/20 rounded-md px-3 py-2 text-red-400 text-xs"
                                >
                                    {error}
                                </div>    
                            )}
                            {/* Sign in Button */}
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full h-11 mt-3 bg-[#7053b5] hover:bg-[#8062c7] rounded-md text-white text-sm font-medium cursor-pointer transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            > {loading ? "Signing in ..." : "Sign In"}</button>
                        </form>
                        {/* Divider */}
                        <div className="flex items-center gap-3 mt-7">
                            <div className="flex-1 h-px bg-[#514b5e]" />
                            <span className="text-[11px] text-[#8e899b]">
                                Secure workspace
                            </span>
                            <div className="flex-1 h-px bg-[#514b5e]" />
                        </div>

                        <p className="text-center text-[11px] text-[#8e899b] mt-6">
                            @2026 PeopleOS AI. All rights reserved
                        </p>

                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;