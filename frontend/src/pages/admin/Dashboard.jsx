import {
    Building2,
    Activity,
    Users,
    Wallet,
    Sparkles,
    ArrowUpRight,
    CalendarDays,
} from "lucide-react";
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip,
    Legend,
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
} from "recharts";
import { useAuth } from "../../hooks/useAuth";
import StatCard from "../../components/admin/StatCard";
import { useState, useEffect } from "react";
import { getCompanies, getDashboardStats } from "../../services/companyService";

function Dashboard() {
    const { user } = useAuth();
    const [companies, setCompanies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [stats, setStats] = useState({
        total_companies: 0,
        active_companies: 0,
        inactive_companies: 0,
        total_users: 0,
        active_users: 0,
        inactive_users: 0,
    });

    useEffect(() => {
        const fetchCompanies = async () => {
            try {
                const data = await getCompanies();
                setCompanies(Array.isArray(data) ? data : data.results);
            } catch (error) {
                setError("Unable to load companies.");
            } finally {
                setLoading(false);
            }
        };

        fetchCompanies();
    }, []);

    useEffect(() => {
        const fetchDashboardStats = async () => {
            try {
                const data = await getDashboardStats();
                setStats(data);
            } catch (error) {
                console.error("failed to fetch dashboard statistics", error);
            }
        };

        fetchDashboardStats();
    }, []);

    const totalCompanies = companies.length;

    const activeCompanies = companies.filter(
        (company) => company.is_active
    ).length;

    const inactiveCompanies = totalCompanies - activeCompanies;
    const statusData = [
        {
            name: "Active",
            value: stats.active_companies,
            color: "#8B5CF6",
        },
        {
            name: "Inactive",
            value: stats.inactive_companies,
            color: "#E5E7EB",
        },
    ];
    const growthData = Array.from({ length: 6 }, (_, index) => {
        const date = new Date();

        date.setDate(1);
        date.setMonth(date.getMonth() - (5 - index));

        const count = companies.filter((company) => {
            const created = new Date(company.created_at);

            return (
                created.getMonth() === date.getMonth() &&
                created.getFullYear() === date.getFullYear()
            );
        }).length;

        return {
            month: date.toLocaleDateString("en-IN", {
                month: "short",
            }),
            companies: count,
        };
    });
    const recentCompanies = [...companies]
        .sort(
            (a, b) =>
                new Date(b.created_at) - new Date(a.created_at)
        )
        .slice(0, 5);

    return (

        <div className="space-y-6">

            {/* Welcome Section */}
            <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">
                        Welcome back, {user?.username} 👋
                    </h1>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        Here's what's happening across your platform.
                    </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm dark:border-white/10 dark:bg-[#292534]">
                    <CalendarDays size={17} />

                    {new Date().toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                    })}
                </div>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                <StatCard
                    title="Total Companies"
                    value={stats.total_companies}
                    icon={Building2}
                    description="Registered companies"
                />

                <StatCard
                    title="Active Companies"
                    value={stats.active_companies}
                    icon={Activity}
                    description="Currently active companies"
                />

                <StatCard
                    title="Total Users"
                    value={stats.total_users}
                    icon={Users}
                    description="Registered platform users"
                />

                <StatCard
                    title="Monthly Revenue"
                    value="—"
                    icon={Wallet}
                    description="Subscription revenue"
                />

            </div>

            {/* Bento Grid */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">

                {/* Company Growth */}
                <div className="min-h-80 rounded-2xl border border-gray-200 bg-white p-6 xl:col-span-2 dark:border-white/10 dark:bg-[#292534]">
                    <h2 className="font-semibold">
                        Company Growth
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Company registration trends
                    </p>
                    <div className="mt-6 h-56 w-full">
                        {loading ? (
                            <p>Loading...</p>
                        ) : error ? (
                            <p className="text-red-500">{error}</p>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={growthData}>
                                    <defs>
                                        <linearGradient
                                            id="growthGradient"
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="5%"
                                                stopColor="#8B5CF6"
                                                stopOpacity={0.4}
                                            />
                                            <stop
                                                offset="95%"
                                                stopColor="#8B5CF6"
                                                stopOpacity={0}
                                            />
                                        </linearGradient>
                                    </defs>

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        vertical={false}
                                        stroke="#9CA3AF"
                                        strokeOpacity={0.2}
                                        tick={{ fill: "#9CA3AF", fontSize: 12 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />

                                    <XAxis
                                        dataKey="month"
                                        tick={{ fill: "#9CA3AF", fontSize: 12 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />

                                    <YAxis
                                        tick={{ fill: "#9CA3AF", fontSize: 12 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />

                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: "#272433",
                                            border: "1px solid #484254",
                                            borderRadius: "12px",
                                            color: "#FFFFFF",
                                            padding: "12px",
                                        }}
                                        labelStyle={{
                                            color: "#FFFFFF",
                                            fontWeight: 600,
                                        }}
                                        itemStyle={{
                                            color: "#C4B5FD",
                                        }}
                                        cursor={{
                                            stroke: "#8B5CF6",
                                            strokeDasharray: "4 4",
                                        }}
                                    />

                                    <Area
                                        type="monotone"
                                        dataKey="companies"
                                        name="New Companies"
                                        stroke="#8B5CF6"
                                        strokeWidth={3}
                                        fill="url(#growthGradient)"
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                {/* Company Status */}
                <div className="min-h-80 rounded-2xl border border-gray-200 bg-white p-6 dark:border-white/10 dark:bg-[#292534]">
                    <h2 className="font-semibold">
                        Company Status
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                        Active and inactive companies
                    </p>
                    <div className="relative mt-4 h-56">
                        {loading ? (
                            <p className="text-center text-gray-500">Loading...</p>
                        ) : error ? (
                            <p className="text-center text-red-500">{error}</p>
                        ) : totalCompanies === 0 ? (
                            <p className="text-center text-gray-500">
                                No companies available
                            </p>
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <PieChart>
                                    <Pie
                                        data={statusData}
                                        dataKey="value"
                                        nameKey="name"
                                        cx="50%"
                                        cy="45%"
                                        innerRadius={60}
                                        outerRadius={85}
                                        stroke="none"
                                    >
                                        {statusData.map((entry) => (
                                            <Cell
                                                key={entry.name}
                                                fill={entry.color}
                                            />
                                        ))}
                                    </Pie>
                                    <text
                                        x="50%"
                                        y="43%"
                                        textAnchor="middle"
                                        dominantBaseline="middle"
                                        className="fill-gray-900 dark:fill-white"
                                        fontSize={28}
                                        fontWeight={700}
                                    >
                                        {stats.total_companies}
                                    </text>

                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: "#272433",
                                            border: "1px solid #484254",
                                            borderRadius: "12px",
                                            padding: "10px 14px",
                                            boxShadow: "0 4px 12px rgba(0,0,0,0.2)",
                                        }}
                                        itemStyle={{
                                            color: "#FFFFFF",
                                            fontWeight: 500,
                                        }}
                                        labelStyle={{
                                            color: "#FFFFFF",
                                        }}
                                    />
                                    <Legend iconType="circle"
                                        iconSize={9}
                                        formatter={(value) => (
                                            <span className="text-gray-600 dark:text-gray-300 text-sm">
                                                {value}
                                            </span>
                                        )} />
                                </PieChart>

                            </ResponsiveContainer>
                        )}
                    </div>
                </div>


                {/* Recent Companies */}
                <div className="min-h-72 rounded-2xl border border-gray-200 bg-white p-6 xl:col-span-2 dark:border-white/10 dark:bg-[#292534]">

                    <div className="flex items-center justify-between">
                        <h2 className="font-semibold">
                            Recent Companies
                        </h2>

                        <ArrowUpRight
                            size={19}
                            className="text-violet-500"
                        />
                    </div>

                    <p className="mt-1 text-sm text-gray-500">
                        Recently registered organizations
                    </p>

                    <div className="mt-5 overflow-x-auto">
                        {loading ? (
                            <p className="text-sm text-gray-500">Loading...</p>
                        ) : error ? (
                            <p className="text-sm text-red-500">{error}</p>
                        ) : recentCompanies.length === 0 ? (
                            <p className="text-sm text-gray-500">
                                No companies found.
                            </p>
                        ) : (
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-gray-200 text-xs text-gray-500 dark:border-white/10 dark:text-gray-400">
                                    <tr>
                                        <th className="pb-3 font-medium">Company</th>
                                        <th className="pb-3 font-medium">Joined Date</th>
                                        <th className="pb-3 font-medium">Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {recentCompanies.map((company) => (
                                        <tr
                                            key={company.id}
                                            className="border-b border-gray-100 transition-colors hover:bg-gray-50 dark:border-white/5 dark:hover:bg-white/5"
                                        >
                                            <td className="py-4 pr-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400">
                                                        <Building2 size={19} />
                                                    </div>

                                                    <div>
                                                        <p className="font-medium">
                                                            {company.name}
                                                        </p>

                                                        <p className="text-xs text-gray-500">
                                                            {company.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="py-4 pr-4 text-gray-500 dark:text-gray-400">
                                                {new Date(company.created_at)
                                                    .toLocaleDateString("en-IN")}
                                            </td>

                                            <td className="py-4">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-xs font-medium ${company.is_active
                                                        ? "bg-emerald-100 text-emerald-700"
                                                        : "bg-red-100 text-red-700"
                                                        }`}
                                                >
                                                    {company.is_active
                                                        ? "Active"
                                                        : "Inactive"}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>

                {/* AI Insights */}
                <div className="min-h-72 rounded-2xl bg-linear-to-br from-violet-600 to-indigo-800 p-6 text-white">

                    <div className="flex items-center gap-2">
                        <Sparkles size={22} />

                        <h2 className="font-semibold">
                            PeopleOS AI Insights
                        </h2>
                    </div>

                    <p className="mt-3 text-sm text-violet-200">
                        Intelligent insights to help you manage
                        your platform more effectively.
                    </p>

                    <div className="mt-6 rounded-xl border border-white/20 bg-white/10 p-4">
                        <p className="text-sm">
                            AI insights will appear here once
                            the AI engine is connected.
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default Dashboard;