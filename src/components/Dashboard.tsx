import React from "react";
import { FileText, Receipt, Layers, Clock, Send, ShieldAlert, Users, Calendar, ArrowUpRight } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid
} from "recharts";
import { motion } from "motion/react";
import { getTranslation, getStatusColor, getStatusLabel } from "../translations";
import { ActivityLogEntry } from "../types";

interface DashboardProps {
  stats: {
    totalDocuments: number;
    totalInvoices: number;
    newDocs: number;
    underReviewDocs: number;
    sentToFinanceDocs: number;
    closedDocs: number;
    totalUsers: number;
  };
  recentLogs: ActivityLogEntry[];
  charts: {
    statusData: Array<{ name: string; value: number }>;
    departmentData: Array<{ name: string; documents: number }>;
    monthlyTrend: Array<{ month: string; count: number }>;
  };
  lang: "ar" | "en";
}

const COLORS = [
  "#3b82f6", // Blue
  "#f59e0b", // Amber
  "#10b981", // Emerald
  "#eab308", // Yellow
  "#8b5cf6", // Purple
  "#22c55e", // Green
  "#f43f5e", // Rose
  "#6366f1", // Indigo
  "#14b8a6", // Teal
  "#64748b"  // Slate
];

export default function Dashboard({ stats, recentLogs, charts, lang }: DashboardProps) {
  const isRTL = lang === "ar";

  const statCards = [
    {
      title: getTranslation(lang, "total_docs"),
      value: stats.totalDocuments,
      icon: FileText,
      color: "from-blue-500 to-sky-600 shadow-blue-500/10",
      textColor: "text-blue-600 dark:text-blue-400"
    },
    {
      title: getTranslation(lang, "total_invoices"),
      value: stats.totalInvoices,
      icon: Receipt,
      color: "from-purple-500 to-indigo-600 shadow-purple-500/10",
      textColor: "text-purple-600 dark:text-purple-400"
    },
    {
      title: getTranslation(lang, "new_docs"),
      value: stats.newDocs,
      icon: Layers,
      color: "from-amber-500 to-yellow-600 shadow-amber-500/10",
      textColor: "text-amber-600 dark:text-amber-400"
    },
    {
      title: getTranslation(lang, "under_review"),
      value: stats.underReviewDocs,
      icon: Clock,
      color: "from-yellow-500 to-orange-600 shadow-yellow-500/10",
      textColor: "text-yellow-600 dark:text-yellow-400"
    },
    {
      title: getTranslation(lang, "sent_finance"),
      value: stats.sentToFinanceDocs,
      icon: Send,
      color: "from-indigo-500 to-blue-600 shadow-indigo-500/10",
      textColor: "text-indigo-600 dark:text-indigo-400"
    },
    {
      title: getTranslation(lang, "closed_docs"),
      value: stats.closedDocs,
      icon: ShieldAlert,
      color: "from-emerald-500 to-teal-600 shadow-emerald-500/10",
      textColor: "text-emerald-600 dark:text-emerald-400"
    },
    {
      title: getTranslation(lang, "users_count"),
      value: stats.totalUsers,
      icon: Users,
      color: "from-slate-700 to-slate-900 shadow-slate-700/10",
      textColor: "text-slate-700 dark:text-slate-300"
    }
  ];

  // Map charts status names to local language names
  const localStatusData = charts.statusData
    .map((item) => ({
      name: getStatusLabel(lang, item.name),
      value: item.value,
    }))
    .filter((item) => item.value > 0);

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 12 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {statCards.map((card, i) => (
          <motion.div
            key={i}
            variants={itemVariants}
            className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm dark:shadow-slate-950/20 hover:shadow-md transition-shadow flex items-center justify-between"
          >
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
                {card.title}
              </p>
              <h3 className="text-3xl font-extrabold tracking-tight text-slate-950 dark:text-white font-mono">
                {card.value}
              </h3>
            </div>
            <div className={`w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 flex items-center justify-center ${card.textColor}`}>
              <card.icon className="w-6 h-6 stroke-[1.75]" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Graphs Block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Status Distribution Donut */}
        <motion.div
          variants={itemVariants}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm lg:col-span-1 flex flex-col justify-between"
        >
          <div>
            <h3 className="text-sm font-bold text-slate-950 dark:text-white mb-1">
              {getTranslation(lang, "status_dist")}
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">
              {lang === "ar" ? "حالة تدفق المستندات النشطة حالياً" : "Active states of documents in pipeline"}
            </p>
          </div>

          <div className="h-56 relative flex items-center justify-center">
            {localStatusData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={localStatusData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={85}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {localStatusData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      color: "#fff",
                      borderRadius: "12px",
                      border: "none",
                      fontSize: "12px"
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center text-xs text-slate-400">
                {lang === "ar" ? "لا توجد بيانات مستندات حالياً" : "No document data to plot yet"}
              </div>
            )}
          </div>

          {/* Color Legend */}
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
            {localStatusData.map((item, idx) => (
              <div key={idx} className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                <span className="truncate">{item.name} ({item.value})</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Departments Inflow BarChart */}
        <motion.div
          variants={itemVariants}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm lg:col-span-2 flex flex-col justify-between"
        >
          <div>
            <h3 className="text-sm font-bold text-slate-950 dark:text-white mb-1">
              {getTranslation(lang, "docs_by_dept")}
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">
              {lang === "ar" ? "عدد المستندات والفواتير الموزعة حسب الإدارة المختصة" : "Total documents distributed by respective department"}
            </p>
          </div>

          <div className="h-64 mt-2">
            {charts.departmentData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={charts.departmentData}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      color: "#fff",
                      borderRadius: "12px",
                      border: "none",
                      fontSize: "12px"
                    }}
                    cursor={{ fill: "rgba(148, 163, 184, 0.05)", radius: 8 }}
                  />
                  <Bar dataKey="documents" fill="#0284c7" radius={[6, 6, 0, 0]} barSize={36} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                {lang === "ar" ? "أدخل مستندات وحدد الإدارات لعرض الإحصائيات" : "Insert documents with departments to plot charts"}
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Monthly Trend & Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend line chart */}
        <motion.div
          variants={itemVariants}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm lg:col-span-1 flex flex-col justify-between"
        >
          <div>
            <h3 className="text-sm font-bold text-slate-950 dark:text-white mb-1">
              {getTranslation(lang, "monthly_trend")}
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-6">
              {lang === "ar" ? "اتجاه الاستلام الشهري للمستندات" : "Monthly receipt and flow trend of items"}
            </p>
          </div>

          <div className="h-48 mt-2">
            {charts.monthlyTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={charts.monthlyTrend}>
                  <XAxis dataKey="month" stroke="#94a3b8" fontSize={10} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0f172a",
                      color: "#fff",
                      borderRadius: "12px",
                      border: "none",
                      fontSize: "12px"
                    }}
                  />
                  <Line type="monotone" dataKey="count" stroke="#f59e0b" strokeWidth={3} activeDot={{ r: 6 }} dot={{ strokeWidth: 2 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                {lang === "ar" ? "سيظهر مؤشر التدفق الشهري بمجرد تسجيل مستندات جديدة" : "Flow index will show once items are registered with dates"}
              </div>
            )}
          </div>
        </motion.div>

        {/* Recent Audit Activity Log */}
        <motion.div
          variants={itemVariants}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-6 rounded-2xl shadow-sm lg:col-span-2 flex flex-col"
        >
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-sm font-bold text-slate-950 dark:text-white mb-1">
                {getTranslation(lang, "recent_activities")}
              </h3>
              <p className="text-xs text-slate-400 dark:text-slate-500">
                {lang === "ar" ? "سجل فوري بجميع التحركات والتعديلات الأمنية على النظام" : "Real-time records of actions and security updates on system"}
              </p>
            </div>
            <span className="text-[10px] bg-slate-50 dark:bg-slate-950 text-slate-500 border border-slate-100 dark:border-slate-800/60 px-2 py-1 rounded-md font-mono flex items-center gap-1 shrink-0">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> Live Logs
            </span>
          </div>

          <div className="space-y-4 max-h-56 overflow-y-auto pr-1">
            {recentLogs.length > 0 ? (
              recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 border-b border-slate-100 dark:border-slate-800/50 pb-3 last:border-0 last:pb-0 text-xs"
                >
                  <div className="p-1.5 bg-slate-50 dark:bg-slate-950 rounded-lg text-slate-500 border border-slate-100 dark:border-slate-800 shrink-0">
                    <Calendar className="w-3.5 h-3.5" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-center gap-2">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">
                        {log.username || "System"}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {new Date(log.timestamp).toLocaleTimeString(isRTL ? "ar-EG" : "en-US", {
                          hour: "2-digit",
                          minute: "2-digit",
                          second: "2-digit"
                        })}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-400 font-medium">
                      {log.details}
                    </p>
                    <div className="flex gap-4 text-[10px] text-slate-400 font-mono">
                      <span>Action: {log.action_type}</span>
                      <span>IP: {log.ip_address}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center text-xs py-8 text-slate-400">
                {lang === "ar" ? "لا توجد عمليات مسجلة حالياً" : "No logs available"}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
