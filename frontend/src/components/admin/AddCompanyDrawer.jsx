import { useState } from "react";
import { createCompany } from "../../services/companyService";
import toast from "react-hot-toast";
import { X, Building2, Upload, ImagePlus } from "lucide-react";
function AddCompanyDrawer({ isOpen, onClose, onSuccess }) {
    const [logo, setLogo] = useState(null);
    const [logoPreview, setLogoPreview] = useState(null);

    const inputClass =
        "w-full rounded-xl border border-gray-200 bg-transparent px-4 py-3 text-sm text-gray-900 outline-none transition-colors focus:border-violet-500 dark:border-white/10 dark:text-white";

    const labelClass =
        "mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300";

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        address: "",
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));

    };

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email.trim()
    );
    const isFormValid =
        formData.name.trim() !== "" && isValidEmail;

    const handleLogoChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            toast.error("Only JPG, PNG and WEBP images are allowed.");
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            toast.error("Logo size must not exceed 2 MB.");
            return;
        }

        setLogo(file);

        const reader = new FileReader();

        reader.onload = () => {
            setLogoPreview(reader.result);
        };

        reader.readAsDataURL(file);
    };
    if (!isOpen) return null;

    const handleSubmit = async () => {
        if (!isFormValid || loading) return;

        setLoading(true);
        setError("");

        try {
            const payload = new FormData();

            payload.append("name", formData.name.trim());
            payload.append("email", formData.email.trim());
            payload.append("phone", formData.phone.trim());
            payload.append("address", formData.address.trim());

            if (logo) {
                payload.append("logo", logo);
            }

            await createCompany(payload);

            setFormData({
                name: "",
                email: "",
                phone: "",
                address: "",
            });
            setLogo(null);
            setLogoPreview(null);

            toast.success("Company created successfully! ");

            onSuccess?.();

            onClose();

        } catch (error) {
            const data = error.response?.data;
            setError(
                data?.detail ||
                (data && typeof data === "object"
                    ? Object.values(data).flat().join(" ")
                    : "Failed to create company. Please try again."
                )
            );
            toast.error("Failed to create company");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

            {/* Background Overlay */}
            <div
                className="absolute inset-0 bg-black/40"
                onClick={onClose}
            />

            {/* Centered Modal */}
            <div className="relative z-10 flex w-full max-w-xl max-h-[90vh] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#272433]">

                {/* Modal Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-6 dark:border-white/10">

                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-violet-500/10 p-3 text-violet-500">
                            <Building2 size={24} />
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                                Add Company
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Register a new company.
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        aria-label="Close modal"
                        className="cursor-pointer rounded-lg p-2 text-gray-500 hover:bg-gray-500/10"
                    >
                        <X size={22} />
                    </button>
                </div>

                {/* Form Content */}
                <div className="flex-1 space-y-5 overflow-y-auto p-6">
                    {error && (
                        <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-500">
                            {error}
                        </div>
                    )}

                    {/* Company Logo */}
                    <div>
                        <label className={labelClass}>
                            Company Logo
                        </label>

                        <div className="flex items-center gap-4">

                            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-violet-500/40 bg-violet-500/10">

                                {logoPreview ? (
                                    <img
                                        src={logoPreview}
                                        alt="Company logo"
                                        className="h-full w-full object-contain"
                                    />
                                ) : (
                                    <ImagePlus size={32} className="text-violet-500" />
                                )}

                            </div>

                            <div>
                                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-violet-500/10 dark:border-white/10 dark:text-white">

                                    <Upload size={16} />
                                    Upload Logo

                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleLogoChange}
                                        className="hidden"
                                    />
                                </label>

                                <p className="mt-2 text-xs text-gray-500">
                                    JPG, PNG or WEBP. Max 2 MB.
                                </p>

                                <p className="mt-1 text-xs text-gray-500">
                                    Optional · Recommended 512 × 512 px
                                </p>
                            </div>
                        </div>
                    </div>
                    {/* Company Name */}
                    <div>
                        <label className={labelClass} htmlFor="companyName">
                            Company Name <span className="text-red-500">*</span>
                        </label>

                        <input
                            id="companyName"
                            name="name"
                            type="text"
                            value={formData.name}
                            onChange={handleChange}
                            placeholder="Enter company name"
                            className={inputClass}
                        />
                    </div>

                    {/* Email and Phone */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className={labelClass} htmlFor="companyEmail">
                                Email Address <span className="text-red-500">*</span>
                            </label>

                            <input
                                id="companyEmail"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="company@example.com"
                                className={inputClass}
                            />
                            {formData.email.length > 0 && !isValidEmail && (
                                <p className="mt-1 text-xs text-red-500">
                                    Please enter a valid email address.
                                </p>
                            )}
                        </div>

                        <div>
                            <label className={labelClass} htmlFor="companyPhone">
                                Phone Number
                            </label>

                            <input
                                id="companyPhone"
                                name="phone"
                                type="tel"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="Enter phone number"
                                className={inputClass}
                            />
                        </div>
                    </div>

                    {/* Company Address */}
                    <div>
                        <label className={labelClass} htmlFor="companyAddress">
                            Company Address
                        </label>

                        <textarea
                            id="companyAddress"
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            rows={3}
                            placeholder="Enter complete company address"
                            className={`${inputClass} resize-none`}
                        />
                    </div>


                </div>

                {/* Modal Footer */}
                <div className="flex justify-end gap-3 border-t border-gray-200 p-6 dark:border-white/10">

                    <button
                        onClick={onClose}
                        className="cursor-pointer rounded-xl border border-gray-200 px-5 py-2.5 text-sm dark:border-white/10 dark:text-white"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={handleSubmit}
                        disabled={!isFormValid || loading}
                        className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-medium text-white disabled:opacity-50"
                    >
                        {loading ? "Saving..." : "Save Company"}
                    </button>

                </div>
            </div>
        </div>
    );
}

export default AddCompanyDrawer;