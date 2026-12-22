import { Network, Plus, CheckCircle2, XCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { useCompany } from "../../hooks/useCompany";
import { getDepartments } from "../../services/departmentService";
import DashboardStatCard from "./components/DashboardStatCard";

function Departments() {

    const { activeMembership } = useCompany();

    const companyId = activeMembership?.company;

    const canManage = ["company_admin", "hr_manager"].includes(
        activeMembership?.role
    );

    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {

        if (!companyId) {
            setDepartments([]);
            setLoading(false);
            return;
        }

        let cancelled = false;

        const fetchDepartments = async () => {
            try {
                setLoading(true);
                setError("");
                setDepartments([]);

                const data = await getDepartments(companyId);

                if (!cancelled) {
                    setDepartments(data);
                }

            } catch (err) {
                if (!cancelled) {
                    setError("Failed to load departments.");
                }

            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchDepartments();

        return () => {
            cancelled = true;
        };

    }, [companyId]);

    const totalDepartments = departments.length;

    const activeDepartments = departments.filter(
        (department) => department.is_active
    ).length;

    const inactiveDepartments = departments.filter(
        (department) => !department.is_active
    ).length;

    return (
        <div className="space-y-6">

            {/* Page Header */}
            <div className="flex flex-wrap items-center justify-between gap-4">

                <div className="flex items-center gap-3">

                    <div className="rounded-xl bg-violet-100 p-3 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                        <Network size={24} />
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                            Departments
                        </h1>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Manage your organizational departments.
                        </p>
                    </div>

                </div>

                {canManage && (
                    <button
                        disabled
                        className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <Plus size={18} />
                        Add Department
                    </button>
                )}

            </div>

            {/* Loading State */}
{loading && (
    <p className="text-sm text-gray-500 dark:text-gray-400">
        Loading departments...
    </p>
)}

{/* Error State */}
{error && (
    <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
        {error}
    </div>
)}

{/* Department Statistics */}
            {!loading && !error && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

                    <DashboardStatCard
                        title="Total Departments"
                        value={totalDepartments}
                        icon={Network}
                        description="All departments"
                    />

                    <DashboardStatCard
                        title="Active Departments"
                        value={activeDepartments}
                        icon={CheckCircle2}
                        iconClass="bg-green-100 text-green-600 dark:bg-green-500/15 dark:text-green-400"
                        description="Currently active"
                    />

                    <DashboardStatCard
                        title="Inactive Departments"
                        value={inactiveDepartments}
                        icon={XCircle}
                        iconClass="bg-red-100 text-red-600 dark:bg-red-500/15 dark:text-red-400"
                        description="Currently inactive"
                    />

                </div>
            )}

        </div>
    );
}

export default Departments;