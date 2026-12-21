import { useState, useEffect } from "react";
import { X, KeyRound, Eye, EyeOff } from "lucide-react";
import { resetUserPassword } from "../../services/userService";
import toast from "react-hot-toast";

function ResetPasswordModal({ isOpen, user, onClose }) {

    const [formData, setFormData] = useState({
        new_password: "",
        confirm_password: "",
    });

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        setFormData({
            new_password: "",
            confirm_password: "",
        });

        setShowPassword(false);
        setShowConfirmPassword(false);
    }, [isOpen, user]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading || !user || user.is_superuser) return;

        if (!formData.new_password || !formData.confirm_password) {
            toast.error("Both password fields are required.");
            return;
        }

        if (formData.new_password.length < 8) {
            toast.error("Password must contain at least 8 characters.");
            return;
        }

        if (formData.new_password !== formData.confirm_password) {
            toast.error("Passwords do not match.");
            return;
        }

        try {
            setLoading(true);

            await resetUserPassword(user.id, formData);

            toast.success("Password reset successfully.");

            setFormData({
                new_password: "",
                confirm_password: "",
            });

            onClose();

        } catch (error) {
            const errors = error.response?.data;

            const message = errors && typeof errors === "object"
                ? Object.values(errors).flat().join(" ")
                : "Failed to reset password.";

            toast.error(message);

        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !user || user.is_superuser) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

            <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl dark:bg-[#272433]">

                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-6 dark:border-white/10">

                    <div className="flex items-center gap-3">

                        <div className="rounded-xl bg-violet-100 p-3 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                            <KeyRound size={24} />
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                                Reset Password
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Reset password for @{user.username}
                            </p>
                        </div>

                    </div>

                    <button
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10"
                    >
                        <X size={20} />
                    </button>

                </div>

                {/* Password Form */}
                <div className="space-y-5 p-6">

                    {/* New Password */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            New Password <span className="text-red-500">*</span>
                        </label>

                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                name="new_password"
                                value={formData.new_password}
                                onChange={handleChange}
                                placeholder="Enter new password"
                                autoComplete="new-password"
                                className="w-full rounded-xl border border-gray-200 bg-transparent py-3 pl-4 pr-12 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:text-white"
                            />

                            <button
                                type="button"
                                aria-label="Toggle password visibility"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    {/* Confirm Password */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Confirm Password <span className="text-red-500">*</span>
                        </label>

                        <div className="relative">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                name="confirm_password"
                                value={formData.confirm_password}
                                onChange={handleChange}
                                placeholder="Confirm new password"
                                autoComplete="new-password"
                                className="w-full rounded-xl border border-gray-200 bg-transparent py-3 pl-4 pr-12 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:text-white"
                            />

                            <button
                                type="button"
                                aria-label="Toggle confirm password visibility"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400"
                            >
                                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>

                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        Use a strong password with at least 8 characters.
                    </p>

                </div>

                {/* Modal Footer */}
                <div className="flex justify-end gap-3 border-t border-gray-200 p-6 dark:border-white/10">

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 disabled:opacity-50 dark:border-white/10 dark:text-gray-300"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={loading}
                        className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <KeyRound size={16} />
                        {loading ? "Resetting..." : "Reset Password"}
                    </button>

                </div>

            </div>

        </div>
    );
}

export default ResetPasswordModal;