import { Sparkles, BrainCircuit } from "lucide-react";

function AIInsights() {
    return (
        <div className="h-full rounded-2xl border border-gray-200/70 bg-white p-6 shadow-sm dark:border-white/5 dark:bg-[#272433]">

            <div className="flex items-center gap-2">

                <Sparkles size={20} className="text-violet-500" />

                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    AI Insights
                </h2>

            </div>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Intelligent insights for better workforce decisions.
            </p>

            <div className="flex min-h-[220px] flex-col items-center justify-center gap-3">

                <div className="rounded-2xl bg-violet-100 p-4 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                    <BrainCircuit size={36} />
                </div>

                <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    Awaiting workforce data
                </h3>

                <p className="max-w-xs text-center text-xs text-gray-500 dark:text-gray-400">
                    AI-powered recommendations and workforce
                    insights will appear here once available.
                </p>

                <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-medium text-violet-600 dark:bg-violet-500/15 dark:text-violet-400">
                    Coming Soon
                </span>

            </div>

        </div>
    );
}

export default AIInsights;