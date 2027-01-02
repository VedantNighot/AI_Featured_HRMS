import { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";

import {
    ArrowLeft,
    UserRound,
    BriefcaseBusiness,
    LayoutDashboard,
    MapPin,
    Phone,
    Files,
    Landmark,
    History,
    Pencil,
    LoaderCircle,
} from "lucide-react";

import { useCompany } from "../../hooks/useCompany";
import { getEmployee } from "../../services/employeeService";
import AddEmployeeModal from "../../components/employees/AddEmployeeModal";

const cardClass =
    "min-w-0 rounded-2xl border border-gray-200/70 bg-white p-5 shadow-sm dark:border-white/5 dark:bg-[#272433]";

const statusStyles = {
    active: "bg-emerald-500/10 text-emerald-500",
    probation: "bg-amber-500/10 text-amber-500",
    notice_period: "bg-orange-500/10 text-orange-500",
    inactive: "bg-gray-500/10 text-gray-500",
    resigned: "bg-gray-500/10 text-gray-500",
    terminated: "bg-red-500/10 text-red-500",
};

const tabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "personal", label: "Personal Details", icon: UserRound, sensitive: true },
    { id: "employment", label: "Employment", icon: BriefcaseBusiness },
    { id: "addresses", label: "Addresses", icon: MapPin, sensitive: true },
    { id: "emergency", label: "Emergency Contacts", icon: Phone, sensitive: true },
    { id: "documents", label: "Documents", icon: Files, sensitive: true },
    { id: "bank", label: "Bank Details", icon: Landmark, sensitive: true },
    { id: "history", label: "History", icon: History, sensitive: true },
];

