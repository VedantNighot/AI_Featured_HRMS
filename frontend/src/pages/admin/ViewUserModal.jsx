import {
    X,
    User,
    Mail,
    ShieldCheck,
    Calendar,
    Pencil,
    Building2,
    Ban,
    CheckCircle2
} from "lucide-react";
import { useState, useEffect } from "react";
import {
    getMemberships,
    updateMembershipStatus
} from "../../services/membershipService";

import MembershipStatusModal from "./MembershipStatusModal";
import EditMembershipRoleModal from "./EditMembershipRoleModal";
import toast from "react-hot-toast";


function ViewUserModal({ isOpen, user, onClose, onEdit, canEdit }) {
    const [memberships, setMemberships] = useState([]);
    const [membershipLoading, setMembershipLoading] = useState(false);
    const [membershipError, setMembershipError] = useState("");
    const [selectedMembership, setSelectedMembership] = useState(null);
    const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
    const [isMembershipStatusModalOpen, setIsMembershipStatusModalOpen] = useState(false);
    const [membershipStatusLoading, setMembershipStatusLoading] = useState(false);

    const handleEditRole = (membership) => {
        setSelectedMembership(membership);
        setIsRoleModalOpen(true);
    };

    const handleMembershipStatus = (membership) => {
        setSelectedMembership(membership);
        setIsMembershipStatusModalOpen(true);
    };
    const handleConfirmMembershipStatus = async () => {
        if (!selectedMembership || membershipStatusLoading) return;

        const newStatus = !selectedMembership.is_active;

        try {
            setMembershipStatusLoading(true);

            await updateMembershipStatus(
                selectedMembership.id,
                newStatus
            );

            toast.success(
                newStatus
                    ? "Membership activated successfully."
                    : "Membership deactivated successfully."
            );

            setIsMembershipStatusModalOpen(false);
            setSelectedMembership(null);

            await refreshMemberships();

        } catch (error) {
            const errors = error.response?.data;

            const message = errors && typeof errors === "object"
                ? Object.values(errors).flat().join(" ")
                : "Failed to update membership status.";

            toast.error(message);

        } finally {
            setMembershipStatusLoading(false);
        }
    };

    useEffect(() => {
        if (!isOpen || !user) return;

        let cancelled = false;

        setMemberships([]);
        setMembershipError("");
        setMembershipLoading(false);

        if (user.is_superuser) return;

        const fetchMemberships = async () => {
            try {
                setMembershipLoading(true);

                const data = await getMemberships({
                    user: user.id,
                });

                if (!cancelled) {
                    setMemberships(data);
                }

            } catch (error) {
                if (!cancelled) {
                    setMembershipError("Failed to load company memberships.");
                }
            } finally {
                if (!cancelled) {
                    setMembershipLoading(false);
                }
            }
        };

        fetchMemberships();

        return () => {
            cancelled = true;
        };

    }, [isOpen, user]);
    const refreshMemberships = async () => {
        try {
            setMembershipLoading(true);
            setMembershipError("");

            const data = await getMemberships({
                user: user.id,
            });

            setMemberships(data);

        } catch (error) {
            setMembershipError("Failed to refresh memberships.");
            toast.error("Failed to refresh memberships.");

        } finally {
            setMembershipLoading(false);
        }
    };
    if (!isOpen || !user) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

            <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl dark:bg-[#272433]">

                <div className="flex items-center justify-between border-b border-gray-200 p-6 dark:border-white/10">

                    <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                        User Details
                    </h2>

                    <button
                        onClick={onClose}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 dark:hover:bg-white/10"
                    >
                        <X size={20} />
                    </button>

                </div>

                {/* Profile Banner */}
                <div className="relative overflow-hidden bg-gradient-to-r from-violet-700 to-indigo-600 px-6 py-8">

                    <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10" />
                    <div className="absolute -bottom-20 right-20 h-48 w-48 rounded-full bg-white/5" />

                    <div className="relative flex items-center gap-5">

                        {/* Avatar */}
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/20 text-3xl font-bold text-white">
                            {user.username.charAt(0).toUpperCase()}
                        </div>

                        {/* User Information */}
                        <div>
                            <h3 className="text-2xl font-bold text-white">
                                {`${user.first_name || ""} ${user.last_name || ""}`.trim() || user.username}
                            </h3>

                            <p className="mt-1 text-sm text-violet-200">
                                @{user.username}
                            </p>

                            <div className="mt-3 flex flex-wrap items-center gap-2">

                                <span className="rounded-lg bg-white/15 px-3 py-1 text-xs font-medium text-white">
                                    {user.is_superuser ? "Super Admin" : "Regular User"}
                                </span>

                                <span className={`rounded-lg px-3 py-1 text-xs font-medium ${user.is_active
                                    ? "bg-green-400/20 text-green-100"
                                    : "bg-red-400/20 text-red-100"
                                    }`}>
                                    {user.is_active ? "Active" : "Inactive"}
                                </span>

                            </div>
                        </div>

                    </div>
                </div>
                {/* User Information Cards */}
                <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-2">

                    {[
                        {
                            label: "Email Address",
                            value: user.email || "Not provided",
                            icon: Mail,
                        },
                        {
                            label: "Username",
                            value: user.username,
                            icon: User,
                        },
                        {
                            label: "Account Type",
                            value: user.is_superuser ? "Super Admin" : "Regular User",
                            icon: ShieldCheck,
                        },
                        {
                            label: "Joined On",
                            value: new Date(user.date_joined).toLocaleDateString("en-IN"),
                            icon: Calendar,
                        },
                    ].map(({ label, value, icon: Icon }) => (
                        <div
                            key={label}
                            className="rounded-xl border border-gray-200 p-4 dark:border-white/10"
                        >
                            <div className="mb-3 flex items-center gap-2 text-violet-600 dark:text-violet-400">
                                <Icon size={18} />
                                <span className="text-xs font-medium">
                                    {label}
                                </span>
                            </div>

                            <p className="break-all text-sm font-semibold text-gray-900 dark:text-white">
                                {value}
                            </p>
                        </div>
                    ))}

                </div>
                {!user.is_superuser && (
                    <div className="px-6 pb-6">

                        <div className="mb-4 flex items-center gap-2">
                            <Building2 size={18} className="text-violet-500" />

                            <h3 className="font-semibold text-gray-900 dark:text-white">
                                Assigned Companies ({memberships.length})
                            </h3>
                        </div>

                        {membershipLoading ? (
                            <p className="text-sm text-gray-500">
                                Loading memberships...
                            </p>
                        ) : membershipError ? (
                            <p className="text-sm text-red-500">
                                {membershipError}
                            </p>
                        ) : memberships.length === 0 ? (
                            <div className="rounded-xl border border-dashed border-gray-300 p-5 text-center text-sm text-gray-500 dark:border-white/10">
                                No companies assigned yet.
                            </div>
                        ) : (
                            <div className="max-h-48 space-y-3 overflow-y-auto">

                                {memberships.map((membership) => (
                                    <div
                                        key={membership.id}
                                        className="grid grid-cols-[minmax(0,1fr)_80px_72px] items-center gap-3 rounded-xl border border-gray-200 p-3 dark:border-white/10"
                                    >
                                        <div className="flex items-center gap-3">

                                            <div className="rounded-lg bg-violet-100 p-2.5 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                                                <Building2 size={20} />
                                            </div>

                                            <div>
                                                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                                    {membership.company_name}
                                                </p>

                                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                                    {membership.role_display}
                                                </p>
                                            </div>

                                        </div>

                                        <span className={`w-[76px] rounded-full px-2 py-1 text-center text-xs font-medium ${membership.is_active
                                            ? "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400"
                                            : "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400"
                                            }`}>
                                            {membership.is_active ? "Active" : "Inactive"}
                                        </span>
                                        <div className="flex items-center gap-1">

                                            <button
                                                type="button"
                                                title="Edit Role"
                                                aria-label="Edit Role"
                                                onClick={() => handleEditRole(membership)}
                                                className="rounded-lg p-2 text-gray-500 transition hover:bg-violet-100 hover:text-violet-600 dark:hover:bg-violet-500/15"
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                type="button"
                                                title={membership.is_active ? "Deactivate Membership" : "Activate Membership"}
                                                aria-label={membership.is_active ? "Deactivate Membership" : "Activate Membership"}
                                                onClick={() => handleMembershipStatus(membership)}
                                                className={`rounded-lg p-2 transition ${membership.is_active
                                                    ? "text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10"
                                                    : "text-green-500 hover:bg-green-50 dark:hover:bg-green-500/10"
                                                    }`}
                                            >
                                                {membership.is_active
                                                    ? <Ban size={16} />
                                                    : <CheckCircle2 size={16} />}
                                            </button>

                                        </div>

                                    </div>
                                ))}

                            </div>
                        )}

                    </div>
                )}
                {/* Modal Footer */}
                <div className="flex justify-end gap-3 border-t border-gray-200 p-6 dark:border-white/10">

                    <button
                        onClick={onClose}
                        className="rounded-xl border border-gray-200 px-5 py-2.5 text-sm font-medium text-gray-600 dark:border-white/10 dark:text-gray-300"
                    >
                        Close
                    </button>

                    {canEdit && (
                        <button
                            onClick={() => onEdit(user)}
                            className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700"
                        >
                            <Pencil size={16} />
                            Edit User
                        </button>
                    )}

                </div>

            </div>
            <EditMembershipRoleModal
                isOpen={isRoleModalOpen}
                membership={selectedMembership}
                onClose={() => {
                    setIsRoleModalOpen(false);
                    setSelectedMembership(null);
                }}
                onSuccess={refreshMemberships}
            />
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

export default ViewUserModal;