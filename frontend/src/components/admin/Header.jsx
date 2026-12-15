import {
    Search,
    Bell,
    Moon,
    Sun,
    ChevronDown,
    Sparkles,
} from "lucide-react";
import { useAuth } from "../../hooks/useAuth";

function Header({ darkMode, setDarkMode }) {
    const { user } = useAuth();

    return (
        <header className="flex min-h-18 items-center justify-between gap-4 rounded-2xl border border-gray-200 bg-white px-5 dark:border-white/10 dark:bg-[#292534]">

            {/* Global Search */}
            <div className="relative hidden w-full max-w-sm md:block">
                <Search
                    size={18}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                    type="text"
                    placeholder="Search anything..."
                    aria-label="Global search"
                    className="w-full rounded-xl bg-gray-100 py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-violet-500 dark:bg-white/5 dark:text-white"
                />
            </div>

            {/* Header Actions */}
            <div className="ml-auto flex items-center gap-4">

                {/* AI Assistant */}
                <button
                    className="hidden items-center gap-2 rounded-xl bg-violet-50 px-4 py-2.5 text-sm font-medium text-violet-600 hover:bg-violet-100 cursor-pointer lg:flex"
                >
                    <Sparkles size={17} />
                    Ask AI
                </button>

                {/* Theme Toggle */}
                <button
                    onClick={() => setDarkMode(!darkMode)}
                    aria-label="Toggle theme"
                    className="rounded-xl p-2.5 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10 cursor-pointer"
                >
                    {darkMode ? <Sun size={20} /> : <Moon size={20} />}
                </button>

                {/* Notifications */}
                <button
                    aria-label="Notifications"
                    className="relative rounded-xl p-2.5 text-gray-500 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-white/10 cursor-pointer"
                >
                    <Bell size={20} />
                </button>

                {/* Divider */}
                <div className="h-9 w-px bg-gray-200 dark:bg-white/10" />

                {/* User Profile */}
                <button className="flex items-center gap-3 cursor-pointer">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 font-semibold text-violet-600">
                        {user?.username?.charAt(0).toUpperCase() || "A"}
                    </div>

                    <div className="hidden text-left sm:block">
                        <p className="text-sm font-semibold text-gray-800 dark:text-white">
                            {user?.username || "Admin"}
                        </p>

                        <p className="text-xs text-gray-500">
                            Super Admin
                        </p>
                    </div>

                    <ChevronDown size={16} className="text-gray-400" />
                </button>
            </div>
        </header>
    );
}

export default Header;