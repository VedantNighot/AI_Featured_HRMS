import {
    Users,
    UserCheck,
    Clock,
    UserMinus,
    Plus,
    Search,
    RotateCcw,
    ChevronLeft,
    ChevronRight,
    LayoutGrid,
    List,
} from "lucide-react";
import EmployeeGrid from "../../components/employees/EmployeeGrid";
import { useState, useEffect } from "react";
import { useCompany } from "../../hooks/useCompany";
import { getEmployees } from "../../services/employeeService";
import EmployeeTable from "../../components/employees/EmployeeTable";
import AddEmployeeModal from "../../components/employees/AddEmployeeModal";

const Employees = () => {
    const { activeMembership } = useCompany();
    const [viewMode, setViewMode] = useState("table");
    const companyId = activeMembership?.company;

    const canManage = ["company_admin", "hr_manager"].includes(
        activeMembership?.role
    );
    // Employee States
    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Search and Filter States
    const [search, setSearch] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("");
    const [designationFilter, setDesignationFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    // Fetch Employees
    useEffect(() => {
        let cancelled = false;

        const fetchEmployees = async () => {
            setLoading(true);
            setError("");
            setEmployees([]);

            try {
                const data = await getEmployees(companyId);

                if (!Array.isArray(data)) {
                    throw new Error("Invalid employee API response.");
                }

                if (!cancelled) {
                    setEmployees(data);
                }
            } catch {
                if (!cancelled) {
                    setError("Unable to load employee data.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        setSearch("");
        setDepartmentFilter("");
        setDesignationFilter("");
        setStatusFilter("");

        if (companyId) {
            fetchEmployees();
        } else {
            setEmployees([]);
            setLoading(false);
            setError("No active company selected.");
        }

        return () => {
            cancelled = true;
        };
    }, [companyId, refreshKey]);

    // Dynamic Department Options
    const departments = [
        ...new Set(
            employees
                .map((employee) => employee.department_name)
                .filter(Boolean)
        ),
    ].sort();

    // Dynamic Designation Options
    const designations = [
        ...new Set(
            employees
                .map((employee) => employee.designation_name)
                .filter(Boolean)
        ),
    ].sort();

    // Search and Filter Employees
    const query = search.trim().toLowerCase();

    const filteredEmployees = employees.filter((employee) => {
        const matchesSearch = [
            employee.full_name,
            employee.employee_code,
            employee.department_name,
            employee.designation_name,
            employee.employment_type_name,
            employee.work_email,
        ].some((value) =>
            String(value ?? "").toLowerCase().includes(query)
        );

        const matchesDepartment =
            !departmentFilter ||
            employee.department_name === departmentFilter;

        const matchesDesignation =
            !designationFilter ||
            employee.designation_name === designationFilter;

        const matchesStatus =
            !statusFilter ||
            employee.employment_status === statusFilter;

        return (
            matchesSearch &&
            matchesDepartment &&
            matchesDesignation &&
            matchesStatus
        );
    });

    const totalRecords = filteredEmployees.length;

    const totalPages = Math.max(
        1,
        Math.ceil(totalRecords / rowsPerPage)
    );

    const safePage = Math.min(currentPage, totalPages);

    const startIndex = (safePage - 1) * rowsPerPage;

    const paginatedEmployees = filteredEmployees.slice(
        startIndex,
        startIndex + rowsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [
        search,
        departmentFilter,
        designationFilter,
        statusFilter,
        rowsPerPage,
        companyId,
    ]);

    // Reset Filters
    const resetFilters = () => {
        setSearch("");
        setDepartmentFilter("");
        setDesignationFilter("");
        setStatusFilter("");
    };

    // KPI Cards
    const stats = [
        {
            title: "Total Employees",
            value: employees.length,
            icon: Users,
            color: "text-violet-600 dark:text-violet-400",
            background: "bg-violet-100 dark:bg-violet-500/10",
            subtitle: "Total workforce",
        },
        {
            title: "Active Employees",
            value: employees.filter(
                (employee) =>
                    employee.employment_status === "active"
            ).length,
            icon: UserCheck,
            color: "text-emerald-600 dark:text-emerald-400",
            background: "bg-emerald-100 dark:bg-emerald-500/10",
            subtitle: "Currently active",
        },
        {
            title: "On Probation",
            value: employees.filter(
                (employee) =>
                    employee.employment_status === "probation"
            ).length,
            icon: Clock,
            color: "text-amber-600 dark:text-amber-400",
            background: "bg-amber-100 dark:bg-amber-500/10",
            subtitle: "Under probation",
        },
        {
            title: "Notice Period",
            value: employees.filter(
                (employee) =>
                    employee.employment_status === "notice_period"
            ).length,
            icon: UserMinus,
            color: "text-rose-600 dark:text-rose-400",
            background: "bg-rose-100 dark:bg-rose-500/10",
            subtitle: "Serving notice",
        },
    ];

    // Shared Filter Styling
    const filterClass =
        "min-w-0 w-full rounded-xl border border-gray-200 " +
        "bg-gray-50 px-3 py-2.5 text-sm text-gray-700 " +
        "outline-none transition focus:border-violet-500 " +
        "dark:border-white/10 dark:bg-[#302C3F] " +
        "dark:text-gray-300";



    return (
        <div className="min-w-0 space-y-6">

            {/* Page Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div className="flex items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                        <Users size={24} />
                    </div>

                    <div>
                        <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
                            Employees
                        </h1>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            Manage and monitor your workforce.
                        </p>
                    </div>
                </div>

                {/* Add Employee Button */}
{canManage && (
    <button
        type="button"
        onClick={() => setAddModalOpen(true)}
        disabled={!companyId}
        className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-violet-700 px-4 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
    >
        <Plus size={18} />
        Add Employee
    </button>
)}

{/* Add Employee Modal */}
{canManage && addModalOpen && (
    <AddEmployeeModal
        open={addModalOpen}
        companyId={companyId}
        onClose={() => setAddModalOpen(false)}
        onSuccess={() => {
            setAddModalOpen(false);
            setRefreshKey((previous) => previous + 1);
            setCurrentPage(1);
        }}
    />
)}
            </div>

            {/* Error Message */}
            {error && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-600 dark:text-red-400"
                >
                    {error}
                </div>
            )}

            {/* KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                {stats.map((stat) => {
                    const Icon = stat.icon;

                    return (
                        <div
                            key={stat.title}
                            className="min-w-0 rounded-2xl border border-gray-200/70 bg-white p-5 shadow-sm transition-all duration-200 hover:shadow-md dark:border-white/5 dark:bg-[#272433]"
                        >
                            <div className="flex items-center justify-between gap-3">

                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                    {stat.title}
                                </p>

                                <div
                                    className={`shrink-0 rounded-xl p-3 ${stat.background}`}
                                >
                                    <Icon
                                        size={21}
                                        className={stat.color}
                                    />
                                </div>

                            </div>

                            <h2 className="mt-4 text-3xl font-semibold text-gray-900 dark:text-white">
                                {loading || error
                                    ? "—"
                                    : stat.value}
                            </h2>

                            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                                {stat.subtitle}
                            </p>
                        </div>
                    );
                })}
            </div>

            {/* Employee Directory */}
            <section className="min-w-0 space-y-4">

                {/* Directory Header */}
                <div className="flex items-center justify-between gap-4">
                    <div>
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                            Employee Directory
                        </h2>

                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            View and manage employee records.
                        </p>
                    </div>

                    {/* View Switcher */}
                    <div className="hidden shrink-0 items-center gap-1 rounded-xl border border-gray-200 bg-white p-1 dark:border-white/10 dark:bg-[#272433] lg:flex">

                        <button
                            type="button"
                            title="Table view"
                            aria-label="Table view"
                            aria-pressed={viewMode === "table"}
                            onClick={() => setViewMode("table")}
                            className={`rounded-lg p-2 transition ${viewMode === "table"
                                ? "bg-violet-500/15 text-violet-500"
                                : "text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
                                }`}
                        >
                            <List size={20} />
                        </button>

                        <button
                            type="button"
                            title="Grid view"
                            aria-label="Grid view"
                            aria-pressed={viewMode === "grid"}
                            onClick={() => setViewMode("grid")}
                            className={`rounded-lg p-2 transition ${viewMode === "grid"
                                ? "bg-violet-500/15 text-violet-500"
                                : "text-gray-500 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
                                }`}
                        >
                            <LayoutGrid size={20} />
                        </button>

                    </div>
                </div>

                {/* Search and Filter Container */}
                <div className="rounded-2xl border border-gray-200/70 bg-white p-4 shadow-sm dark:border-white/5 dark:bg-[#272433]">

                    <div className="flex flex-col gap-3 xl:flex-row xl:items-center">

                        {/* Search Bar */}
                        <div className="relative min-w-0 flex-1">
                            <Search
                                size={18}
                                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="search"
                                value={search}
                                onChange={(e) =>
                                    setSearch(e.target.value)
                                }
                                placeholder="Search employees..."
                                aria-label="Search employees"
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-900 outline-none transition focus:border-violet-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                            />
                        </div>

                        {/* Filters */}
                        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 xl:flex xl:items-center">

                            {/* Department Filter */}
                            <select
                                value={departmentFilter}
                                onChange={(e) =>
                                    setDepartmentFilter(e.target.value)
                                }
                                aria-label="Filter by department"
                                className={`${filterClass} xl:w-40`}
                            >
                                <option value="">
                                    All Departments
                                </option>

                                {departments.map((department) => (
                                    <option
                                        key={department}
                                        value={department}
                                    >
                                        {department}
                                    </option>
                                ))}
                            </select>

                            {/* Designation Filter */}
                            <select
                                value={designationFilter}
                                onChange={(e) =>
                                    setDesignationFilter(e.target.value)
                                }
                                aria-label="Filter by designation"
                                className={`${filterClass} xl:w-40`}
                            >
                                <option value="">
                                    All Designations
                                </option>

                                {designations.map((designation) => (
                                    <option
                                        key={designation}
                                        value={designation}
                                    >
                                        {designation}
                                    </option>
                                ))}
                            </select>

                            {/* Status Filter */}
                            <select
                                value={statusFilter}
                                onChange={(e) =>
                                    setStatusFilter(e.target.value)
                                }
                                aria-label="Filter by employment status"
                                className={`${filterClass} xl:w-36`}
                            >
                                <option value="">All Status</option>
                                <option value="active">Active</option>
                                <option value="probation">On Probation</option>
                                <option value="notice_period">Notice Period</option>
                                <option value="inactive">Inactive</option>
                                <option value="resigned">Resigned</option>
                                <option value="terminated">Terminated</option>
                            </select>

                            {/* Reset Filters */}
                            <button
                                type="button"
                                onClick={resetFilters}
                                title="Reset filters"
                                aria-label="Reset filters"
                                className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-gray-200 p-2.5 text-sm text-gray-500 transition hover:bg-violet-50 hover:text-violet-600 dark:border-white/10 dark:text-gray-400 dark:hover:bg-violet-500/10 dark:hover:text-violet-400"
                            >
                                <RotateCcw size={18} />

                                <span className="xl:hidden">
                                    Reset Filters
                                </span>
                            </button>

                        </div>
                    </div>
                </div>

                {/* Employee Table */}
                {/* Employee Table */}
                {loading ? (
                    <div
                        role="status"
                        className="animate-pulse rounded-2xl border border-gray-200/70 bg-white p-10 text-center text-gray-500 dark:border-white/5 dark:bg-[#272433] dark:text-gray-400"
                    >
                        Loading employees...
                    </div>
                ) : !error ? (
                    <div className="overflow-hidden rounded-2xl border border-gray-200/70 bg-white shadow-sm dark:border-white/5 dark:bg-[#272433]">

                        {/* Desktop View */}
                        <div className="hidden lg:block">
                            {viewMode === "table" ? (
                                <EmployeeTable
                                    employees={paginatedEmployees}
                                    canManage={canManage}
                                />
                            ) : (
                                <div className="p-4">
                                    <EmployeeGrid
                                        employees={paginatedEmployees}
                                        canManage={canManage}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Mobile and Tablet View */}
                        <div className="p-3 lg:hidden">
                            <EmployeeGrid
                                employees={paginatedEmployees}
                                canManage={canManage}
                            />
                        </div>

                        {/* Pagination */}
                        <div className="flex flex-col gap-4 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/5">

                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                Showing {totalRecords === 0 ? 0 : startIndex + 1} to{" "}
                                {Math.min(startIndex + rowsPerPage, totalRecords)} of{" "}
                                {totalRecords} employees
                            </p>

                            <div className="flex flex-wrap items-center gap-3">

                                <span className="text-sm text-gray-500 dark:text-gray-400">
                                    Rows per page:
                                </span>

                                <select
                                    value={rowsPerPage}
                                    onChange={(e) =>
                                        setRowsPerPage(Number(e.target.value))
                                    }
                                    aria-label="Rows per page"
                                    className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700 outline-none dark:border-white/10 dark:bg-white/5 dark:text-white"
                                >
                                    <option value={5}>5</option>
                                    <option value={10}>10</option>
                                    <option value={25}>25</option>
                                    <option value={50}>50</option>
                                </select>

                                <button
                                    type="button"
                                    aria-label="Previous page"
                                    disabled={safePage === 1}
                                    onClick={() => setCurrentPage(safePage - 1)}
                                    className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:bg-violet-500/10 disabled:opacity-30 dark:border-white/10 dark:text-gray-400"
                                >
                                    <ChevronLeft size={18} />
                                </button>

                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    {safePage} / {totalPages}
                                </span>

                                <button
                                    type="button"
                                    aria-label="Next page"
                                    disabled={safePage >= totalPages}
                                    onClick={() => setCurrentPage(safePage + 1)}
                                    className="rounded-lg border border-gray-200 p-2 text-gray-500 transition hover:bg-violet-500/10 disabled:opacity-30 dark:border-white/10 dark:text-gray-400"
                                >
                                    <ChevronRight size={18} />
                                </button>

                            </div>
                        </div>
                    </div>
                ) : null}

            </section>
        </div>
    );
};

export default Employees;