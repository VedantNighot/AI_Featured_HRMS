import { useState, useEffect } from "react";
import { X, Pencil, Upload, ImagePlus } from "lucide-react";
import { updateCompany } from "../../services/companyService";
import toast from "react-hot-toast";

function EditCompanyModal({ isOpen, onClose, company, onSuccess }) {

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        address: "",
    });

    const [logo, setLogo] = useState(null);
    const [logoPreview, setLogoPreview] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        if (company && isOpen) {
            setFormData({
                name: company.name || "",
                email: company.email || "",
                phone: company.phone || "",
                address: company.address || "",
            });

            setLogoPreview(
                company.logo
                    ? new URL(
                        company.logo,
                        import.meta.env.VITE_API_BASE_URL
                    ).href
                    : null
            );

            setLogo(null);
            setError("");
        }
    }, [company, isOpen]);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleLogoChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            toast.error("Only JPG, PNG and WEBP are allowed.");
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

    const isValidEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        formData.email.trim()
    );

    const isFormValid =
        formData.name.trim() !== "" && isValidEmail;

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!isFormValid || loading || !company) return;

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

            await updateCompany(company.id, payload);

            toast.success("Company updated successfully!");

            onSuccess?.();
            onClose();

        } catch (err) {
            const data = err.response?.data;

            setError(
                data?.detail ||
                (data && typeof data === "object"
                    ? Object.values(data).flat().join(" ")
                    : "Failed to update company.")
            );

            toast.error("Failed to update company.");

        } finally {
            setLoading(false);
        }
    };

    const inputClass =
        "w-full rounded-xl border border-gray-200 bg-transparent px-4 py-3 text-sm text-gray-900 outline-none focus:border-violet-500 dark:border-white/10 dark:text-white";

    const labelClass =
        "mb-2 block text-sm font-medium text-gray-700 dark:text-gray-300";

    if (!isOpen || !company) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

            {/* Overlay */}
            <div
                className="absolute inset-0 bg-black/40"
                onClick={() => !loading && onClose()}
            />

            {/* Modal */}
            <form
                onSubmit={handleSubmit}
                className="relative z-10 flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-white/10 dark:bg-[#272433]"
            >

                {/* Header */}
                <div className="flex items-center justify-between border-b border-gray-200 p-6 dark:border-white/10">

                    <div className="flex items-center gap-3">

                        <div className="rounded-xl bg-violet-500/10 p-3 text-violet-500">
                            <Pencil size={22} />
                        </div>

                        <div>
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                                Edit Company
                            </h2>

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                Update company information
                            </p>
                        </div>

                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        aria-label="Close modal"
                        className="cursor-pointer rounded-lg p-2 text-gray-500 hover:bg-gray-500/10"
                    >
                        <X size={22} />
                    </button>

                </div>

                {/* Body */}
                <div className="flex-1 space-y-5 overflow-y-auto p-6">

                    {error && (
                        <div className="rounded-xl bg-red-500/10 p-3 text-sm text-red-500">
                            {error}
                        </div>
                    )}

                    {/* Company Logo */}
                    <div>

                        <label className={labelClass}>
                            Company Logo
                        </label>

                        <div className="flex items-center gap-4">

                            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-violet-500/40 bg-violet-500/5">

                                {logoPreview ? (
                                    <img
                                        src={logoPreview}
                                        alt="Company logo"
                                        className="h-full w-full object-contain p-2"
                                    />
                                ) : (
                                    <ImagePlus
                                        size={30}
                                        className="text-violet-500"
                                    />
                                )}

                            </div>

                            <div>

                                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-medium text-gray-700 hover:border-violet-500 dark:border-white/10 dark:text-white">

                                    <Upload size={16} />

                                    Change Logo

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

                            </div>

                        </div>
                    </div>

                    {/* Company Name */}
                    <div>

                        <label className={labelClass}>
                            Company Name *
                        </label>

                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            className={inputClass}
                            required
                        />

                    </div>

                    {/* Email and Phone */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                        <div>

                            <label className={labelClass}>
                                Email Address *
                            </label>

                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className={inputClass}
                                required
                            />

                        </div>

                        <div>

                            <label className={labelClass}>
                                Phone Number
                            </label>

                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className={inputClass}
                            />

                        </div>

                    </div>

                    {/* Address */}
                    <div>

                        <label className={labelClass}>
                            Company Address
                        </label>

                        <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            rows={3}
                            className={`${inputClass} resize-none`}
                        />

                    </div>

                </div>

                {/* Footer */}
                <div className="flex justify-end gap-3 border-t border-gray-200 p-6 dark:border-white/10">

                    <button
                        type="button"
                        onClick={onClose}
                        disabled={loading}
                        className="cursor-pointer rounded-xl border border-gray-200 px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-white/10 dark:text-white dark:hover:bg-white/5"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={!isFormValid || loading}
                        className="cursor-pointer rounded-xl bg-violet-600 px-5 py-3 text-sm font-medium text-white hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? "Saving..." : "Save Changes"}
                    </button>

                </div>

            </form>

        </div>
    );
}

export default EditCompanyModal;