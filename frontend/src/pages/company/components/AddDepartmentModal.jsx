import { X, Network } from "lucide-react";
import { useState, useEffect } from "react";
import { createDepartment } from "../../../services/departmentService";
import toast from "react-hot-toast";

function AddDepartmentModal({
    isOpen,
    onClose,
    companyId,
    onSuccess
}) {
    const [formData, setFormData] = useState({
        name: "",
        code: "",
        description: ""
    });

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setFormData({
                name: "",
                code: "",
                description: ""
            });
        }
    }, [isOpen, companyId]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: name === "code" ? value.toUpperCase() : value
        }));
    };

    const handleSubmit = async () => {

        if (loading) return;

        const payload = {
            name: formData.name.trim(),
            code: formData.code.trim().toUpperCase(),
            description: formData.description.trim()
        };

        if (!companyId) {
            toast.error("No company selected.");
            return;
        }

        if (!payload.name) {
            toast.error("Department name is required.");
            return;
        }

        if (!payload.code) {
            toast.error("Department code is required.");
            return;
        }

        if (payload.name.length > 150 || payload.code.length > 30) {
            toast.error("Department name or code exceeds the character limit.");
            return;
        }

        try {

            setLoading(true);

            const department = await createDepartment(companyId, payload);

            toast.success("Department created successfully.");

            onSuccess?.(department);
            onClose();

        } catch (error) {

            const errors = error.response?.data;

            const message =
                typeof errors === "string"
                    ? errors
                    : errors
                        ? Object.values(errors).flat().join(" ")
                        : "Failed to create department.";

            toast.error(message || "Failed to create department.");

        } finally {

            setLoading(false);

        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={() => {
                if (!loading) onClose();
            }}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="add-department-title"
                className="w-full max-w-lg rounded-2xl bg-white shadow-2xl dark:bg-[#272433]"
                onClick={(e) => e.stopPropagation()}
            >

                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-white/10">

                    <div className="flex items-center gap-3">

                        <div className="rounded-xl bg-violet-100 p-3 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                            <Network size={22} />
                        </div>

                        <div>
                            <h2
                                id="add-department-title"
                                className="text-lg font-semibold text-gray-900 dark:text-white"
                            >
                                Add Department
                            </h2>

                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Create a new department.
                            </p>
                        </div>

                    </div>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => {
                            if (!loading) onClose();
                        }}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10"
                    >
                        <X size={20} />
                    </button>

                </div>

                {/* Modal Body */}
                <div className="space-y-5 p-6">

                    {/* Department Name */}
                    <div>
                        <label
                            htmlFor="department-name"
                            className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                        >
                            Department Name <span className="text-red-500">*</span>
                        </label>

                        <input
                            id="department-name"
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter department name"
                            maxLength={150}
                            required
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-violet-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                        />
                    </div>

                    {/* Department Code */}
                    <div>
                        <label
                            htmlFor="department-code"
                            className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                        >
                            Department Code <span className="text-red-500">*</span>
                        </label>

                        <input
                            id="department-code"
                            type="text"
                            name="code"
                            value={formData.code}
                            onChange={handleChange}
                            placeholder="e.g. HR, IT, FIN"
                            maxLength={30}
                            required
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm uppercase outline-none transition focus:border-violet-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                        />

                        <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                            A unique department code within your company.
                        </p>
                    </div>

                    {/* Description */}
                    <div>
                        <label
                            htmlFor="department-description"
                            className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300"
                        >
                            Description
                            <span className="ml-1 text-xs font-normal text-gray-400">
                                (Optional)
                            </span>
                        </label>

                        <textarea
                            id="department-description"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Enter department description..."
                            rows={4}
                            className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-violet-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                        />
                    </div>

                </div>

                {/* Modal Footer */}
                <div className="flex justify-end gap-3 border-t border-gray-200 p-5 dark:border-white/10">

                    <button
                        type="button"
                        disabled={loading}
                        onClick={() => {
                            if (!loading) onClose();
                        }}
                        className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 disabled:opacity-50 dark:border-white/10 dark:text-gray-300"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={loading}
                        className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? "Creating..." : "Create Department"}
                    </button>

                </div>

            </div>
        </div>
    );
}

export default AddDepartmentModal;