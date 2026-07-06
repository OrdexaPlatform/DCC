import React, { useState, useEffect } from "react";
import { ScrollText, Search, ChevronLeft, ChevronRight, Calendar, User, Eye } from "lucide-react";
import { getTranslation } from "../translations";
import { ActivityLogEntry } from "../types";

interface ActivityLogProps {
  lang: "ar" | "en";
}

export default function ActivityLog({ lang }: ActivityLogProps) {
  const isRTL = lang === "ar";

  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 30, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchLogs = async (currentPage = 1) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: "30",
        search: search.trim()
      });

      const res = await fetch(`/api/activity-log?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setLogs(data.logs);
        setPagination(data.pagination);
      } else {
        setError(data.message || "Failed to load logs");
      }
    } catch (err) {
      setError("Server connection failure");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs(1);
  }, [search]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      fetchLogs(newPage);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-slate-200 dark:border-slate-800/80 pb-5">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <ScrollText className="w-5 h-5 text-blue-500" />
          <span>{getTranslation(lang, "activity_log")}</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {lang === "ar" ? "سجل تدقيق كامل للأمان والعمليات (مخزن داخل النظام بشكل دائم ولا يمكن حذفه أو التعديل عليه)" : "Read-only full audit trail and system activity actions record"}
        </p>
      </div>

      {/* Search Filter */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-4 shadow-sm flex items-center">
        <div className="relative flex-1 text-xs">
          <span className={`absolute inset-y-0 ${isRTL ? "right-3" : "left-3"} flex items-center pointer-events-none text-slate-400`}>
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isRTL ? "البحث بـاسم الموظف، نوع العملية أو التفاصيل..." : "Search logs by username, action or details..."}
            className={`w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 ${isRTL ? "pr-10 pl-4" : "pl-10 pr-4"} font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 dark:text-white`}
          />
        </div>
      </div>

      {/* Logs View */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-400">
          <svg className="animate-spin h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-xs font-medium">{getTranslation(lang, "loading")}</span>
        </div>
      ) : logs.length > 0 ? (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800/80 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                    <th className="px-6 py-4">{isRTL ? "تاريخ ووقت العملية" : "Timestamp"}</th>
                    <th className="px-6 py-4">{isRTL ? "المستخدم" : "User"}</th>
                    <th className="px-6 py-4 text-center">{isRTL ? "نوع الحدث" : "Action Type"}</th>
                    <th className="px-6 py-4">{isRTL ? "تفاصيل الحدث والأثر" : "Operation Details"}</th>
                    <th className="px-6 py-4 font-mono text-center">{isRTL ? "عنوان الـ IP" : "IP Address"}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 text-slate-700 dark:text-slate-300">
                  {logs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-850/30 transition-colors font-medium">
                      <td className="px-6 py-4 text-slate-500 dark:text-slate-400 font-mono whitespace-nowrap">
                        {new Date(log.timestamp).toLocaleString(isRTL ? "ar-EG" : "en-US")}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-full text-slate-500">
                            <User className="w-3.5 h-3.5" />
                          </div>
                          <span className="font-bold text-slate-900 dark:text-white">
                            {log.username || "System / Guest"}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-flex px-2 py-0.5 rounded-md font-mono text-[10px] font-bold ${
                          log.action_type === "login"
                            ? "bg-green-50 text-green-700 border border-green-100"
                            : log.action_type === "logout"
                            ? "bg-slate-50 text-slate-600 border border-slate-100"
                            : log.action_type === "delete"
                            ? "bg-rose-50 text-rose-700 border border-rose-100"
                            : log.action_type === "create"
                            ? "bg-blue-50 text-blue-700 border border-blue-100"
                            : "bg-amber-50 text-amber-700 border border-amber-100"
                        }`}>
                          {log.action_type}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-300 leading-relaxed">
                        {log.details}
                      </td>
                      <td className="px-6 py-4 text-center font-mono text-slate-400">
                        {log.ip_address}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination Footer */}
          <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-800/80 pt-4 text-xs font-semibold text-slate-500">
            <div>
              {isRTL
                ? `عرض ${logs.length} من إجمالي ${pagination.total} عملية مسجلة`
                : `Showing ${logs.length} of ${pagination.total} records`}
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="p-1.5 border border-slate-200 dark:border-slate-800 rounded-lg disabled:opacity-50 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {isRTL ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
              </button>
              <span className="font-mono">
                {pagination.page} / {pagination.pages}
              </span>
              <button
                onClick={() => handlePageChange(pagination.page + 1)}
                disabled={pagination.page >= pagination.pages}
                className="p-1.5 border border-slate-200 dark:border-slate-800 rounded-lg disabled:opacity-50 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800"
              >
                {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-slate-400 text-xs">
          {isRTL ? "لم يتم العثور على أي عمليات مطابقة للبحث" : "No logs match search parameters"}
        </div>
      )}
    </div>
  );
}
