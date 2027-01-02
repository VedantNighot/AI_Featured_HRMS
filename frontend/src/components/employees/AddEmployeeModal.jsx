import { useEffect, useState } from "react";
import {
    X,
    UserPlus,
    UserRound,
    BriefcaseBusiness,
    ClipboardCheck,
    ArrowLeft,
    ArrowRight,
    Check,
    LoaderCircle,
} from "lucide-react";

import toast from "react-hot-toast";
import { getDepartments } from "../../services/departmentService";

import {
    getEmployees,
    getDesignations,
    getEmploymentTypes,
    createEmployee,
    updateEmployee,
} from "../../services/employeeService";

const initialForm = {
    employee_code: "",
    first_name: "",
    middle_name: "",
    last_name: "",
    personal_email: "",
    work_email: "",
    phone: "",
    gender: "",
    date_of_birth: "",
    department: "",
    designation: "",
    employment_type: "",
    reporting_manager: "",
    joining_date: "",
    confirmation_date: "",
};

const steps = [
    { title: "Personal", icon: UserRound },
    { title: "Employment", icon: BriefcaseBusiness },
    { title: "Review", icon: ClipboardCheck },
];

const inputClass =
    "w-full min-w-0 rounded-xl border border-gray-200 bg-gray-50 px-3 py-2.5 text-sm text-gray-900 outline-none transition focus:border-violet-500 dark:border-white/10 dark:bg-[#302C3F] dark:text-white";

const Field = ({ label, required, children }) => (
    <label className="min-w-0 space-y-2">
        <span className="block text-sm font-medium text-gray-700 dark:text-gray-300">
            {label}
            {required && (
                <span className="ml-1 text-red-500">*</span>
            )}
        </span>
        {children}
    </label>
);

