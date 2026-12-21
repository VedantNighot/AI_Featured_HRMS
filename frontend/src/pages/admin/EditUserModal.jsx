import { useState, useEffect } from "react";
import { X, Pencil } from "lucide-react";
import { updateUser } from "../../services/userService";
import toast from "react-hot-toast";

function EditUserModal({ isOpen, user, onClose, onSuccess }) {

    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        username: "",
        email: "",
    });

    useEffect(() => {
        if (isOpen && user) {
            setFormData({
                first_name: user.first_name || "",
                last_name: user.last_name || "",
                username: user.username || "",
                email: user.email || "",
            });
        }
    }, [user, isOpen]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading) return;

        if (!formData.username.trim() || !formData.email.trim()) {
            toast.error("Username and email are required.");
            return;
        }

        try {
            setLoading(true);

            await updateUser(user.id, {
                first_name: formData.first_name.trim(),
                last_name: formData.last_name.trim(),
                username: formData.username.trim(),
                email: formData.email.trim(),
            });

            toast.success("User updated successfully.");

            onClose();
            onSuccess?.();

        } catch (error) {
            const errors = error.response?.data;

            const message = errors && typeof errors === "object"
                ? Object.values(errors).flat().join(" ")
                : "Failed to update user.";

            toast.error(message);

        } finally {
            setLoading(false);
        }
    };
    if (!isOpen || !user) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

            <div className="w-full max-w-xl rounded-2xl bg-white shadow-2xl dark:bg-[#272433]">

                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-6 dark:border-white/10">

                    <div className="flex items-center gap-3">

                        <div className="rounded-xl bg-violet-100 p-3 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                            <Pencil size={22} />
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                                Edit User
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Update user account information.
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

                {/* Edit User Form */}
                <div className="space-y-5 p-6">

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        {/* First Name */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                First Name
                            </label>

                            <input
                                type="text"
                                name="first_name"
                                value={formData.first_name}
                                onChange={handleChange}
                                placeholder="Enter first name"
                                className="w-full rounded-xl border border-gray-200 bg-transparent px-4 py-3 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:text-white"
                            />
                        </div>

                        {/* Last Name */}
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                                Last Name
                            </label>

                            <input
                                type="text"
                                name="last_name"
                                value={formData.last_name}
                                onChange={handleChange}
                                placeholder="Enter last name"
                                className="w-full rounded-xl border border-gray-200 bg-transparent px-4 py-3 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:text-white"
                            />
                        </div>

                    </div>

                    {/* Username */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Username <span className="text-red-500">*</span>
                        </label>

                        <input
                            type="text"
                            name="username"
                            value={formData.username}
                            onChange={handleChange}
                            placeholder="Enter username"
                            required
                            className="w-full rounded-xl border border-gray-200 bg-transparent px-4 py-3 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:text-white"
                        />
                    </div>

                    {/* Email Address */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Email Address <span className="text-red-500">*</span>
                        </label>

                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            placeholder="Enter email address"
                            required
                            className="w-full rounded-xl border border-gray-200 bg-transparent px-4 py-3 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:text-white"
                        />
                    </div>

                </div>

                {/* Modal Footer */}
                <div className="flex justify-end gap-3 border-t border-gray-200 p-6 dark:border-white/10">

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={loading}
                        className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? "Saving..." : "Save Changes"}
                    </button>

                </div>

            </div>

        </div>
    );
}

export default EditUserModal;