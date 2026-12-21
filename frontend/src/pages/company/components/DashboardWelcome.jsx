import { CalendarDays } from "lucide-react";
import { useAuth } from "../../../hooks/useAuth";
import { useCompany } from "../../../hooks/useCompany";
import welcomeBg from "../../../assets/images/dashboard/welcome-bg.png";

function DashboardWelcome() {
    const { user } = useAuth();
    const { activeMembership } = useCompany();

    const currentDate = new Date().toLocaleDateString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

    return (
        <div
            className="relative flex min-h-[170px] items-center overflow-hidden rounded-2xl bg-cover bg-center p-6 text-white sm:p-8"
            style={{
                backgroundImage: `url(${welcomeBg})`
            }}
        >

            {/* Background Overlay */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-black/10" />

            {/* Content */}
            <div className="relative flex w-full flex-wrap items-center justify-between gap-4">

                <div>
                    <p className="mb-2 text-sm text-violet-200">
                        {activeMembership?.company_name}
                    </p>

                    <h1 className="text-2xl font-bold sm:text-3xl">
                        Welcome back, {user?.first_name || user?.username}!
                    </h1>

                    <p className="mt-2 text-sm text-white/80">
                        Here's what's happening across your organization.
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 text-sm backdrop-blur-md">
                    <CalendarDays size={18} />
                    {currentDate}
                </div>

            </div>
        </div>
    );
}

export default DashboardWelcome;