const AddEmployeeModal = ({
    open,
    onClose,
    onSuccess,
    companyId,
    employeeToEdit = null,
}) => {
    const isEditMode = Boolean(employeeToEdit?.id);
    const [step, setStep] = useState(1);
    const [form, setForm] = useState({ ...initialForm });

    const [departments, setDepartments] = useState([]);
    const [designations, setDesignations] = useState([]);
    const [employmentTypes, setEmploymentTypes] = useState([]);
    const [employees, setEmployees] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");
    const [masterDataError, setMasterDataError] = useState(false);

    // Fetch company-specific master data
    useEffect(() => {
        if (!open || !companyId) return;

        let cancelled = false;

        setStep(1);
        setForm(
            employeeToEdit
                ? {
                    employee_code: employeeToEdit.employee_code || "",
                    first_name: employeeToEdit.first_name || "",
                    middle_name: employeeToEdit.middle_name || "",
                    last_name: employeeToEdit.last_name || "",
                    personal_email: employeeToEdit.personal_email || "",
                    work_email: employeeToEdit.work_email || "",
                    phone: employeeToEdit.phone || "",
                    gender: employeeToEdit.gender || "",
                    date_of_birth: employeeToEdit.date_of_birth || "",
                    department: employeeToEdit.department || "",
                    designation: employeeToEdit.designation || "",
                    employment_type: employeeToEdit.employment_type || "",
                    reporting_manager: employeeToEdit.reporting_manager || "",
                    joining_date: employeeToEdit.joining_date || "",
                    confirmation_date: employeeToEdit.confirmation_date || "",
                }
                : { ...initialForm }
        );
        setError("");
        setLoading(true);
        setMasterDataError(false);

        setDepartments([]);
        setDesignations([]);
        setEmploymentTypes([]);
        setEmployees([]);

        const fetchMasterData = async () => {
            try {
                const [
                    departmentData,
                    designationData,
                    employmentTypeData,
                    employeeData,
                ] = await Promise.all([
                    getDepartments(companyId),
                    getDesignations(companyId),
                    getEmploymentTypes(companyId),
                    getEmployees(companyId),
                ]);

                if (
                    ![
                        departmentData,
                        designationData,
                        employmentTypeData,
                        employeeData,
                    ].every(Array.isArray)
                ) {
                    throw new Error("Invalid master data response.");
                }

                if (cancelled) return;

                setDepartments(
                    departmentData.filter(
                        (item) =>
                            item.is_active ||
                            item.id === employeeToEdit?.department
                    )
                );

                setDesignations(
                    designationData.filter(
                        (item) =>
                            item.is_active ||
                            item.id === employeeToEdit?.designation
                    )
                );

                setEmploymentTypes(
                    employmentTypeData.filter(
                        (item) =>
                            item.is_active ||
                            item.id === employeeToEdit?.employment_type
                    )
                );

                setEmployees(
                    employeeData.filter(
                        (employee) =>
                            employee.id !== employeeToEdit?.id &&
                            (
                                ["active", "probation", "notice_period"].includes(
                                    employee.employment_status
                                ) ||
                                employee.id === employeeToEdit?.reporting_manager
                            )
                    )
                );
            } catch {
                if (!cancelled) {
                    setMasterDataError(true);
                    setError(
                        "Unable to load employee master data. Please close and reopen the form."
                    );
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchMasterData();

        return () => {
            cancelled = true;
        };
    }, [open, companyId, employeeToEdit]);

    // Update form fields
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));

        setError("");
    };

    // Validate personal information
    const validatePersonal = () => {
        if (!form.employee_code.trim()) {
            return "Employee code is required.";
        }

        if (!form.first_name.trim()) {
            return "First name is required.";
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (
            form.personal_email &&
            !emailPattern.test(form.personal_email.trim())
        ) {
            return "Enter a valid personal email.";
        }

        if (
            form.work_email &&
            !emailPattern.test(form.work_email.trim())
        ) {
            return "Enter a valid work email.";
        }

        if (
            form.date_of_birth &&
            new Date(`${form.date_of_birth}T00:00:00`) > new Date()
        ) {
            return "Date of birth cannot be in the future.";
        }

        return "";
    };

    // Validate employment information
    const validateEmployment = () => {
        if (!form.department) {
            return "Please select a department.";
        }

        if (!form.designation) {
            return "Please select a designation.";
        }

        if (!form.employment_type) {
            return "Please select an employment type.";
        }

        if (!form.joining_date) {
            return "Joining date is required.";
        }

        if (
            form.date_of_birth &&
            form.joining_date < form.date_of_birth
        ) {
            return "Joining date cannot be before date of birth.";
        }

        if (
            form.confirmation_date &&
            form.confirmation_date < form.joining_date
        ) {
            return "Confirmation date cannot be before joining date.";
        }
        if (
            isEditMode &&
            form.reporting_manager === employeeToEdit.id
        ) {
            return "An employee cannot be their own reporting manager.";
        }

        return "";
    };

    const handleNext = () => {
        const message =
            step === 1
                ? validatePersonal()
                : validateEmployment();

        if (message) {
            setError(message);
            return;
        }

        setError("");
        setStep((previous) => Math.min(previous + 1, 3));
    };

    const handleBack = () => {
        setError("");
        setStep((previous) => Math.max(previous - 1, 1));
    };

    // Submit employee
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (loading || submitting || masterDataError || !companyId) return;

        if (step !== 3) {
            handleNext();
            return;
        }

        const personalError = validatePersonal();
        const employmentError = validateEmployment();

        if (personalError || employmentError) {
            setError(personalError || employmentError);
            return;
        }

        setSubmitting(true);
        setError("");

        const payload = {
            ...form,
            employee_code: form.employee_code.trim().toUpperCase(),
            first_name: form.first_name.trim(),
            middle_name: form.middle_name.trim(),
            last_name: form.last_name.trim(),
            personal_email: form.personal_email.trim(),
            work_email: form.work_email.trim(),
            phone: form.phone.trim(),
            date_of_birth: form.date_of_birth || null,
            confirmation_date: form.confirmation_date || null,
            reporting_manager: form.reporting_manager || null,
        };

        if (isEditMode) {
            Object.keys(payload).forEach((key) => {
                if (
                    (payload[key] ?? "") ===
                    (employeeToEdit[key] ?? "")
                ) {
                    delete payload[key];
                }
            });

            if (Object.keys(payload).length === 0) {
                setSubmitting(false);
                toast("No changes detected.");
                return;
            }
        }

        let employee;

        try {
            if (isEditMode) {
                employee = await updateEmployee(
                    companyId,
                    employeeToEdit.id,
                    payload
                );
            } else {
                employee = await createEmployee(
                    companyId,
                    payload
                );
            }
        } catch (err) {
            const response = err.response?.data;

            const message =
                typeof response === "string"
                    ? response
                    : response?.detail ||
                    (response
                        ? Object.entries(response)
                            .map(([field, value]) =>
                                `${field.replaceAll("_", " ")}: ${Array.isArray(value)
                                    ? value.join(", ")
                                    : String(value)
                                }`
                            )
                            .join(" | ")
                        : isEditMode
                            ? "Unable to update employee."
                            : "Unable to create employee.");

            setError(message);
            setSubmitting(false);
            return;
        }

        setSubmitting(false);
        toast.success(
            isEditMode
                ? "Employee updated successfully."
                : "Employee created successfully."
        );
        onClose?.();
        onSuccess?.(employee);
    };

    const getName = (items, id) =>
        items.find((item) => item.id === id)?.name || "—";

    const reportingManagerName =
        employees.find(
            (employee) => employee.id === form.reporting_manager
        )?.full_name || "—";

    const reviewFields = [
        ["Employee Code", form.employee_code.toUpperCase()],
        [
            "Full Name",
            [form.first_name, form.middle_name, form.last_name]
                .filter(Boolean)
                .join(" "),
        ],
        ["Personal Email", form.personal_email],
        ["Work Email", form.work_email],
        ["Phone", form.phone],
        ["Gender", form.gender.replaceAll("_", " ")],
        ["Date of Birth", form.date_of_birth],
        ["Department", getName(departments, form.department)],
        ["Designation", getName(designations, form.designation)],
        [
            "Employment Type",
            getName(employmentTypes, form.employment_type),
        ],
        ["Reporting Manager", reportingManagerName],
        ["Joining Date", form.joining_date],
        ["Confirmation Date", form.confirmation_date],
    ];

    if (!open) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-3 backdrop-blur-sm sm:p-6">

            <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="add-employee-title"
                className="flex max-h-[90dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#272433]"
            >
                {/* Modal Header */}
                <div className="flex shrink-0 items-center justify-between gap-3 border-b border-gray-200 p-5 dark:border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                            <UserPlus size={24} />
                        </div>

                        <div>
                            <h2
                                id="add-employee-title"
                                className="text-xl font-semibold text-gray-900 dark:text-white"
                            >
                                {isEditMode ? "Edit Employee" : "Add Employee"}
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                {isEditMode
                                    ? "Update employee personal and employment information."
                                    : "Add a new employee to your organization."}
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        aria-label="Close modal"
                        className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50 dark:text-gray-400 dark:hover:bg-white/5"
                    >
                        <X size={22} />
                    </button>
                </div>

                {/* Step Indicator */}
                <div className="shrink-0 border-b border-gray-200 px-5 py-4 dark:border-white/10">
                    <div className="grid grid-cols-3 gap-2">
                        {steps.map((item, index) => {
                            const Icon = item.icon;
                            const number = index + 1;

                            return (
                                <div
                                    key={item.title}
                                    className={`flex items-center justify-center gap-2 rounded-xl px-2 py-3 text-xs font-medium sm:text-sm ${step >= number
                                        ? "bg-violet-500/10 text-violet-600 dark:text-violet-400"
                                        : "bg-gray-100 text-gray-500 dark:bg-white/5 dark:text-gray-400"
                                        }`}
                                >
                                    {step > number ? (
                                        <Check size={17} />
                                    ) : (
                                        <Icon size={17} />
                                    )}

                                    {item.title}
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-gray-100 dark:bg-white/10">
                        <div
                            className="h-full rounded-full bg-violet-600 transition-all duration-300"
                            style={{
                                width: `${(step / 3) * 100}%`,
                            }}
                        />
                    </div>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="flex min-h-0 flex-1 flex-col"
                >
                    {/* Scrollable Form Body */}
                    <div className="min-h-0 flex-1 overflow-y-auto p-5">

                        {error && (
                            <div
                                role="alert"
                                className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-500"
                            >
                                {error}
                            </div>
                        )}

                        {loading ? (
                            <div className="flex items-center justify-center gap-3 py-16 text-gray-500 dark:text-gray-400">
                                <LoaderCircle
                                    size={22}
                                    className="animate-spin"
                                />
                                Loading employee master data...
                            </div>
                        ) : (
                            <>
                                {/* Step 1: Personal Information */}
                                {step === 1 && (
                                    <div className="space-y-5">
                                        <h3 className="font-semibold text-gray-900 dark:text-white">
                                            Personal Information
                                        </h3>

                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                            {[
                                                ["employee_code", "Employee Code", "text", true],
                                                ["first_name", "First Name", "text", true],
                                                ["middle_name", "Middle Name", "text", false],
                                                ["last_name", "Last Name", "text", false],
                                                ["personal_email", "Personal Email", "email", false],
                                                ["work_email", "Work Email", "email", false],
                                                ["phone", "Phone Number", "tel", false],
                                                ["date_of_birth", "Date of Birth", "date", false],
                                            ].map(([name, label, type, required]) => (
                                                <Field
                                                    key={name}
                                                    label={label}
                                                    required={required}
                                                >
                                                    <input
                                                        name={name}
                                                        type={type}
                                                        value={form[name]}
                                                        onChange={handleChange}
                                                        required={required}
                                                        placeholder={`Enter ${label.toLowerCase()}`}
                                                        className={inputClass}
                                                    />
                                                </Field>
                                            ))}

                                            <Field label="Gender">
                                                <select
                                                    name="gender"
                                                    value={form.gender}
                                                    onChange={handleChange}
                                                    className={inputClass}
                                                >
                                                    <option value="">
                                                        Select Gender
                                                    </option>
                                                    <option value="male">Male</option>
                                                    <option value="female">Female</option>
                                                    <option value="other">Other</option>
                                                    <option value="not_disclosed">
                                                        Prefer not to disclose
                                                    </option>
                                                </select>
                                            </Field>
                                        </div>
                                    </div>
                                )}

                                {/* Step 2: Employment Information */}
                                {step === 2 && (
                                    <div className="space-y-5">
                                        <h3 className="font-semibold text-gray-900 dark:text-white">
                                            Employment Information
                                        </h3>

                                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                                            <Field label="Department" required>
                                                <select
                                                    name="department"
                                                    value={form.department}
                                                    onChange={handleChange}
                                                    className={inputClass}
                                                    required
                                                >
                                                    <option value="">
                                                        Select Department
                                                    </option>

                                                    {departments.map((item) => (
                                                        <option
                                                            key={item.id}
                                                            value={item.id}
                                                            disabled={!item.is_active}
                                                        >
                                                            {item.name}
                                                            {!item.is_active && " (Inactive)"}
                                                        </option>
                                                    ))}
                                                </select>
                                            </Field>

                                            <Field label="Designation" required>
                                                <select
                                                    name="designation"
                                                    value={form.designation}
                                                    onChange={handleChange}
                                                    className={inputClass}
                                                    required
                                                >
                                                    <option value="">
                                                        Select Designation
                                                    </option>

                                                    {designations.map((item) => (
                                                        <option
                                                            key={item.id}
                                                            value={item.id}
                                                            disabled={!item.is_active}
                                                        >
                                                            {item.name}
                                                            {!item.is_active && " (Inactive)"}
                                                        </option>
                                                    ))}
                                                </select>
                                            </Field>

                                            <Field label="Employment Type" required>
                                                <select
                                                    name="employment_type"
                                                    value={form.employment_type}
                                                    onChange={handleChange}
                                                    className={inputClass}
                                                    required
                                                >
                                                    <option value="">
                                                        Select Employment Type
                                                    </option>

                                                    {employmentTypes.map((item) => (
                                                        <option
                                                            key={item.id}
                                                            value={item.id}
                                                            disabled={!item.is_active}
                                                        >
                                                            {item.name}
                                                            {!item.is_active && " (Inactive)"}
                                                        </option>
                                                    ))}
                                                </select>
                                            </Field>

                                            <Field label="Reporting Manager">
                                                <select
                                                    name="reporting_manager"
                                                    value={form.reporting_manager}
                                                    onChange={handleChange}
                                                    className={inputClass}
                                                >
                                                    <option value="">
                                                        No Reporting Manager
                                                    </option>

                                                    {employees.map((employee) => {
                                                        const isEligible = [
                                                            "active",
                                                            "probation",
                                                            "notice_period",
                                                        ].includes(employee.employment_status);

                                                        return (
                                                            <option
                                                                key={employee.id}
                                                                value={employee.id}
                                                                disabled={!isEligible}
                                                            >
                                                                {employee.full_name}
                                                                {" - "}
                                                                {employee.employee_code}
                                                                {!isEligible && " (Inactive)"}
                                                            </option>
                                                        );
                                                    })}
                                                </select>
                                            </Field>

                                            <Field label="Joining Date" required>
                                                <input
                                                    type="date"
                                                    name="joining_date"
                                                    value={form.joining_date}
                                                    onChange={handleChange}
                                                    className={inputClass}
                                                    required
                                                />
                                            </Field>

                                            <Field label="Confirmation Date">
                                                <input
                                                    type="date"
                                                    name="confirmation_date"
                                                    value={form.confirmation_date}
                                                    onChange={handleChange}
                                                    className={inputClass}
                                                />
                                            </Field>

                                        </div>
                                    </div>
                                )}

                                {/* Step 3: Review */}
                                {step === 3 && (
                                    <div className="space-y-4">
                                        <h3 className="font-semibold text-gray-900 dark:text-white">
                                            Review Employee Details
                                        </h3>

                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            {isEditMode
                                                ? "Verify all information before updating the employee."
                                                : "Verify all information before creating the employee."}
                                        </p>

                                        <div className="grid grid-cols-1 gap-4 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-white/5 dark:bg-white/5 sm:grid-cols-2">
                                            {reviewFields.map(([label, value]) => (
                                                <div
                                                    key={label}
                                                    className="min-w-0"
                                                >
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        {label}
                                                    </p>

                                                    <p className="mt-1 break-words text-sm font-medium text-gray-900 dark:text-white">
                                                        {value || "—"}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {/* Modal Footer */}
                    <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-gray-200 p-5 dark:border-white/10">

                        <button
                            type="button"
                            disabled={submitting}
                            onClick={step === 1 ? onClose : handleBack}
                            className="flex items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-600 disabled:opacity-50 dark:border-white/10 dark:text-gray-300"
                        >
                            {step > 1 && <ArrowLeft size={17} />}

                            {step === 1 ? "Cancel" : "Back"}
                        </button>

                        <button
                            type="submit"
                            disabled={loading || submitting || masterDataError}
                            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-violet-700 px-5 py-2.5 text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {submitting ? (
                                <>
                                    <LoaderCircle
                                        size={17}
                                        className="animate-spin"
                                    />
                                    {isEditMode ? "Updating..." : "Creating..."}
                                </>
                            ) : step === 3 ? (
                                <>
                                    <Check size={17} />
                                    {isEditMode ? "Update Employee" : "Create Employee"}
                                </>
                            ) : (
                                <>
                                    Next Step
                                    <ArrowRight size={17} />
                                </>
                            )}
                        </button>

                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddEmployeeModal;