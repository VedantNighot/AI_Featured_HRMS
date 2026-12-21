import { X, UserPlus, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { createUser } from "../../services/userService";
import toast from "react-hot-toast";

function AddUserModal({ isOpen, onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        username: "",
        first_name: "",
        last_name: "",
        email: "",
        password: "",
        is_active: true,
    });

    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        if (!formData.username.trim() ||
            !formData.email.trim() ||
            !formData.password) {
            toast.error("Please fill all required fields.");
            return;
        }

        try {
            setLoading(true);

            await createUser({
                ...formData,
                username: formData.username.trim(),
                email: formData.email.trim(),
            });

            toast.success("User created successfully.");

            setFormData({
                username: "",
                first_name: "",
                last_name: "",
                email: "",
                password: "",
                is_active: true,
            });

            setShowPassword(false);
            onClose();
            onSuccess?.();

        } catch (error) {
            const data = error.response?.data;

            const message = typeof data === "object" && data !== null
                ? Object.values(data).flat().join(" ")
                : "Failed to create user.";

            toast.error(message || "Failed to create user.");

        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

            <div className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-[#272433]">

                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-6 dark:border-white/10">

                    <div className="flex items-center gap-3">

                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                            <UserPlus size={24} />
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                                Add New User
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Create a new platform user account.
                            </p>
                        </div>

                    </div>

                    <button
                        onClick={onClose}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10"
                    >
                        <X size={20} />
                    </button>

                </div>

                {/* Form Body */}
                <div className="space-y-5 p-6">

                    {/* First Name and Last Name */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {[
                            { name: "first_name", label: "First Name", placeholder: "Enter first name" },
                            { name: "last_name", label: "Last Name", placeholder: "Enter last name" },
                        ].map((field) => (
                            <div key={field.name}>
                                <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                    {field.label}
                                </label>

                                <input
                                    type="text"
                                    value={formData[field.name]}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            [field.name]: e.target.value,
                                        }))
                                    }
                                    placeholder={field.placeholder}
                                    className="w-full rounded-xl border border-gray-200 bg-transparent px-4 py-3 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:text-white"
                                />
                            </div>
                        ))}
                    </div>

                    {/* Username and Email */}
                    {[
                        { name: "username", label: "Username", type: "text", placeholder: "Enter username" },
                        { name: "email", label: "Email Address", type: "email", placeholder: "Enter email address" },
                    ].map((field) => (
                        <div key={field.name}>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                {field.label} <span className="text-red-500">*</span>
                            </label>

                            <input
                                type={field.type}
                                value={formData[field.name]}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        [field.name]: e.target.value,
                                    }))
                                }
                                placeholder={field.placeholder}
                                required
                                className="w-full rounded-xl border border-gray-200 bg-transparent px-4 py-3 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:text-white"
                            />
                        </div>
                    ))}

                    {/* Password */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Password <span className="text-red-500">*</span>
                        </label>

                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={formData.password}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        password: e.target.value,
                                    }))
                                }
                                placeholder="Enter password"
                                autoComplete="new-password"
                                required
                                className="w-full rounded-xl border border-gray-200 bg-transparent px-4 py-3 pr-12 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:text-white"
                            />

                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    {/* Account Status */}
                    <div className="flex items-center justify-between rounded-xl border border-gray-200 p-4 dark:border-white/10">
                        <div>
                            <p className="text-sm font-medium text-gray-900 dark:text-white">
                                Active Account
                            </p>

                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                Allow this user to sign in to the platform.
                            </p>
                        </div>

                        <button
                            type="button"
                            role="switch"
                            aria-label="Active account"
                            aria-checked={formData.is_active}
                            onClick={() =>
                                setFormData((prev) => ({
                                    ...prev,
                                    is_active: !prev.is_active,
                                }))
                            }
                            className={`relative h-6 w-11 rounded-full transition ${formData.is_active ? "bg-violet-600" : "bg-gray-400"
                                }`}
                        >
                            <span
                                className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white transition-transform ${formData.is_active ? "translate-x-5" : "translate-x-0"
                                    }`}
                            />
                        </button>
                    </div>

                </div>

                {/* Modal Footer */}
                <div className="flex justify-end gap-3 border-t border-gray-200 p-6 dark:border-white/10">

                    <button
                        onClick={onClose}
                        className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 dark:border-white/10 dark:text-gray-300"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <UserPlus size={18} />
                        {loading ? "Creating..." : "Create User"}
                    </button>

                </div>

            </div>

        </div>
    );
}

export default AddUserModal;