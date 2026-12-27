
import {
    Network,
    Plus,
    CheckCircle2,
    XCircle,
    Search,
    ChevronLeft,
    ChevronRight,
    Eye,
    Pencil,
    Ban
} from "lucide-react";

import { useState, useEffect } from "react";
import { useCompany } from "../../hooks/useCompany";
import { getDepartments, getDepartmentById, updateDepartmentStatus } from "../../services/departmentService";
import DashboardStatCard from "./components/DashboardStatCard";
import AddDepartmentModal from "./components/AddDepartmentModal";
import ViewDepartmentModal from "./components/ViewDepartmentModal";
import toast from "react-hot-toast";
import EditDepartmentModal from "./components/EditDepartmentModal";
import DepartmentStatusModal from "./components/DepartmentStatusModal";

function Departments() {

    const { activeMembership } = useCompany();

    const companyId = activeMembership?.company;

    const canManage = ["company_admin", "hr_manager"].includes(
        activeMembership?.role
    );

    // States
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedDepartment, setSelectedDepartment] = useState(null);
    const [viewLoading, setViewLoading] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editLoading, setEditLoading] = useState(false);
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
    const [statusLoading, setStatusLoading] = useState(false);

    // Fetch Departments
    useEffect(() => {

        if (!companyId) {
            setDepartments([]);
            setError("");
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

    // Department Statistics
    const totalDepartments = departments.length;

    const activeDepartments = departments.filter(
        (department) => department.is_active
    ).length;

    const inactiveDepartments = departments.filter(
        (department) => !department.is_active
    ).length;

    // Search and Status Filter
    const filteredDepartments = departments.filter((department) => {

        const searchTerm = search.trim().toLowerCase();

        const matchesSearch =
            department.name.toLowerCase().includes(searchTerm) ||
            department.code.toLowerCase().includes(searchTerm);

        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && department.is_active) ||
            (statusFilter === "inactive" && !department.is_active);

        return matchesSearch && matchesStatus;
    });

    // Reset Pagination
    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, rowsPerPage, companyId]);

    // Pagination Calculations
    const totalPages = Math.max(
        1,
        Math.ceil(filteredDepartments.length / rowsPerPage)
    );

    const safePage = Math.min(currentPage, totalPages);

    const startIndex = (safePage - 1) * rowsPerPage;

    const paginatedDepartments = filteredDepartments.slice(
        startIndex,
        startIndex + rowsPerPage
    );

    const handleDepartmentCreated = (department) => {
        setDepartments((prev) =>
            [...prev.filter((item) => item.id !== department.id), department]
                .sort((a, b) => a.name.localeCompare(b.name))
        );

        setSearch("");
        setStatusFilter("all");
        setCurrentPage(1);
    };

    const handleViewDepartment = async (departmentId) => {

        if (!companyId || viewLoading) return;

        try {
            setViewLoading(true);

            const data = await getDepartmentById(
                companyId,
                departmentId
            );

            setSelectedDepartment(data);
            setIsViewModalOpen(true);

        } catch (error) {

            toast.error("Failed to load department details.");

        } finally {

            setViewLoading(false);

        }
    };

    const handleEditDepartment = async (departmentId) => {

        if (!companyId || !canManage || editLoading) return;

        try {
            setEditLoading(true);

            const data = await getDepartmentById(
                companyId,
                departmentId
            );

            setSelectedDepartment(data);
            setIsEditModalOpen(true);

        } catch (error) {

            toast.error("Failed to load department details.");

        } finally {

            setEditLoading(false);

        }
    };

    const handleDepartmentUpdated = (updatedDepartment) => {

        setDepartments((prev) =>
            prev.map((department) =>
                department.id === updatedDepartment.id
                    ? updatedDepartment
                    : department
            ).sort((a, b) => a.name.localeCompare(b.name))
        );

    };
    const handleDepartmentStatus = (department) => {
    if (!canManage || !companyId) return;

    setSelectedDepartment(department);
    setIsStatusModalOpen(true);
};

