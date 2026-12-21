import { Activity } from "lucide-react";

function RecentActivity() {
    return (
        <div className="h-full rounded-2xl border border-gray-200/70 bg-white p-6 shadow-sm dark:border-white/5 dark:bg-[#272433]">

            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Recent Activity
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Latest updates across your organization.
            </p>

            <div className="flex min-h-[220px] flex-col items-center justify-center gap-3">

                <div className="rounded-2xl bg-violet-100 p-4 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                    <Activity size={30} />
                </div>

                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    No recent activity
                </h3>

                <p className="max-w-xs text-center text-xs text-gray-500 dark:text-gray-400">
                    Employee updates, leave requests and other
                    organizational activities will appear here.
                </p>

            </div>

        </div>
    );
}

export default RecentActivity;