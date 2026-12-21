import { useState, useEffect } from "react";
import { X, ShieldCheck } from "lucide-react";
import { updateMembershipRole } from "../../services/membershipService";
import toast from "react-hot-toast";

function EditMembershipRoleModal({
    isOpen,
    membership,
    onClose,
    onSuccess,
}) {
    const [role, setRole] = useState("employee");
    const [loading, setLoading] = useState(false);

    const roles = [
        { value: "company_admin", label: "Company Admin" },
        { value: "hr_manager", label: "HR Manager" },
        { value: "manager", label: "Manager" },
        { value: "employee", label: "Employee" },
    ];

    useEffect(() => {
        if (isOpen && membership) {
            setRole(membership.role);
        }
    }, [isOpen, membership]);
    const handleSubmit = async () => {
        if (loading || !membership) return;

        if (role === membership.role) {
            toast.error("Please select a different role.");
            return;
        }

        if (!roles.some((item) => item.value === role)) {
            toast.error("Invalid role selected.");
            return;
        }

        try {
            setLoading(true);

            await updateMembershipRole(membership.id, role);

            toast.success("Company role updated successfully.");

            onClose();
            onSuccess?.();

        } catch (error) {
            const errors = error.response?.data;

            const message = errors && typeof errors === "object"
                ? Object.values(errors).flat().join(" ")
                : "Failed to update company role.";

            toast.error(message);

        } finally {
            setLoading(false);
        }
    };
    if (!isOpen || !membership) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">

            <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl dark:bg-[#272433]">

                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-6 dark:border-white/10">

                    <div className="flex items-center gap-3">

                        <div className="rounded-xl bg-violet-100 p-3 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                            <ShieldCheck size={24} />
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                                Edit Company Role
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                {membership.company_name}
                            </p>
                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10"
                    >
                        <X size={20} />
                    </button>

                </div>

                {/* Role Selection */}
                <div className="space-y-5 p-6">

                    {/* Current Role */}
                    <div className="rounded-xl border border-gray-200 p-4 dark:border-white/10">

                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            Current Role
                        </p>

                        <p className="mt-2 text-sm font-semibold text-violet-600 dark:text-violet-400">
                            {membership.role_display}
                        </p>

                    </div>

                    {/* New Role */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                            Select New Role
                        </label>

                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            disabled={loading}
                            className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:bg-[#272433] dark:text-white"
                        >
                            {roles.map((item) => (
                                <option key={item.value} value={item.value}>
                                    {item.label}
                                </option>
                            ))}
                        </select>
                    </div>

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
                        disabled={loading || role === membership.role}
                        className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <ShieldCheck size={16} />
                        {loading ? "Updating..." : "Update Role"}
                    </button>

                </div>

            </div>
            <MembershipStatusModal
                isOpen={isMembershipStatusModalOpen}
                membership={selectedMembership}
                loading={membershipStatusLoading}
                onClose={() => {
                    if (!membershipStatusLoading) {
                        setIsMembershipStatusModalOpen(false);
                        setSelectedMembership(null);
                    }
                }}
                onConfirm={handleConfirmMembershipStatus}
            />

        </div>
    );
}

export default EditMembershipRoleModal;