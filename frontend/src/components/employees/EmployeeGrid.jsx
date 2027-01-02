import {
    Eye,
    Pencil,
    Users,
    Network,
    BriefcaseBusiness,
    Clock,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

const statusStyles = {
    active: "bg-emerald-500/10 text-emerald-500",
    probation: "bg-amber-500/10 text-amber-500",
    notice_period: "bg-orange-500/10 text-orange-500",
    inactive: "bg-gray-500/10 text-gray-500",
    resigned: "bg-gray-500/10 text-gray-500",
    terminated: "bg-red-500/10 text-red-500",
};
const EmployeeGrid = ({
    employees = [],
    canManage = false,
}) => {
    const navigate = useNavigate();
    if (employees.length === 0) {
        return (
            <div className="flex flex-col items-center rounded-2xl border border-gray-200/70 bg-white py-16 dark:border-white/5 dark:bg-[#272433]">
                <Users size={40} className="text-gray-400" />

                <p className="mt-4 font-medium text-gray-900 dark:text-white">
                    No employees found
                </p>
            </div>
        );
    }


    return (

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {employees.map((employee) => (
                <div
                    key={employee.id}
                    className="min-w-0 rounded-2xl border border-gray-200/70 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-white/5 dark:bg-[#272433]"
                >
                    {/* Avatar and Status */}
                    <div className="flex items-center justify-between gap-3">
                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-lg font-semibold text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                            {employee.first_name?.[0]}
                            {employee.last_name?.[0]}
                        </div>

                        <span
                            className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[employee.employment_status] ||
                                "bg-gray-500/10 text-gray-500"
                                }`}
                        >
                            {employee.employment_status?.replaceAll("_", " ")}
                        </span>
                    </div>

                    {/* Employee Name */}
                    <div className="mt-4">
                        <h3 className="break-words font-semibold text-gray-900 dark:text-white">
                            {employee.full_name}
                        </h3>

                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            {employee.employee_code}
                        </p>
                    </div>

                    {/* Employee Information */}
                    <div className="mt-4 space-y-3 border-y border-gray-100 py-4 text-sm text-gray-600 dark:border-white/5 dark:text-gray-300">

                        <div className="flex items-center gap-3">
                            <Network
                                size={17}
                                className="shrink-0 text-gray-400"
                            />
                            <span className="min-w-0 break-words">
                                {employee.department_name || "—"}
                            </span>
                        </div>

                        <div className="flex items-center gap-3">
                            <BriefcaseBusiness
                                size={17}
                                className="shrink-0 text-gray-400"
                            />
                            <span className="min-w-0 break-words">
                                {employee.designation_name || "—"}
                            </span>
                        </div>

                        <div className="flex items-center gap-3">
                            <Clock
                                size={17}
                                className="shrink-0 text-gray-400"
                            />
                            <span className="min-w-0 break-words">
                                {employee.employment_type_name || "—"}
                            </span>
                        </div>

                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() =>
                                navigate(`/company/employees/${employee.id}`)
                            }
                            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-violet-500/10 px-3 py-2.5 text-sm font-medium text-violet-600 transition hover:bg-violet-500/20 dark:text-violet-400"
                        >
                            <Eye size={17} />
                            View Profile
                        </button>

                        {canManage && (
                            <button
                                type="button"
                                onClick={() =>
                                    navigate(`/company/employees/${employee.id}`, {
                                        state: { openEdit: true },
                                    })
                                }
                                aria-label="Edit employee"
                                className="rounded-lg p-2 text-violet-500 transition hover:bg-violet-500/10"                            >
                                <Pencil size={17} />
                            </button>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default EmployeeGrid;