const formatDate = (value) => {
    if (!value) return "—";

    const date = new Date(`${value}T00:00:00`);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatText = (value) =>
    value ? value.replaceAll("_", " ") : "—";

const InformationCard = ({ title, icon: Icon, fields }) => (
    <div className={cardClass}>
        <div className="flex items-center gap-3 border-b border-gray-100 pb-4 dark:border-white/5">
            <div className="rounded-xl bg-violet-500/10 p-2.5 text-violet-500">
                <Icon size={20} />
            </div>

            <h2 className="font-semibold text-gray-900 dark:text-white">
                {title}
            </h2>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
            {fields.map(([label, value]) => (
                <div key={label} className="min-w-0">
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                        {label}
                    </p>

                    <p className="mt-1.5 break-words text-sm font-medium text-gray-900 dark:text-white">
                        {value || "—"}
                    </p>
                </div>
            ))}
        </div>
    </div>
);

const EmployeeProfile = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { employeeId } = useParams();
    const { activeMembership } = useCompany();

    const companyId = activeMembership?.company;

    const canManage = ["company_admin", "hr_manager"].includes(
        activeMembership?.role
    );

    const [employee, setEmployee] = useState(null);
    const [activeTab, setActiveTab] = useState("overview");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [editModalOpen, setEditModalOpen] = useState(false);
    const visibleTabs = tabs.filter(
        (tab) => !tab.sensitive || canManage
    );

    // Fetch employee profile
    useEffect(() => {
        let cancelled = false;

        setEmployee(null);
        setEditModalOpen(false);
        setActiveTab("overview");
        setError("");
        setLoading(true);

        const fetchEmployee = async () => {
            try {
                const data = await getEmployee(companyId, employeeId);

                if (!cancelled) {
                    setEmployee(data);
                }
            } catch {
                if (!cancelled) {
                    setError("Unable to load employee profile.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        if (companyId && employeeId) {
            fetchEmployee();
        } else {
            setError("Invalid company or employee.");
            setLoading(false);
        }

        return () => {
            cancelled = true;
        };
    }, [companyId, employeeId]);

    useEffect(() => {
        if (
            location.state?.openEdit &&
            employee?.id === employeeId &&
            canManage &&
            !loading
        ) {
            setEditModalOpen(true);

            navigate(location.pathname, {
                replace: true,
                state: null,
            });
        }
    }, [
        location,
        employee,
        employeeId,
        canManage,
        loading,
        navigate,
    ]);

    const selectedTab = visibleTabs.some(
        (tab) => tab.id === activeTab
    )
        ? activeTab
        : "overview";

    if (loading) {
        return (
            <div className="flex items-center justify-center gap-3 py-24 text-gray-500 dark:text-gray-400">
                <LoaderCircle size={24} className="animate-spin" />
                Loading employee profile...
            </div>
        );
    }

    if (error || !employee) {
        return (
            <div className="space-y-4">
                <button
                    type="button"
                    onClick={() => navigate("/company/employees")}
                    className="flex items-center gap-2 text-sm text-violet-500"
                >
                    <ArrowLeft size={18} />
                    Back to Employees
                </button>

                <div
                    role="alert"
                    className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-500"
                >
                    {error || "Employee not found."}
                </div>
            </div>
        );
    }

    const personalFields = [
        ["Employee Code", employee.employee_code],
        ["Full Name", employee.full_name],
        ["First Name", employee.first_name],
        ["Middle Name", employee.middle_name],
        ["Last Name", employee.last_name],
        ["Gender", formatText(employee.gender)],
        ["Date of Birth", formatDate(employee.date_of_birth)],
        ["Phone Number", employee.phone],
        ["Personal Email", employee.personal_email],
        ["Work Email", employee.work_email],
    ];

    const employmentFields = [
        ["Department", employee.department_name],
        ["Designation", employee.designation_name],
        ["Employment Type", employee.employment_type_name],
        ["Reporting Manager", employee.reporting_manager_name],
        ["Joining Date", formatDate(employee.joining_date)],
        ["Confirmation Date", formatDate(employee.confirmation_date)],
        ["Employment Status", formatText(employee.employment_status)],
        ["Exit Date", formatDate(employee.exit_date)],
    ];

    const basicFields = [
        ["Employee Code", employee.employee_code],
        ["Full Name", employee.full_name],
        ["Work Email", employee.work_email],
        ["Department", employee.department_name],
        ["Designation", employee.designation_name],
        ["Employment Type", employee.employment_type_name],
        ["Joining Date", formatDate(employee.joining_date)],
        ["Employment Status", formatText(employee.employment_status)],
    ];

    return (
        <div className="min-w-0 space-y-6">

            {/* Back Button */}
            <button
                type="button"
                onClick={() => navigate("/company/employees")}
                className="flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-violet-500 dark:text-gray-400"
            >
                <ArrowLeft size={18} />
                Back to Employees
            </button>

            {/* Profile Header */}
            <div className={cardClass}>
                <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">

                    <div className="flex min-w-0 items-center gap-4">
                        <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-violet-500/15 text-3xl font-semibold text-violet-500">
                            {employee.first_name?.[0]}
                            {employee.last_name?.[0]}
                        </div>

                        <div className="min-w-0">
                            <h1 className="break-words text-2xl font-semibold text-gray-900 dark:text-white">
                                {employee.full_name}
                            </h1>

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                {employee.designation_name || "—"}
                            </p>

                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                {employee.employee_code} ·{" "}
                                {employee.department_name || "—"}
                            </p>

                            <span
                                className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-medium capitalize ${statusStyles[employee.employment_status] ||
                                    "bg-gray-500/10 text-gray-500"
                                    }`}
                            >
                                {formatText(employee.employment_status)}
                            </span>
                        </div>
                    </div>

                    {canManage && (
                        <button
                            type="button"
                            onClick={() => setEditModalOpen(true)}
                            className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-violet-700 px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            <Pencil size={17} />
                            Edit Profile
                        </button>
                    )}
                </div>

                {/* Employment Summary */}
                <div className="mt-6 grid grid-cols-1 gap-5 border-t border-gray-100 pt-5 dark:border-white/5 sm:grid-cols-3">

                    <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            Employment Type
                        </p>
                        <p className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                            {employee.employment_type_name || "—"}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            Joining Date
                        </p>
                        <p className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                            {formatDate(employee.joining_date)}
                        </p>
                    </div>

                    {canManage && (
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                Reporting Manager
                            </p>
                            <p className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
                                {employee.reporting_manager_name ||
                                    "Not Assigned"}
                            </p>
                        </div>
                    )}

                </div>
            </div>

            {/* Profile Layout */}
            <div className="grid min-w-0 grid-cols-1 items-start gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">

                {/* Mobile Navigation */}
                <div className="lg:hidden">
                    <select
                        value={selectedTab}
                        onChange={(e) => setActiveTab(e.target.value)}
                        aria-label="Employee profile section"
                        className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm text-gray-900 outline-none dark:border-white/10 dark:bg-[#272433] dark:text-white"
                    >
                        {visibleTabs.map((tab) => (
                            <option key={tab.id} value={tab.id}>
                                {tab.label}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Desktop Navigation */}
                <div className="hidden rounded-2xl border border-gray-200/70 bg-white p-3 shadow-sm dark:border-white/5 dark:bg-[#272433] lg:block">
                    <nav
                        aria-label="Employee profile navigation"
                        className="space-y-1"
                    >
                        {visibleTabs.map((tab) => {
                            const Icon = tab.icon;

                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveTab(tab.id)}
                                    aria-current={
                                        selectedTab === tab.id
                                            ? "page"
                                            : undefined
                                    }
                                    className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium transition ${selectedTab === tab.id
                                        ? "bg-violet-500/15 text-violet-500 dark:text-violet-400"
                                        : "text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5"
                                        }`}
                                >
                                    <Icon size={18} className="shrink-0" />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                {/* Profile Content */}
                <div className="min-w-0 space-y-5">

                    {selectedTab === "overview" && (
                        canManage ? (
                            <>
                                <InformationCard
                                    title="Personal Information"
                                    icon={UserRound}
                                    fields={personalFields}
                                />

                                <InformationCard
                                    title="Employment Information"
                                    icon={BriefcaseBusiness}
                                    fields={employmentFields}
                                />
                            </>
                        ) : (
                            <InformationCard
                                title="Employee Information"
                                icon={UserRound}
                                fields={basicFields}
                            />
                        )
                    )}

                    {selectedTab === "personal" && canManage && (
                        <InformationCard
                            title="Personal Information"
                            icon={UserRound}
                            fields={personalFields}
                        />
                    )}

                    {selectedTab === "employment" && (
                        <InformationCard
                            title="Employment Information"
                            icon={BriefcaseBusiness}
                            fields={
                                canManage
                                    ? employmentFields
                                    : basicFields.slice(3)
                            }
                        />
                    )}

                    {["addresses", "emergency", "documents", "bank", "history"].includes(selectedTab) &&
                        canManage && (
                            <div className={`${cardClass} py-16 text-center`}>
                                <h3 className="font-semibold text-gray-900 dark:text-white">
                                    {visibleTabs.find(
                                        (tab) => tab.id === selectedTab
                                    )?.label}
                                </h3>

                                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                    Module integration pending.
                                </p>
                            </div>
                        )}

                </div>
            </div>
            {canManage && editModalOpen && employee && (
                <AddEmployeeModal
                    open={editModalOpen}
                    companyId={companyId}
                    employeeToEdit={employee}
                    onClose={() => setEditModalOpen(false)}
                    onSuccess={(updatedEmployee) => {
                        setEmployee(updatedEmployee);
                        setEditModalOpen(false);
                    }}
                />
            )}
        </div>
    );
};

export default EmployeeProfile;