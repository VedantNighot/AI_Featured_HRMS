import { X, Pencil } from "lucide-react";
import { useState, useEffect } from "react";
import { updateDepartment } from "../../../services/departmentService";
import toast from "react-hot-toast";

function EditDepartmentModal({
    isOpen,
    department,
    companyId,
    onClose,
    onSuccess
}) {

    const [formData, setFormData] = useState({
        name: "",
        code: "",
        description: ""
    });

    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen && department) {
            setFormData({
                name: department.name || "",
                code: department.code || "",
                description: department.description || ""
            });
        }
    }, [isOpen, department, companyId]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: name === "code"
                ? value.toUpperCase()
                : value
        }));
    };

    const handleClose = () => {
        if (!loading) onClose();
    };

    const handleSubmit = async (e) => {

        e.preventDefault();

        if (loading || !companyId || !department) return;

        const payload = {
            name: formData.name.trim(),
            code: formData.code.trim().toUpperCase(),
            description: formData.description.trim()
        };

        if (!payload.name) {
            toast.error("Department name is required.");
            return;
        }

        if (!payload.code) {
            toast.error("Department code is required.");
            return;
        }

        if (payload.name.length > 150 || payload.code.length > 30) {
            toast.error("Name or code exceeds the character limit.");
            return;
        }

        if (
            payload.name === department.name &&
            payload.code === department.code &&
            payload.description === (department.description || "")
        ) {
            toast.error("No changes detected.");
            return;
        }

        try {

            setLoading(true);

            const updatedDepartment = await updateDepartment(
                companyId,
                department.id,
                payload
            );

            toast.success("Department updated successfully.");

            onSuccess?.(updatedDepartment);
            onClose();

        } catch (error) {

            const errors = error.response?.data;

            const message =
                typeof errors === "string"
                    ? errors
                    : errors
                        ? Object.values(errors).flat().join(" ")
                        : "Failed to update department.";

            toast.error(message || "Failed to update department.");

        } finally {

            setLoading(false);

        }
    };

    if (!isOpen || !department) return null;

    const inputClass =
        "w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-violet-500 disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-white";

    const labelClass =
        "mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300";

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={handleClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="edit-department-title"
                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-[#272433]"
                onClick={(e) => e.stopPropagation()}
            >

                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-white/10">

                    <div className="flex items-center gap-3">

                        <div className="rounded-xl bg-violet-100 p-3 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                            <Pencil size={22} />
                        </div>

                        <div>
                            <h2
                                id="edit-department-title"
                                className="text-lg font-semibold text-gray-900 dark:text-white"
                            >
                                Edit Department
                            </h2>

                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Update department information.
                            </p>
                        </div>

                    </div>

                    <button
                        type="button"
                        disabled={loading}
                        onClick={handleClose}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50 dark:hover:bg-white/10"
                    >
                        <X size={20} />
                    </button>

                </div>

                <form onSubmit={handleSubmit}>

                    {/* Modal Body */}
                    <div className="space-y-5 p-6">

                        {/* Department Name */}
                        <div>
                            <label
                                htmlFor="edit-department-name"
                                className={labelClass}
                            >
                                Department Name
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <input
                                id="edit-department-name"
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                maxLength={150}
                                disabled={loading}
                                required
                                className={inputClass}
                            />
                        </div>

                        {/* Department Code */}
                        <div>
                            <label
                                htmlFor="edit-department-code"
                                className={labelClass}
                            >
                                Department Code
                                <span className="ml-1 text-red-500">*</span>
                            </label>

                            <input
                                id="edit-department-code"
                                type="text"
                                name="code"
                                value={formData.code}
                                onChange={handleChange}
                                maxLength={30}
                                disabled={loading}
                                required
                                className={`${inputClass} uppercase`}
                            />

                            <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
                                A unique department code within your company.
                            </p>
                        </div>

                        {/* Description */}
                        <div>
                            <label
                                htmlFor="edit-department-description"
                                className={labelClass}
                            >
                                Description
                                <span className="ml-1 text-xs font-normal text-gray-400">
                                    (Optional)
                                </span>
                            </label>

                            <textarea
                                id="edit-department-description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={4}
                                disabled={loading}
                                className={`${inputClass} resize-none`}
                            />
                        </div>

                    </div>

                    {/* Modal Footer */}
                    <div className="flex justify-end gap-3 border-t border-gray-200 p-5 dark:border-white/10">

                        <button
                            type="button"
                            disabled={loading}
                            onClick={handleClose}
                            className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 disabled:opacity-50 dark:border-white/10 dark:text-gray-300"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {loading ? "Saving..." : "Save Changes"}
                        </button>

                    </div>

                </form>

            </div>
        </div>
    );
}

export default EditDepartmentModal;