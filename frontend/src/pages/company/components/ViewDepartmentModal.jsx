import { X, Network, CalendarDays, Hash } from "lucide-react";

function ViewDepartmentModal({ isOpen, department, onClose }) {

    if (!isOpen || !department) return null;

    const formatDate = (date) => {
        return date
            ? new Date(date).toLocaleDateString("en-IN")
            : "—";
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="department-details-title"
                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-[#272433]"
                onClick={(e) => e.stopPropagation()}
            >

                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-white/10">

                    <h2
                        id="department-details-title"
                        className="text-lg font-semibold text-gray-900 dark:text-white"
                    >
                        Department Details
                    </h2>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10"
                    >
                        <X size={20} />
                    </button>

                </div>

                {/* Modal Body */}
                <div className="space-y-5 p-6">

                    {/* Department Overview */}
                    <div className="rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 p-5 text-white">

                        <div className="flex items-center gap-4">

                            <div className="rounded-xl bg-white/20 p-3">
                                <Network size={28} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <h3 className="break-words text-xl font-semibold">
                                    {department.name}
                                </h3>

                                <p className="text-sm text-violet-100">
                                    {department.code}
                                </p>
                            </div>

                            <span className={`rounded-full px-3 py-1 text-xs font-medium ${
                                department.is_active
                                    ? "bg-green-100 text-green-700"
                                    : "bg-red-100 text-red-700"
                            }`}>
                                {department.is_active ? "Active" : "Inactive"}
                            </span>

                        </div>

                    </div>

                    {/* Department Information */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">

                            <Hash size={18} className="mb-2 text-violet-500" />

                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Department Code
                            </p>

                            <p className="mt-1 break-words font-semibold text-gray-900 dark:text-white">
                                {department.code}
                            </p>

                        </div>

                        <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">

                            <CalendarDays size={18} className="mb-2 text-violet-500" />

                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Created At
                            </p>

                            <p className="mt-1 font-semibold text-gray-900 dark:text-white">
                                {formatDate(department.created_at)}
                            </p>

                        </div>

                    </div>

                    {/* Description */}
                    <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">

                        <h4 className="mb-2 text-sm font-semibold text-gray-900 dark:text-white">
                            Description
                        </h4>

                        <p className="whitespace-pre-wrap break-words text-sm text-gray-500 dark:text-gray-400">
                            {department.description || "No description provided."}
                        </p>

                    </div>

                    {/* Last Updated */}
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        Last updated: {formatDate(department.updated_at)}
                    </p>

                </div>

                {/* Modal Footer */}
                <div className="flex justify-end border-t border-gray-200 p-5 dark:border-white/10">

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700"
                    >
                        Close
                    </button>

                </div>

            </div>
        </div>
    );
}

export default ViewDepartmentModal;