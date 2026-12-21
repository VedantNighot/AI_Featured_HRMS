import { Clock } from "lucide-react";

function AttendanceOverview() {

    const attendanceItems = [
        { label: "Present", color: "bg-green-500" },
        { label: "Absent", color: "bg-red-500" },
        { label: "On Leave", color: "bg-amber-500" },
        { label: "Late Arrival", color: "bg-blue-500" }
    ];

    return (
        <div className="rounded-2xl border border-gray-200/70 bg-white p-6 shadow-sm dark:border-white/5 dark:bg-[#272433]">

            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Attendance Overview
            </h2>

            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                Today's workforce attendance.
            </p>

            {/* Empty Donut Chart */}
            <div className="flex justify-center py-6">

                <div className="flex h-40 w-40 flex-col items-center justify-center rounded-full border-[14px] border-gray-100 dark:border-white/10">

                    <Clock size={24} className="text-gray-400" />

                    <span className="mt-2 text-2xl font-bold text-gray-900 dark:text-white">
                        —
                    </span>

                    <span className="text-xs text-gray-400">
                        No data
                    </span>

                </div>

            </div>

            {/* Attendance Legend */}
            <div className="grid grid-cols-2 gap-4">

                {attendanceItems.map((item) => (
                    <div
                        key={item.label}
                        className="flex items-center justify-between gap-2"
                    >
                        <div className="flex items-center gap-2">

                            <span className={`h-2.5 w-2.5 rounded-full ${item.color}`} />

                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                {item.label}
                            </span>

                        </div>

                        <span className="text-sm font-semibold text-gray-900 dark:text-white">
                            —
                        </span>

                    </div>
                ))}

            </div>

        </div>
    );
}

export default AttendanceOverview;