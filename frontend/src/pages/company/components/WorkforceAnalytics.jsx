import { ChartNoAxesCombined } from "lucide-react";

function WorkforceAnalytics() {
    return (
        <div className="rounded-2xl border border-gray-200/70 bg-white p-6 shadow-sm dark:border-white/5 dark:bg-[#272433]">

            <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Workforce Analytics
                </h2>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Monitor workforce growth and employee trends.
                </p>
            </div>

            <div className="flex min-h-[280px] flex-col items-center justify-center gap-3">

                <div className="rounded-2xl bg-violet-100 p-4 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                    <ChartNoAxesCombined size={32} />
                </div>

                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    No workforce data available
                </h3>

                <p className="max-w-xs text-center text-xs text-gray-500 dark:text-gray-400">
                    Workforce trends will appear here once employee records are available.
                </p>

            </div>

        </div>
    );
}

export default WorkforceAnalytics;