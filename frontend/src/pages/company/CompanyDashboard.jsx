import DashboardWelcome from "./components/DashboardWelcome";
import DashboardStatCard from "./components/DashboardStatCard";
import WorkforceAnalytics from "./components/WorkforceAnalytics";

import {
    Users,
    UserCheck,
    CalendarDays,
    Network
} from "lucide-react";
import AttendanceOverview from "./components/AttendanceOverview";
import RecentActivity from "./components/RecentActivity";
import AIInsights from "./components/AIInsights";

function CompanyDashboard() {
    return (
        <div className="space-y-6">

            <DashboardWelcome />

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                <DashboardStatCard
                    title="Total Employees"
                    icon={Users}
                    description="Total workforce"
                />

                <DashboardStatCard
                    title="Present Today"
                    icon={UserCheck}
                    iconClass="bg-green-100 text-green-600 dark:bg-green-500/15 dark:text-green-400"
                    description="Today's attendance"
                />

                <DashboardStatCard
                    title="On Leave"
                    icon={CalendarDays}
                    iconClass="bg-amber-100 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400"
                    description="Employees on leave"
                />

                <DashboardStatCard
                    title="Departments"
                    icon={Network}
                    iconClass="bg-blue-100 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400"
                    description="Company departments"
                />

            </div>

            <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">

                <div className="xl:col-span-2">
                    <WorkforceAnalytics />
                </div>

                <div className="xl:col-span-1">
                    <AttendanceOverview />
                </div>

            </div>

            {/* Activity and AI Insights Section */}
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                <RecentActivity />
                <AIInsights />
            </div>
            
        </div>
    );
}

export default CompanyDashboard;