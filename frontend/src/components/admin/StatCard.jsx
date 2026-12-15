function StatCard({ title, value, icon: Icon, description }) {
    return (
        <div className="group rounded-2xl border border-gray-200 bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-[#292534]">

            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                    {title}
                </p>

                <div className="rounded-xl bg-violet-100 p-3 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">
                    <Icon size={21} />
                </div>
            </div>

            <h2 className="mt-4 text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                {value}
            </h2>

            <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                {description}
            </p>
        </div>
    );
}

export default StatCard;