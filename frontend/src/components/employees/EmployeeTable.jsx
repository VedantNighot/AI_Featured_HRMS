import { Eye, Pencil, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";

const statusStyles = {
    active: "bg-emerald-500/10 text-emerald-500",
    probation: "bg-amber-500/10 text-amber-500",
    notice_period: "bg-orange-500/10 text-orange-500",
    inactive: "bg-gray-500/10 text-gray-500",
    resigned: "bg-gray-500/10 text-gray-500",
    terminated: "bg-red-500/10 text-red-500",
};

const EmployeeTable = ({ employees = [], canManage = false }) => {
    const navigate = useNavigate();
    return (
        <div className="overflow-hidden rounded-2xl border border-gray-200/70 bg-white shadow-sm dark:border-white/5 dark:bg-[#272433]">

            {employees.length === 0 ? (
                <div className="flex flex-col items-center py-16">
                    <Users size={40} className="text-gray-400" />
                    <p className="mt-4 font-medium text-gray-900 dark:text-white">
                        No employees found
                    </p>
                </div>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full table-fixed text-left text-sm">

                        <thead className="border-b border-gray-200 bg-gray-50 text-xs font-medium text-gray-500 dark:border-white/5 dark:bg-white/5 dark:text-gray-400">
                            <tr>
                                {[
                                    "Employee",
                                    "Department",
                                    "Designation",
                                    "Employment Type",
                                    "Status",
                                    "Actions",
                                ].map((heading) => (
                                    <th
                                        key={heading}
                                        className={`px-3 py-4 ${heading === "Employee"
                                            ? "w-[25%]"
                                            : heading === "Actions"
                                                ? "w-[90px]"
                                                : heading === "Status"
                                                    ? "w-[14%]"
                                                    : ""
                                            }`}
                                    >
                                        {heading}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100 dark:divide-white/5">
                            {employees.map((employee) => (
                                <tr
                                    key={employee.id}
                                    className="transition hover:bg-gray-50 dark:hover:bg-white/5"
                                >
                                    <td className="px-3 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 font-semibold text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                                                {employee.first_name?.[0]}
                                                {employee.last_name?.[0]}
                                            </div>

                                            <div className="min-w-0">
                                                <p className="break-words font-medium text-gray-900 dark:text-white">
                                                    {employee.full_name}
                                                </p>
                                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                                    {employee.employee_code}
                                                </p>
                                            </div>
                                        </div>
                                    </td>

                                    <td className="px-3 py-4 text-gray-600 dark:text-gray-300">
                                        {employee.department_name || "—"}
                                    </td>

                                    <td className="px-3 py-4 text-gray-600 dark:text-gray-300">
                                        {employee.designation_name || "—"}
                                    </td>

                                    <td className="px-3 py-4 text-gray-600 dark:text-gray-300">
                                        {employee.employment_type_name || "—"}
                                    </td>

                                    <td className="px-3 py-4">
                                        <span className={`rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[employee.employment_status] ||
                                            "bg-gray-500/10 text-gray-500"
                                            }`}>
                                            {employee.employment_status?.replaceAll("_", " ")}
                                        </span>
                                    </td>

                                    <td className="px-3 py-4">
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                title="View Employee"
                                                aria-label="View Employee"
                                                onClick={() =>
                                                    navigate(`/company/employees/${employee.id}`)
                                                }
                                                className="rounded-lg p-2 text-blue-500 transition hover:bg-blue-500/10"
                                            >
                                                <Eye size={18} />
                                            </button>

                                            {canManage && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        navigate(`/company/employees/${employee.id}`, {
                                                            state: { openEdit: true },
                                                        })
                                                    }
                                                    title="Edit employee — Coming soon"
                                                    className="rounded-lg p-2 text-violet-500 transition hover:bg-violet-500/10"                                                >
                                                    <Pencil size={17} />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>
            )}
        </div>
    );
};

export default EmployeeTable;