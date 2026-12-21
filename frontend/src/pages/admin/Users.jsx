import {
    Users as UsersIcon,
    Plus, UserCheck,
    UserX,
    ShieldCheck,
    Search,
    ChevronLeft,
    ChevronRight,
    Eye,
    Pencil,
    MoreHorizontal,
    Ban,
    CheckCircle2,
    KeyRound,
    Building2
} from "lucide-react";
import { useState, useEffect } from "react";
import StatCard from "../../components/admin/StatCard";
import { getUserStats, getUsers, getUserById, activateUser, deactivateUser } from "../../services/userService";
import AddUserModal from "./AddUserModal";
import ViewUserModal from "./ViewUserModal";
import toast from "react-hot-toast";
import EditUserModal from "./EditUserModal";
import { useAuth } from "../../hooks/useAuth";
import UserStatusModal from "./UserStatusModal";
import ResetPasswordModal from "./ResetPasswordModal";
import AssignCompanyModal from "./AssignCompanyModal";

function Users() {
    const [stats, setStats] = useState(null);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [accountFilter, setAccountFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [openMenuId, setOpenMenuId] = useState(null);
    const { user: currentUser } = useAuth();
    const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
    const [statusUser, setStatusUser] = useState(null);
    const [statusLoading, setStatusLoading] = useState(false);
    const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] = useState(false);
    const [resetPasswordUser, setResetPasswordUser] = useState(null);
    const [isAssignCompanyModalOpen, setIsAssignCompanyModalOpen] = useState(false);
    const [assignCompanyUser, setAssignCompanyUser] = useState(null);

    const canEditUser = (targetUser) => {
        return !targetUser.is_superuser ||
            targetUser.id === currentUser?.id;
    };
    const [menuPosition, setMenuPosition] = useState({
        top: 0,
        right: 0,
    });
    const handleOpenMenu = (event, userId) => {
        if (openMenuId === userId) {
            setOpenMenuId(null);
            return;
        }

        const rect = event.currentTarget.getBoundingClientRect();

        const menuHeight = 160;
        const spaceBelow = window.innerHeight - rect.bottom;

        const openUpward = spaceBelow < menuHeight + 16;

        setMenuPosition({
            top: openUpward ? "auto" : rect.bottom + 8,
            bottom: openUpward
                ? window.innerHeight - rect.top + 8
                : "auto",
            right: window.innerWidth - rect.right,
        });

        setOpenMenuId(userId);
    };
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const data = await getUserStats();
                setStats(data);
            } catch (error) {
                console.error("Failed to load user statistics", error);
            }
        };

        fetchStats();
    }, []);

    useEffect(() => {
        const fetchUsers = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getUsers();
                setUsers(data);

            } catch (error) {
                setError("Failed to load users");
            } finally {
                setLoading(false);
            }
        };
        fetchUsers();
    }, []);

    useEffect(() => {
        setCurrentPage(1);
    }, [search, statusFilter, accountFilter, rowsPerPage]);

    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (!event.target.closest("[data-user-menu]")) {
                setOpenMenuId(null);
            }
        };

        const closeMenu = () => {
            setOpenMenuId(null);
        };

        document.addEventListener("mousedown", handleOutsideClick);
        window.addEventListener("scroll", closeMenu, true);
        window.addEventListener("resize", closeMenu);

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
            window.removeEventListener("scroll", closeMenu, true);
            window.removeEventListener("resize", closeMenu);
        };
    }, []);

    const refreshUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const [usersData, statsData] = await Promise.all([
                getUsers(),
                getUserStats(),
            ]);

            setUsers(usersData);
            setStats(statsData);
            setCurrentPage(1);

        } catch (error) {
            setError("Failed to refresh users.");
        } finally {
            setLoading(false);
        }
    };

    const filteredUsers = (Array.isArray(users) ? users : []).filter((user) => {
        const searchTerm = search.trim().toLowerCase();

        const matchesSearch = [
            user.username,
            user.first_name,
            user.last_name,
            `${user.first_name} ${user.last_name}`,
            user.email,
        ].some((value) => (value || "").toLowerCase().includes(searchTerm));
        const matchesStatus =
            statusFilter === "all" ||
            (statusFilter === "active" && user.is_active) ||
            (statusFilter === "inactive" && !user.is_active);

        const matchesAccount =
            accountFilter === "all" ||
            (accountFilter === "admin" && user.is_superuser) ||
            (accountFilter === "regular" && !user.is_superuser);

        return matchesSearch && matchesStatus && matchesAccount;
    })
    const totalPages = Math.max(
        1,
        Math.ceil(filteredUsers.length / rowsPerPage)
    );

    const startIndex = (currentPage - 1) * rowsPerPage;
    const endIndex = startIndex + rowsPerPage;

    const paginatedUsers = filteredUsers.slice(
        startIndex,
        endIndex
    );
    const menuUser = users.find((user) => user.id === openMenuId);
    const handleViewUser = async (userId) => {
        try {
            const data = await getUserById(userId);

            setSelectedUser(data);
            setIsViewModalOpen(true);

        } catch (error) {
            toast.error("Failed to load user details.");
        }
    };
    const handleEditUser = async (userId) => {
        try {
            const data = await getUserById(userId);

            setSelectedUser(data);
            setIsViewModalOpen(false);
            setIsEditModalOpen(true);
            setOpenMenuId(null);

        } catch (error) {
            toast.error("Failed to load user details.");
        }
    };
    const handleUserStatus = (user) => {
        if (user.is_superuser) return;

        setStatusUser(user);
        setIsStatusModalOpen(true);
        setOpenMenuId(null);
    };
    const handleAssignCompany = (user) => {
        if (!user || user.is_superuser) return;

        if (!user.is_active) {
            toast.error("Cannot assign an inactive user.");
            return;
        }

        setAssignCompanyUser(user);
        setIsAssignCompanyModalOpen(true);
        setOpenMenuId(null);
    };
    const handleResetPassword = (user) => {
        if (!user || user.is_superuser) return;

        setResetPasswordUser(user);
        setIsResetPasswordModalOpen(true);
        setOpenMenuId(null);
    };

    const handleConfirmStatus = async () => {
        if (!statusUser || statusLoading || statusUser.is_superuser) return;

        try {
            setStatusLoading(true);

            if (statusUser.is_active) {
                await deactivateUser(statusUser.id);
                toast.success("User deactivated successfully.");
            } else {
                await activateUser(statusUser.id);
                toast.success("User activated successfully.");
            }

            setIsStatusModalOpen(false);
            setStatusUser(null);

            await refreshUsers();

        } catch (error) {
            toast.error(
                error.response?.data?.detail ||
                "Failed to update user status."
            );
        } finally {
            setStatusLoading(false);
        }
    };
    return (
        <div className="space-y-6">
            {/* Page Header */}
            <div className="flex items-center justify-between">

                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        User Management
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Manage users, company assignments and access permissions.
                    </p>
                </div>

                <button
                    onClick={() => setIsAddModalOpen(true)}
                    className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-violet-700"
                >
                    <Plus size={18} />
                    Add User
                </button>

            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Users"
                    value={stats?.total_users ?? "—"}
                    icon={UsersIcon}
                    description="All registered users"
                />

                <StatCard
                    title="Active Users"
                    value={stats?.active_users ?? "—"}
                    icon={UserCheck}
                    description="Currently active accounts"
                />

                <StatCard
                    title="Inactive Users"
                    value={stats?.inactive_users ?? "—"}
                    icon={UserX}
                    description="Deactivated accounts"
                />

                <StatCard
                    title="Super Admins"
                    value={stats?.super_admins ?? "—"}
                    icon={ShieldCheck}
                    description="Platform administrators"
                />
            </div>

            {/* Users Table */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white dark:border-white/10 dark:bg-[#272433]">
                <div className="border-b border-gray-200 p-5 dark:border-white/10">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        All Users
                    </h2>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        View and manage registered user accounts.
                    </p>
                </div>
                {/* Search and Filters */}
                <div className="flex flex-wrap items-center gap-3 border-b border-gray-200 p-5 dark:border-white/10">

                    <div className="relative min-w-[220px] flex-1">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                        />

                        <input
                            type="text"
                            placeholder="Search users..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-gray-200 bg-transparent py-2.5 pl-10 pr-4 text-sm outline-none focus:border-violet-500 dark:border-white/10 dark:text-white"
                        />
                    </div>

                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none dark:border-white/10 dark:bg-[#272433] dark:text-white"
                    >
                        <option value="all">All Status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                    </select>

                    <select
                        value={accountFilter}
                        onChange={(e) => setAccountFilter(e.target.value)}
                        className="rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm outline-none dark:border-white/10 dark:bg-[#272433] dark:text-white"
                    >
                        <option value="all">All Account Types</option>
                        <option value="admin">Super Admin</option>
                        <option value="regular">Regular User</option>
                    </select>

                </div>

                <div className="overflow-x-auto">

                    <table className="w-full whitespace-nowrap text-left text-sm">

                        <thead className="bg-gray-50 text-gray-500 dark:bg-white/5 dark:text-gray-400">
                            <tr>
                                <th className="px-6 py-4 font-medium">User</th>
                                <th className="px-6 py-4 font-medium">Email</th>
                                <th className="px-6 py-4 font-medium">Account Type</th>
                                <th className="px-6 py-4 font-medium">Status</th>
                                <th className="px-6 py-4 font-medium">Joined On</th>
                                <th className="px-6 py-4 font-medium">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100 dark:divide-white/5">

                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="p-10 text-center text-gray-500">
                                        Loading users...
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan={6} className="p-10 text-center text-red-500">
                                        {error}
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="p-10 text-center text-gray-500">
                                        No users found.
                                    </td>
                                </tr>
                            ) : (
                                paginatedUsers.map((user) => (
                                    <tr
                                        key={user.id}
                                        className="transition hover:bg-gray-50 dark:hover:bg-white/5"
                                    >

                                        {/* User */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">

                                                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 font-semibold text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                                                    {user.username.charAt(0).toUpperCase()}
                                                </div>

                                                <div>
                                                    <p className="font-semibold text-gray-900 dark:text-white">
                                                        {`${user.first_name || ""} ${user.last_name || ""}`.trim() || user.username}
                                                    </p>

                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        @{user.username}
                                                    </p>
                                                </div>

                                            </div>
                                        </td>

                                        {/* Email */}
                                        <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                                            {user.email || "—"}
                                        </td>

                                        {/* Account Type */}
                                        <td className="px-6 py-4">
                                            <span className={`rounded-lg px-2.5 py-1 text-xs font-medium ${user.is_superuser
                                                ? "bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400"
                                                : "bg-gray-100 text-gray-600 dark:bg-white/10 dark:text-gray-300"
                                                }`}>
                                                {user.is_superuser ? "Super Admin" : "Regular User"}
                                            </span>
                                        </td>

                                        {/* Status */}
                                        <td className="px-6 py-4">
                                            <span className={`rounded-full px-3 py-1 text-xs font-medium ${user.is_active
                                                ? "bg-green-100 text-green-700 dark:bg-green-500/15 dark:text-green-400"
                                                : "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-400"
                                                }`}>
                                                {user.is_active ? "Active" : "Inactive"}
                                            </span>
                                        </td>

                                        {/* Joined Date */}
                                        <td className="px-6 py-4 text-gray-600 dark:text-gray-300">
                                            {new Date(user.date_joined).toLocaleDateString("en-IN", {
                                                day: "2-digit",
                                                month: "short",
                                                year: "numeric"
                                            })}
                                        </td>

                                        {/* Actions */}
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2">

                                                <button
                                                    title="View User"
                                                    onClick={() => handleViewUser(user.id)}
                                                    className="rounded-lg p-2 text-gray-500 hover:bg-violet-100 hover:text-violet-600 dark:hover:bg-violet-500/15"
                                                >
                                                    <Eye size={18} />
                                                </button>

                                                {canEditUser(user) && (
                                                    <button
                                                        title="Edit User"
                                                        onClick={() => handleEditUser(user.id)}
                                                        className="rounded-lg p-2 text-gray-500 hover:bg-violet-100 hover:text-violet-600 dark:hover:bg-violet-500/15"
                                                    >
                                                        <Pencil size={18} />
                                                    </button>
                                                )}

                                                {!user.is_superuser && (
                                                    <button
                                                        data-user-menu
                                                        title="More Actions"
                                                        onClick={(e) => handleOpenMenu(e, user.id)}
                                                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-white/10"
                                                    >
                                                        <MoreHorizontal size={18} />
                                                    </button>
                                                )}

                                            </div>
                                        </td>

                                    </tr>
                                ))
                            )}

                        </tbody>

                    </table>

                </div>
                {/* Pagination Footer */}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-gray-200 px-6 py-4 dark:border-white/10">

                    {/* Record Count */}
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Showing {filteredUsers.length === 0 ? 0 : startIndex + 1}
                        {" "}to {Math.min(endIndex, filteredUsers.length)}
                        {" "}of {filteredUsers.length} users
                    </p>

                    <div className="flex items-center gap-4">

                        {/* Rows Per Page */}
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                                Rows per page:
                            </span>

                            <select
                                value={rowsPerPage}
                                onChange={(e) => setRowsPerPage(Number(e.target.value))}
                                className="rounded-lg border border-gray-200 bg-transparent px-3 py-2 text-sm dark:border-white/10 dark:bg-[#272433] dark:text-white"
                            >
                                <option value={5}>5</option>
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                            </select>
                        </div>

                        {/* Pagination Controls */}
                        <div className="flex items-center gap-2">

                            <button
                                onClick={() => setCurrentPage((prev) => prev - 1)}
                                disabled={currentPage === 1}
                                aria-label="Previous page"
                                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/10"
                            >
                                <ChevronLeft size={18} />
                            </button>

                            <span className="text-sm text-gray-600 dark:text-gray-300">
                                {currentPage} / {totalPages}
                            </span>

                            <button
                                onClick={() => setCurrentPage((prev) => prev + 1)}
                                disabled={currentPage >= totalPages}
                                aria-label="Next page"
                                className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-white/10 dark:text-gray-300 dark:hover:bg-white/10"
                            >
                                <ChevronRight size={18} />
                            </button>

                        </div>

                    </div>

                </div>

            </div>
            {openMenuId !== null && menuUser && !menuUser.is_superuser && (
                <div
                    data-user-menu
                    style={{
                        top: menuPosition.top,
                        bottom: menuPosition.bottom,
                        right: menuPosition.right,
                    }}
                    className="fixed z-50 w-56 rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl dark:border-white/10 dark:bg-[#272433]"
                >
                    <button
                        onClick={() => handleAssignCompany(menuUser)}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10"
                    >
                        <Building2 size={17} />
                        Assign Company
                    </button>

                    <button
                        onClick={() => handleResetPassword(menuUser)}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10"
                    >
                        <KeyRound size={17} />
                        Reset Password
                    </button>

                    {!menuUser.is_superuser && (
                        <>
                            <div className="my-1 border-t border-gray-200 dark:border-white/10" />

                            <button
                                onClick={() => handleUserStatus(menuUser)}
                                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm ${menuUser.is_active
                                    ? "text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10"
                                    : "text-green-600 hover:bg-green-50 dark:hover:bg-green-500/10"
                                    }`}
                            >
                                {menuUser.is_active ? (
                                    <Ban size={17} />
                                ) : (
                                    <CheckCircle2 size={17} />
                                )}

                                {menuUser.is_active
                                    ? "Deactivate User"
                                    : "Activate User"}
                            </button>
                        </>
                    )}
                </div>
            )}
            <AddUserModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSuccess={refreshUsers}
            />
            <ViewUserModal
                isOpen={isViewModalOpen}
                user={selectedUser}
                canEdit={selectedUser ? canEditUser(selectedUser) : false}
                onClose={() => {
                    setIsViewModalOpen(false);
                    setSelectedUser(null);
                }}
                onEdit={(user) => handleEditUser(user.id)}
            />
            <EditUserModal
                isOpen={isEditModalOpen}
                user={selectedUser}
                onClose={() => {
                    setIsEditModalOpen(false);
                    setSelectedUser(null);
                }}
                onSuccess={refreshUsers}
            />
            <UserStatusModal
                isOpen={isStatusModalOpen}
                user={statusUser}
                loading={statusLoading}
                onClose={() => {
                    if (!statusLoading) {
                        setIsStatusModalOpen(false);
                        setStatusUser(null);
                    }
                }}
                onConfirm={handleConfirmStatus}
            />
            <ResetPasswordModal
                isOpen={isResetPasswordModalOpen}
                user={resetPasswordUser}
                onClose={() => {
                    setIsResetPasswordModalOpen(false);
                    setResetPasswordUser(null);
                }}
            />
            <AssignCompanyModal
                isOpen={isAssignCompanyModalOpen}
                user={assignCompanyUser}
                onClose={() => {
                    setIsAssignCompanyModalOpen(false);
                    setAssignCompanyUser(null);
                }}
                onSuccess={refreshUsers}
            />

        </div>
    );
}

export default Users;