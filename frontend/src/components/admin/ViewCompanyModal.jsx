import {
    X,
    Building2,
    Mail,
    Phone,
    MapPin,
    CalendarDays,
    Pencil,
} from "lucide-react";

function ViewCompanyModal({ isOpen, onClose, company, onEdit }) {
    if (!isOpen || !company) return null;

    const details = [
        {
            label: "Email Address",
            value: company.email,
            icon: Mail,
        },
        {
            label: "Phone Number",
            value: company.phone,
            icon: Phone,
        },
        {
            label: "Company Address",
            value: company.address,
            icon: MapPin,
        },
        {
            label: "Created On",
            value: new Date(company.created_at).toLocaleDateString(
                "en-IN",
                {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                }
            ),
            icon: CalendarDays,
        },
    ];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

            {/* Background Overlay */}
            <div
                className="absolute inset-0 bg-black/40"
                onClick={onClose}
            />

            {/* Modal */}
            <div className="relative z-10 flex w-full max-w-3xl max-h-[90vh] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#272433]">

                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5 dark:border-white/10">

                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-violet-500/10 p-3 text-violet-500">
                            <Building2 size={22} />
                        </div>

                        <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                            Company Details
                        </h2>
                    </div>

                    <button
                        onClick={onClose}
                        aria-label="Close modal"
                        className="cursor-pointer rounded-lg p-2 text-gray-500 hover:bg-gray-500/10"
                    >
                        <X size={22} />
                    </button>
                </div>

                {/* Modal Content */}
                <div className="space-y-6 overflow-y-auto p-6">

                    {/* Company Banner */}
                    <div className="relative isolate overflow-hidden rounded-2xl border border-violet-500/10 bg-gradient-to-r from-violet-50 to-violet-200 p-6 dark:from-[#30283F] dark:to-[#493369]">

                        {/* Decorative Waves */}
                        <svg
                            viewBox="0 0 600 200"
                            preserveAspectRatio="none"
                            className="pointer-events-none absolute inset-0 -z-10 h-full w-full text-violet-500"
                        >
                            <path
                                d="M0 200 C200 200 250 150 350 140 S500 20 600 0 V200 Z"
                                fill="currentColor"
                                opacity="0.08"
                            />

                            <path
                                d="M0 200 C250 200 350 180 420 110 S550 90 600 50 V200 Z"
                                fill="currentColor"
                                opacity="0.12"
                            />
                        </svg>

                        <div className="flex items-center gap-5">

                            {/* Company Logo */}
                            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-violet-500/10 bg-white shadow-sm dark:bg-[#30283F]">

                                {company.logo ? (
                                    <img
                                        src={new URL(
                                            company.logo,
                                            import.meta.env.VITE_API_BASE_URL
                                        ).href}
                                        alt={`${company.name} logo`}
                                        className="h-full w-full object-contain p-3"
                                    />
                                ) : (
                                    <span className="text-5xl font-extrabold italic text-violet-600">
                                        {company.name.charAt(0).toUpperCase()}
                                    </span>
                                )}

                            </div>

                            {/* Company Name and Status */}
                            <div className="min-w-0">

                                <h3 className="break-words text-2xl font-bold text-gray-900 dark:text-white">
                                    {company.name}
                                </h3>

                                <span className={`mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${
                                    company.is_active
                                        ? "bg-green-500/15 text-green-600 dark:text-green-400"
                                        : "bg-red-500/15 text-red-600 dark:text-red-400"
                                }`}>

                                    <span className="h-2 w-2 rounded-full bg-current" />

                                    {company.is_active
                                        ? "Active"
                                        : "Inactive"}
                                </span>

                            </div>
                        </div>
                    </div>

                    {/* Information Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        {details.map(({ label, value, icon: Icon }) => (

                            <div
                                key={label}
                                className="flex items-center gap-4 rounded-xl border border-gray-200 p-4 shadow-sm dark:border-white/10 dark:bg-white/[0.02]"
                            >

                                <div className={`shrink-0 rounded-xl p-3 ${
                                    label === "Phone Number"
                                        ? "bg-green-500/10 text-green-500"
                                        : "bg-violet-500/10 text-violet-500"
                                }`}>
                                    <Icon size={22} />
                                </div>

                                <div className="min-w-0">

                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {label}
                                    </p>

                                    <p className="mt-1 break-words text-sm font-semibold text-gray-900 dark:text-white">
                                        {value || "Not provided"}
                                    </p>

                                </div>
                            </div>

                        ))}

                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-5 dark:border-white/10">

                    <button
                        onClick={onClose}
                        className="cursor-pointer rounded-xl border border-gray-200 px-6 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-white/10 dark:text-white dark:hover:bg-white/5"
                    >
                        Close
                    </button>

                    <button
                        onClick={() => onEdit?.(company)}
                        disabled={!onEdit}
                        className="flex cursor-pointer items-center gap-2 rounded-xl bg-violet-600 px-6 py-2.5 text-sm font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Pencil size={16} />
                        Edit
                    </button>

                </div>
            </div>
        </div>
    );
}

export default ViewCompanyModal;