const handleConfirmDepartmentStatus = async () => {

    if (!selectedDepartment || statusLoading || !companyId || !canManage) return;

    try {

        setStatusLoading(true);

        const response = await updateDepartmentStatus(
            companyId,
            selectedDepartment.id,
            !selectedDepartment.is_active
        );

        setDepartments((prev) =>
            prev.map((department) =>
                department.id === selectedDepartment.id
                    ? {
                        ...department,
                        is_active: response.is_active
                    }
                    : department
            )
        );

        toast.success(response.message || "Department status updated.");

        setIsStatusModalOpen(false);
        setSelectedDepartment(null);

    } catch (error) {

        const errors = error.response?.data;

        toast.error(
            typeof errors === "string"
                ? errors
                : errors
                    ? Object.values(errors).flat().join(" ")
                    : "Failed to update department status."
        );

    } finally {

        setStatusLoading(false);

    }
};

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
                        type="button"
                        onClick={() => setIsAddModalOpen(true)}
                        disabled={loading || !companyId || !!error}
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

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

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

            {/* Department Filters */}
            {!loading && !error && (

                <div className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-white/5 dark:bg-[#272433] sm:flex-row sm:items-center sm:justify-between">

                    {/* Search Bar */}
                    <div className="relative w-full sm:max-w-sm">

                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search departments..."
                            aria-label="Search departments"
                            className="w-full rounded-xl border border-gray-200 bg-gray-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:bg-white/5 dark:text-white"
                        />

                    </div>

                    {/* Status Filter */}
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        aria-label="Filter department status"
                        className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-2.5 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:bg-[#302C3F] dark:text-white"
                    >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>

                </div>

            )}

            {/* Department Table */}
            {!loading && !error && (

                <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-white/5 dark:bg-[#272433]">

                    <div className="overflow-x-auto">

                        <table className="w-full text-left text-sm">

                            {/* Table Header */}
                            <thead className="border-b border-gray-200 bg-gray-50 text-xs uppercase text-gray-500 dark:border-white/10 dark:bg-white/5 dark:text-gray-400">

                                <tr>
                                    <th className="px-5 py-4">
                                        Department
                                    </th>

                                    <th className="px-5 py-4">
                                        Code
                                    </th>

                                    <th className="px-5 py-4">
                                        Description
                                    </th>

                                    <th className="px-5 py-4">
                                        Status
                                    </th>

                                    <th className="px-5 py-4">
                                        Created At
                                    </th>

                                    <th className="px-5 py-4 text-center">
                                        Actions
                                    </th>
                                </tr>

                            </thead>

                            {/* Table Body */}
                            <tbody className="divide-y divide-gray-100 dark:divide-white/5">

                                {paginatedDepartments.map((department) => (

                                    <tr
                                        key={department.id}
                                        className="transition hover:bg-gray-50 dark:hover:bg-white/5"
                                    >

                                        {/* Department Name */}
                                        <td className="px-5 py-4">

                                            <div className="flex items-center gap-3">

                                                <div className="rounded-xl bg-violet-100 p-2.5 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                                                    <Network size={18} />
                                                </div>

                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    {department.name}
                                                </span>

                                            </div>

                                        </td>

                                        {/* Department Code */}
                                        <td className="px-5 py-4 font-medium text-gray-600 dark:text-gray-300">
                                            {department.code}
                                        </td>

                                        {/* Description */}
                                        <td
                                            title={department.description || ""}
                                            className="max-w-xs truncate px-5 py-4 text-gray-500 dark:text-gray-400"
                                        >
                                            {department.description || "—"}
                                        </td>

                                        {/* Status */}
                                        <td className="px-5 py-4">

                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-medium ${department.is_active
                                                    ? "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400"
                                                    : "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400"
                                                    }`}
                                            >
                                                {department.is_active
                                                    ? "Active"
                                                    : "Inactive"}
                                            </span>

                                        </td>

                                        {/* Created Date */}
                                        <td className="whitespace-nowrap px-5 py-4 text-gray-500 dark:text-gray-400">
                                            {new Date(
                                                department.created_at
                                            ).toLocaleDateString("en-IN")}
                                        </td>

                                        {/* Action Buttons */}
                                        <td className="px-5 py-4">

                                            <div className="flex items-center justify-center gap-2">

                                                {/* View Department */}
                                                <button
                                                    type="button"
                                                    onClick={() => handleViewDepartment(department.id)}
                                                    disabled={viewLoading || editLoading}
                                                    title="View Department"
                                                    aria-label="View Department"
                                                    className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 dark:text-blue-400 dark:hover:bg-blue-500/10"
                                                >
                                                    <Eye size={18} />
                                                </button>

                                                {canManage && (

                                                    <>

                                                        {/* Edit Department */}
                                                        <button
                                                            type="button"
                                                            onClick={() => handleEditDepartment(department.id)}
                                                            disabled={editLoading || viewLoading}
                                                            title="Edit Department"
                                                            aria-label="Edit Department"
                                                            className="rounded-lg p-2 text-violet-600 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-50 dark:text-violet-400 dark:hover:bg-violet-500/10"
                                                        >
                                                            <Pencil size={18} />
                                                        </button>

                                                        {/* Activate / Deactivate */}
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDepartmentStatus(department)}
                                                            disabled={statusLoading || viewLoading || editLoading}
                                                            title={department.is_active ? "Deactivate" : "Activate"}
                                                            aria-label={department.is_active ? "Deactivate" : "Activate"}
                                                            className={`rounded-lg p-2 transition disabled:cursor-not-allowed disabled:opacity-50 ${department.is_active
                                                                ? "text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                                                                : "text-green-600 hover:bg-green-50 dark:text-green-400 dark:hover:bg-green-500/10"
                                                                }`}
                                                        >
                                                            {department.is_active
                                                                ? <Ban size={18} />
                                                                : <CheckCircle2 size={18} />}
                                                        </button>

                                                    </>

                                                )}

                                            </div>

                                        </td>

                                    </tr>

                                ))}

                                {/* Empty State */}
                                {filteredDepartments.length === 0 && (

                                    <tr>

                                        <td
                                            colSpan={6}
                                            className="py-12 text-center text-gray-500 dark:text-gray-400"
                                        >

                                            <div className="flex flex-col items-center gap-3">

                                                <Network
                                                    size={32}
                                                    className="text-gray-400"
                                                />

                                                <p className="font-medium">
                                                    No departments found.
                                                </p>

                                                <p className="text-xs">
                                                    {departments.length === 0
                                                        ? "No departments have been created yet."
                                                        : "Try changing your search or status filter."}
                                                </p>

                                            </div>

                                        </td>

                                    </tr>

                                )}

                            </tbody>

                        </table>

                    </div>

                    {/* Pagination Footer */}
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 px-5 py-4 dark:border-white/10">

                        {/* Record Count */}
                        <p className="text-sm text-gray-500 dark:text-gray-400">

                            Showing{" "}
                            {filteredDepartments.length === 0
                                ? 0
                                : startIndex + 1}

                            {" "}to{" "}

                            {Math.min(
                                startIndex + rowsPerPage,
                                filteredDepartments.length
                            )}

                            {" "}of {filteredDepartments.length} departments

                        </p>

                        <div className="flex flex-wrap items-center gap-3">

                            {/* Rows Per Page */}
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                Rows per page:
                            </span>

                            <select
                                value={rowsPerPage}
                                onChange={(e) =>
                                    setRowsPerPage(Number(e.target.value))
                                }
                                aria-label="Rows per page"
                                className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm outline-none dark:border-white/10 dark:bg-[#302C3F] dark:text-white"
                            >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                            </select>

                            {/* Previous Page */}
                            <button
                                type="button"
                                disabled={safePage === 1}
                                onClick={() =>
                                    setCurrentPage(safePage - 1)
                                }
                                aria-label="Previous page"
                                className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
                            >
                                <ChevronLeft size={18} />
                            </button>

                            {/* Current Page */}
                            <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                                {safePage} / {totalPages}
                            </span>

                            {/* Next Page */}
                            <button
                                type="button"
                                disabled={safePage >= totalPages}
                                onClick={() =>
                                    setCurrentPage(safePage + 1)
                                }
                                aria-label="Next page"
                                className="rounded-lg border border-gray-200 p-2 text-gray-600 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
                            >
                                <ChevronRight size={18} />
                            </button>

                        </div>

                    </div>

                </div>

            )}
            {canManage && (
                <AddDepartmentModal
                    isOpen={isAddModalOpen}
                    companyId={companyId}
                    onClose={() => setIsAddModalOpen(false)}
                    onSuccess={handleDepartmentCreated}
                />
            )}
            <ViewDepartmentModal
                isOpen={isViewModalOpen}
                department={selectedDepartment}
                onClose={() => {
                    setIsViewModalOpen(false);
                    setSelectedDepartment(null);
                }}
            />
            {canManage && (
                <EditDepartmentModal
                    isOpen={isEditModalOpen}
                    department={selectedDepartment}
                    companyId={companyId}
                    onClose={() => {
                        setIsEditModalOpen(false);
                        setSelectedDepartment(null);
                    }}
                    onSuccess={handleDepartmentUpdated}
                />
            )}
            {canManage && (
                <DepartmentStatusModal
                    isOpen={isStatusModalOpen}
                    department={selectedDepartment}
                    loading={statusLoading}
                    onClose={() => {
                        if (!statusLoading) {
                            setIsStatusModalOpen(false);
                            setSelectedDepartment(null);
                        }
                    }}
                    onConfirm={handleConfirmDepartmentStatus}
                />
            )}
        </div>


    );

}

export default Departments;
