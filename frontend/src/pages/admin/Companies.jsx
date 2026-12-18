import { Plus, Building2, CheckCircle, XCircle, Search, Filter, ChevronDown, Eye, Pencil, MoreHorizontal, Ban, CheckCircle2 } from "lucide-react";
import StatCard from "../../components/admin/StatCard";
import { useState, useEffect } from "react";
import { getDashboardStats, getCompanies } from "../../services/companyService";
import AddCompanyDrawer from "../../components/admin/AddCompanyDrawer";
import ViewCompanyModal from "../../components/admin/ViewCompanyModal";
import { getCompanyById } from "../../services/companyService";
import toast from "react-hot-toast";
import EditCompanyModal from "../../components/admin/EditCompanyModal";
import CompanyStatusModal from "../../components/admin/CompanyStatusModal";
import {
    activateCompany,
    deactivateCompany
} from "../../services/companyService";

function Companies() {
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
    const [statusCompany, setStatusCompany] = useState(null);
    const [statusLoading, setStatusLoading] = useState(false);
    const [openMenuId, setOpenMenuId] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedCompany, setSelectedCompany] = useState(null);
    const [stats, setStats] = useState({
        total_companies: 0,
        active_companies: 0,
        inactive_companies: 0,
    });
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [menuPosition, setMenuPosition] = useState({
        top: 0,
        right: 0,
    });

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await getDashboardStats();
                setStats(data);
            } catch (error) {
                console.error("failed to fetch company stats:", error);
            }
        };
        fetchStats();
    }, [])

    useEffect(() => {
        const fetchCompanies = async () => {
            try {
                const data = await getCompanies();

                setCompanies(Array.isArray(data) ? data : data.results);
            } catch (error) {
                setError("Failed to load companies");
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchCompanies();
    }, [])

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (!event.target.closest("[data-company-menu]")) {
                setOpenMenuId(null);
            }
        };
        document.addEventListener("mousedown", handleOutsideClick);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, []);
    useEffect(() => {
        const closeMenu = () => setOpenMenuId(null);

        window.addEventListener("scroll", closeMenu, true);
        window.addEventListener("resize", closeMenu);

        return () => {
            window.removeEventListener("scroll", closeMenu, true);
            window.removeEventListener("resize", closeMenu);
        };
    }, []);

    const filteredCompanies = companies.filter((company) => {
        const searchTerm = search.trim().toLowerCase();

        const matchesSearch =
            (company.name || "").toLowerCase().includes(searchTerm) ||
            (company.email || "").toLowerCase().includes(searchTerm) ||
            (company.phone || "").toLowerCase().includes(searchTerm);

        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && company.is_active) ||
            (statusFilter === "inactive" && !company.is_active);

        return matchesSearch && matchesStatus;
    });

    const totalPages = Math.max(
        1,
        Math.ceil(filteredCompanies.length / rowsPerPage)
    );

    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;

    const paginatedCompanies = filteredCompanies.slice(
        startIndex,
        endIndex
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, rowsPerPage]);
    const refreshCompanies = async () => {
        try {
            const [companyData, statsData] = await Promise.all([
                getCompanies(),
                getDashboardStats(),
            ]);

            setCompanies(
                Array.isArray(companyData)
                    ? companyData
                    : companyData.results
            );

            setStats(statsData);
            setCurrentPage(1);
            setError("");

        } catch (err) {
            setError("Failed to refresh companies.");
        }
    };

    const handleViewCompany = async (companyId) => {
        try {
            const data = await getCompanyById(companyId);

            setSelectedCompany(data);
            setIsViewModalOpen(true);

        } catch (err) {
            toast.error("Failed to fetch company details.");
        }
    };

    const handleEditCompany = async (companyId) => {
        try {
            const data = await getCompanyById(companyId);

            setSelectedCompany(data);
            setIsViewModalOpen(false);
            setIsEditModalOpen(true);

        } catch (err) {
            console.error("Edit Company Error:", err);
            toast.error("Failed to fetch company details.");
        }
    };
    const handleStatusClick = (company) => {
        setStatusCompany(company);
        setOpenMenuId(null);
        setIsStatusModalOpen(true);
    };

    const handleConfirmStatus = async () => {
        if (!statusCompany || statusLoading) return;

        setStatusLoading(true);

        try {
            if (statusCompany.is_active) {
                await deactivateCompany(statusCompany.id);
                toast.success("Company deactivated successfully!");
            } else {
                await activateCompany(statusCompany.id);
                toast.success("Company activated successfully!");
            }

            setIsStatusModalOpen(false);
            setStatusCompany(null);

            await refreshCompanies();

        } catch (err) {
            toast.error(
                err.response?.data?.detail ||
                "Failed to update company status."
            );
        } finally {
            setStatusLoading(false);
        }
    };

    const handleMenuToggle = (event, companyId) => {
        if (openMenuId === companyId) {
            setOpenMenuId(null);
            return;
        }

        const rect = event.currentTarget.getBoundingClientRect();

        const menuHeight = 160;
        const spaceBelow = window.innerHeight - rect.bottom;

        setMenuPosition({
            top: spaceBelow < menuHeight
                ? Math.max(8, rect.top - menuHeight)
                : rect.bottom + 8,

            right: Math.max(8, window.innerWidth - rect.right),
        });

        setOpenMenuId(companyId);
    };

    return (
        <div className="space-y-1">

            {/* Page header */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        Company Management
                    </h1>

                    <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
                        Manage and monitor all registered companies.
                    </p>
                </div>

                <button
                    onClick={() => setIsDrawerOpen(true)}
                    className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-violet-700 transition-colors">
                    <Plus size={18} />
                    Add Company
                </button>
            </div>

            {/* Company Summary */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <StatCard
                    title="Total Companies"
                    value={stats.total_companies}
                    icon={Building2}
                    description="Registered Companies"
                />
                <StatCard
                    title="Active Companies"
                    value={stats.active_companies}
                    icon={CheckCircle}
                    description="Currently active"
                />
                <StatCard
                    title="Inactive Companies"
                    value={stats.inactive_companies}
                    icon={XCircle}
                    description="Currently inactive"
                />
            </div>

            {/* Search and Filters */}
            <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 dark:border-white/10 dark:bg-[#272433]">

                {/* Search */}
                <div className="relative flex-1 min-w-[240px]">
                    <Search
                        size={18}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />

                    <input
                        type="text"
                        placeholder="Search by name, email or phone..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full rounded-xl border border-gray-200 bg-transparent py-2.5 pl-10 pr-4 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:text-white"
                    />
                </div>

                {/* Status Filter */}
                <div className="relative">
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="w-36 appearance-none cursor-pointer rounded-xl border border-gray-200 bg-white py-2.5 pl-4 pr-10 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:bg-[#272433] dark:text-white"
                    >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>

                    <ChevronDown
                        size={16}
                        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                    />
                </div>

                {/* Reset Filters */}
                <button
                    onClick={() => {
                        setSearch("");
                        setStatusFilter("all");
                    }}
                    className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-100 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/5"
                >
                    <Filter size={16} />
                    Reset Filters
                </button>

            </div>

            {/* Company Table */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#272433]">

                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">

                        <thead className="border-b border-gray-200 bg-gray-50 text-gray-500 dark:border-white/10 dark:bg-white/5 dark:text-gray-400">
                            <tr>
                                <th className="px-6 py-4 font-medium">Company Name</th>
                                <th className="px-6 py-4 font-medium">Email</th>
                                <th className="px-6 py-4 font-medium">Phone</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium">Created On</th>
                                <th className="px-6 py-4 font-medium">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-200 dark:divide-white/10">

                            {/* loading state */}
                            {loading && (
                                <tr>
                                    <td colSpan={6} className="py-12 text-center text-gray-500 dark:text-gray-400">
                                        Loading companies...
                                    </td>
                                </tr>
                            )
                            }

                            {/* Error State */}
                            {!loading && error && (
                                <tr>
                                    <td colSpan={6} className="py-12 text-center text-red-500">
                                        {error}
                                    </td>
                                </tr>
                            )}

                            {/* Empty State */}
                            {!loading && !error && filteredCompanies.length === 0 && (
                                <tr>
                                    <td colSpan={6} className="py-12 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <Building2 size={40} className="text-gray-400" />

                                            <h3 className="font-medium text-gray-900 dark:text-white">
                                                No companies found
                                            </h3>

                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                Try adjusting your search or filters.
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            )}
                            {!loading && !error && paginatedCompanies.map((company) => (
                                <tr
                                    key={company.id}
                                    className="transition-colors hover:bg-gray-50 dark:hover:bg-white/5"
                                >
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">

                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-500">
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-violet-500/10">

                                                    {company.logo ? (
                                                        <img
                                                            src={new URL(
                                                                company.logo,
                                                                import.meta.env.VITE_API_BASE_URL
                                                            ).href}
                                                            alt={`${company.name} logo`}
                                                            className="h-full w-full object-contain p-1"
                                                        />
                                                    ) : (
                                                        <span className="text-xl font-bold italic text-violet-500">
                                                            {company.name.charAt(0).toUpperCase()}
                                                        </span>
                                                    )}

                                                </div>
                                            </div>

                                            <span className="font-medium text-gray-900 dark:text-white">
                                                {company.name}
                                            </span>

                                        </div>
                                    </td>

                                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                                        {company.email}
                                    </td>

                                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                                        {company.phone || "—"}
                                    </td>

                                    <td className="px-6 py-4">
                                        <span className={`rounded-full px-3 py-1 text-xs font-medium ${company.is_active
                                            ? "bg-emerald-500/10 text-emerald-500"
                                            : "bg-red-500/10 text-red-500"
                                            }`}>
                                            {company.is_active ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-gray-500 dark:text-gray-400">
                                        {new Date(company.created_at).toLocaleDateString("en-IN")}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2">

                                            <button
                                                title="View Company"
                                                className="cursor-pointer rounded-lg p-2 text-gray-500 transition-colors hover:bg-violet-500/10 hover:text-violet-500"
                                            >
                                                <Eye size={18} onClick={() => handleViewCompany(company.id)} />
                                            </button>

                                            <button
                                                title="Edit Company"
                                                className="cursor-pointer rounded-lg p-2 text-gray-500 transition-colors hover:bg-violet-500/10 hover:text-violet-500"
                                            >
                                                <Pencil size={18} onClick={() => handleEditCompany(company.id)} />
                                            </button>


                                            <div className="relative" data-company-menu>

                                                <button
                                                    title="More Actions"
                                                    onClick={(event) => handleMenuToggle(event, company.id)}
                                                    className="cursor-pointer rounded-lg p-2 text-gray-500 hover:bg-violet-500/10 hover:text-violet-500"
                                                >
                                                    <MoreHorizontal size={18} />
                                                </button>

                                                {openMenuId === company.id && (
                                                    <div
                                                        style={{
                                                            top: menuPosition.top,
                                                            right: menuPosition.right,
                                                        }}
                                                        className="fixed z-40 w-52 rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl dark:border-white/10 dark:bg-[#302C3E]"
                                                    >

                                                        <button
                                                            onClick={() => {
                                                                setOpenMenuId(null);
                                                                handleViewCompany(company.id);
                                                            }}
                                                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
                                                        >
                                                            <Eye size={16} />
                                                            View Details
                                                        </button>

                                                        <button
                                                            onClick={() => {
                                                                setOpenMenuId(null);
                                                                handleEditCompany(company.id);
                                                            }}
                                                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/5"
                                                        >
                                                            <Pencil size={16} />
                                                            Edit Company
                                                        </button>

                                                        <div className="my-1 border-t border-gray-200 dark:border-white/10" />

                                                        <button
                                                            onClick={() => handleStatusClick(company)}
                                                            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${company.is_active
                                                                ? "text-red-500 hover:bg-red-500/10"
                                                                : "text-green-500 hover:bg-green-500/10"
                                                                }`}
                                                        >
                                                            {company.is_active ? (
                                                                <Ban size={16} />
                                                            ) : (
                                                                <CheckCircle2 size={16} />
                                                            )}

                                                            {company.is_active
                                                                ? "Deactivate Company"
                                                                : "Activate Company"}
                                                        </button>

                                                    </div>
                                                )}

                                            </div>


                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>

                    </table>
                </div>

                {/* Pagination */}
                {!loading && !error && filteredCompanies.length > 0 && (
                    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 px-6 py-4 dark:border-white/10">

                        <p className="text-sm text-gray-500 dark:text-gray-400">
                            Showing {startIndex + 1} to{" "}
                            {Math.min(endIndex, filteredCompanies.length)} of{" "}
                            {filteredCompanies.length} companies
                        </p>

                        <div className="flex items-center gap-2">
                            <div className="flex items-center gap-2 mr-2">
                                <span className="text-sm text-gray-500 dark:text-gray-400">
                                    Rows per page:
                                </span>

                                <div className="relative">
                                    <select
                                        value={rowsPerPage}
                                        onChange={(e) => setRowsPerPage(Number(e.target.value))}
                                        className="appearance-none cursor-pointer rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-8 text-sm outline-none dark:border-white/10 dark:bg-[#272433] dark:text-white"
                                    >
                                        <option value={5}>5</option>
                                        <option value={10}>10</option>
                                        <option value={25}>25</option>
                                        <option value={50}>50</option>
                                    </select>

                                    <ChevronDown
                                        size={14}
                                        className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-gray-400"
                                    />
                                </div>
                            </div>

                            <button
                                disabled={currentPage === 1}
                                onClick={() => setCurrentPage((prev) => prev - 1)}
                                className="cursor-pointer rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-white/10 dark:text-gray-300 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Previous
                            </button>

                            <span className="rounded-lg bg-violet-600 px-4 py-2 text-sm text-white">
                                {currentPage}
                            </span>

                            <button
                                disabled={currentPage >= totalPages}
                                onClick={() => setCurrentPage((prev) => prev + 1)}
                                className="cursor-pointer rounded-lg border border-gray-200 px-3 py-2 text-sm dark:border-white/10 dark:text-gray-300 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                            </button>

                        </div>
                    </div>
                )}

            </div>
            <AddCompanyDrawer
                isOpen={isDrawerOpen}
                onClose={() => setIsDrawerOpen(false)}
                onSuccess={refreshCompanies}
            />

            <ViewCompanyModal
                isOpen={isViewModalOpen}
                company={selectedCompany}
                onClose={() => {
                    setIsViewModalOpen(false);
                    setSelectedCompany(null);
                }}
                onEdit={(company) => handleEditCompany(company.id)}
            />

            <EditCompanyModal
                isOpen={isEditModalOpen}
                company={selectedCompany}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedCompany(null);
                }}
                onSuccess={refreshCompanies}
            />
            <CompanyStatusModal
                isOpen={isStatusModalOpen}
                company={statusCompany}
                loading={statusLoading}
                onClose={() => {
                    if (!statusLoading) {
                        setIsStatusModalOpen(false);
                        setStatusCompany(null);
                    }
                }}
                onConfirm={handleConfirmStatus}
            />
        </div>
    )
}

export default Companies