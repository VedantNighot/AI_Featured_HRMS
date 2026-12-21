import { useState, useEffect } from "react";
import { X, Building2, ShieldCheck } from "lucide-react";
import { getCompanies } from "../../services/companyService";
import {
    createMembership,
    getMemberships,
} from "../../services/membershipService";
import toast from "react-hot-toast";

function AssignCompanyModal({ isOpen, user, onClose, onSuccess }) {

    const [companies, setCompanies] = useState([]);
    const [memberships, setMemberships] = useState([]);
    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(false);

    const [formData, setFormData] = useState({
        company: "",
        role: "employee",
    });

    const roles = [
        { value: "company_admin", label: "Company Admin" },
        { value: "hr_manager", label: "HR Manager" },
        { value: "manager", label: "Manager" },
        { value: "employee", label: "Employee" },
    ];
    useEffect(() => {
        if (!isOpen || !user || user.is_superuser) return;

        let cancelled = false;

        setFormData({
            company: "",
            role: "employee",
        });

        setCompanies([]);
        setMemberships([]);

        const fetchData = async () => {
            try {
                setFetchLoading(true);

                const [companiesData, membershipsData] = await Promise.all([
                    getCompanies(),
                    getMemberships({ user: user.id }),
                ]);

                if (cancelled) return;

                setCompanies(
                    companiesData.filter((company) => company.is_active)
                );

                setMemberships(membershipsData);

            } catch (error) {
                if (!cancelled) {
                    toast.error("Failed to load companies and memberships.");
                }
            } finally {
                if (!cancelled) setFetchLoading(false);
            }
        };

        fetchData();

        return () => {
            cancelled = true;
        };
    }, [isOpen, user]);

    const availableCompanies = companies.filter(
        (company) => !memberships.some(
            (membership) => membership.company === company.id
        )
    );
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading || fetchLoading || !user || user.is_superuser) return;

        if (!user.is_active) {
            toast.error("Cannot assign an inactive user.");
            return;
        }

        if (!formData.company) {
            toast.error("Please select a company.");
            return;
        }

        if (!availableCompanies.some(
            (company) => company.id === formData.company
        )) {
            toast.error("Selected company is not available.");
            return;
        }

        if (!roles.some((role) => role.value === formData.role)) {
            toast.error("Please select a valid role.");
            return;
        }

        try {
            setLoading(true);

            await createMembership({
                user: user.id,
                company: formData.company,
                role: formData.role,
                is_active: true,
            });

            toast.success("Company assigned successfully.");

            onClose();
            onSuccess?.();

        } catch (error) {
            const errors = error.response?.data;

            const message = errors && typeof errors === "object"
                ? Object.values(errors).flat().join(" ")
                : "Failed to assign company.";

            toast.error(message);

        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !user || user.is_superuser) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">

            <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl dark:bg-[#272433]">

                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-6 dark:border-white/10">

                    <div className="flex items-center gap-3">

                        <div className="rounded-xl bg-violet-100 p-3 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                            <Building2 size={24} />
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                                Assign Company
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Assign company and role to @{user.username}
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

                {/* Company Selection */}
                <div className="px-6 pt-6">

                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Select Company <span className="text-red-500">*</span>
                    </label>

                    <select
                        value={formData.company}
                        onChange={(e) =>
                            setFormData((prev) => ({
                                ...prev,
                                company: e.target.value,
                            }))
                        }
                        disabled={fetchLoading || loading || availableCompanies.length === 0}
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500 disabled:opacity-50 dark:border-white/10 dark:bg-[#272433] dark:text-white"
                    >
                        <option value="">
                            {fetchLoading
                                ? "Loading companies..."
                                : "Select a company"}
                        </option>

                        {availableCompanies.map((company) => (
                            <option key={company.id} value={company.id}>
                                {company.name}
                            </option>
                        ))}
                    </select>

                    <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        Only active companies not already assigned to this user are available.
                    </p>

                </div>

                {/* Role Selection */}
                <div className="px-6 py-6">

                    <label className="mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Assign Role <span className="text-red-500">*</span>
                    </label>

                    <select
                        value={formData.role}
                        onChange={(e) =>
                            setFormData((prev) => ({
                                ...prev,
                                role: e.target.value,
                            }))
                        }
                        disabled={loading || fetchLoading}
                        className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-violet-500 disabled:opacity-50 dark:border-white/10 dark:bg-[#272433] dark:text-white"
                    >
                        {roles.map((role) => (
                            <option key={role.value} value={role.value}>
                                {role.label}
                            </option>
                        ))}
                    </select>

                    <div className="mt-4 flex items-start gap-3 rounded-xl bg-violet-50 p-4 dark:bg-violet-500/10">

                        <ShieldCheck
                            size={20}
                            className="shrink-0 text-violet-600 dark:text-violet-400"
                        />

                        <p className="text-xs leading-relaxed text-violet-700 dark:text-violet-300">
                            The selected role determines the user's intended
                            access within the assigned company.
                        </p>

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
                        disabled={
                            loading ||
                            fetchLoading ||
                            !formData.company ||
                            !user.is_active
                        }
                        className="flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Building2 size={16} />
                        {loading ? "Assigning..." : "Assign Company"}
                    </button>

                </div>

            </div>

        </div>
    );
}

export default AssignCompanyModal;