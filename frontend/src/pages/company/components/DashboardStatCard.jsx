function DashboardStatCard({
    title,
    value = "—",
    icon: Icon,
    iconClass = "bg-violet-100 text-violet-600 dark:bg-violet-500/15 dark:text-violet-400",
    description = "Awaiting data"
}) {
    return (
        <div className="rounded-2xl border border-gray-200/70 bg-white p-5 shadow-sm transition hover:shadow-md dark:border-white/5 dark:bg-[#272433]">

            <div className="flex items-center justify-between gap-3">

                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    {title}
                </p>

                <div className={`rounded-xl p-3 ${iconClass}`}>
                    {Icon && <Icon size={22} />}
                </div>

            </div>

            <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white">
                {value}
            </h2>

            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                {description}
            </p>

        </div>
    );
}

export default DashboardStatCard;