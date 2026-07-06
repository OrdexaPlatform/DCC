import React, { useState, useEffect } from "react";
import {
  LayoutDashboard,
  FileText,
  ScrollText,
  Users,
  Sliders,
  LogOut,
  Sun,
  Moon,
  Menu,
  X,
  ShieldCheck,
  UserCheck,
  Globe
} from "lucide-react";

import Login from "./components/Login";
import Dashboard from "./components/Dashboard";
import DocumentList from "./components/DocumentList";
import DocumentDetail from "./components/DocumentDetail";
import UserManagement from "./components/UserManagement";
import BackupSettings from "./components/BackupSettings";
import ActivityLog from "./components/ActivityLog";

import { getTranslation } from "./translations";
import { User, SystemSettings } from "./types";

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [theme, setTheme] = useState<"light" | "dark">("light");

  const [settings, setSettings] = useState<SystemSettings>({
    system_name: "نظام إدارة المستندات والفواتير | DocuFlow",
    company_name: "الشركة الوطنية للبترول والمقاولات",
    logo_url: "",
    primary_color: "#0284c7",
    accent_color: "#f59e0b",
    allow_public_register: "0"
  });

  // Current view tab state
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [selectedDocId, setSelectedDocId] = useState<number | null>(null);

  // Mobile sidebar open/close
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Stats State (passed to Dashboard)
  const [stats, setStats] = useState({
    totalDocuments: 0,
    totalInvoices: 0,
    newDocs: 0,
    underReviewDocs: 0,
    sentToFinanceDocs: 0,
    closedDocs: 0,
    totalUsers: 0
  });
  const [recentLogs, setRecentLogs] = useState([]);
  const [charts, setCharts] = useState({
    statusData: [],
    departmentData: [],
    monthlyTrend: []
  });

  // Load stats
  const fetchStats = async () => {
    try {
      const res = await fetch("/api/stats");
      const data = await res.json();
      if (data.success) {
        setStats(data.stats);
        setRecentLogs(data.recentLogs);
        setCharts(data.charts);
      }
    } catch (err) {
      console.error("Error loading stats:", err);
    }
  };

  // Load configuration and auth status on boot
  useEffect(() => {
    const initApp = async () => {
      // 1. Load System configuration settings
      try {
        const res = await fetch("/api/settings");
        const data = await res.json();
        if (data.success && data.settings) {
          setSettings(data.settings);
        }
      } catch (err) {
        console.error("Failed to fetch settings:", err);
      }

      // 2. Load Auth state
      try {
        const res = await fetch("/api/auth/me");
        const data = await res.json();
        if (data.success) {
          setCurrentUser(data.user);

          // Check if there is a QR Code direct document tracking request
          const searchParams = new URLSearchParams(window.location.search);
          const docIdParam = searchParams.get("docId");
          if (docIdParam) {
            const parsedId = parseInt(docIdParam, 10);
            if (!isNaN(parsedId)) {
              setSelectedDocId(parsedId);
              setActiveTab("documents");
            }
          }
        }
      } catch (err) {
        console.log("No valid active session");
      } finally {
        setAuthLoading(false);
      }
    };

    initApp();

    // Load language preference
    const savedLang = localStorage.getItem("lang") || "ar";
    setLang(savedLang as any);

    // Load theme preference
    const savedTheme = localStorage.getItem("theme") || "light";
    setTheme(savedTheme as any);
    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, []);

  // Fetch stats periodically or whenever tab changes
  useEffect(() => {
    if (currentUser) {
      fetchStats();
    }
  }, [currentUser, activeTab, selectedDocId]);

  // Handle dark mode toggle
  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  // Handle language change
  const handleLanguageChange = (newLang: "ar" | "en") => {
    setLang(newLang);
    localStorage.setItem("lang", newLang);
  };

  // Handle login completion
  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    // Check if there is a pending direct tracking parameter
    const searchParams = new URLSearchParams(window.location.search);
    const docIdParam = searchParams.get("docId");
    if (docIdParam) {
      const parsedId = parseInt(docIdParam, 10);
      if (!isNaN(parsedId)) {
        setSelectedDocId(parsedId);
        setActiveTab("documents");
        return;
      }
    }
    setActiveTab("dashboard");
  };

  // Logout trigger
  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setCurrentUser(null);
      setSelectedDocId(null);
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-400 gap-3">
        <svg className="animate-spin h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
        <span className="text-xs font-semibold">{getTranslation(lang, "loading")}</span>
      </div>
    );
  }

  // Not logged in
  if (!currentUser) {
    return (
      <Login
        onLoginSuccess={handleLoginSuccess}
        settings={settings}
        lang={lang}
        setLang={handleLanguageChange}
      />
    );
  }

  const isRTL = lang === "ar";

  // Sidebar navigation options
  const navItems = [
    { id: "dashboard", label: getTranslation(lang, "dashboard"), icon: LayoutDashboard, requiredPermission: null },
    { id: "documents", label: getTranslation(lang, "documents"), icon: FileText, requiredPermission: null },
    { id: "logs", label: getTranslation(lang, "activity_log"), icon: ScrollText, requiredPermission: null },
    { id: "users", label: getTranslation(lang, "users_admin"), icon: Users, requiredPermission: "users" },
    { id: "settings", label: getTranslation(lang, "settings"), icon: Sliders, requiredPermission: "settings" }
  ];

  const filteredNavItems = navItems.filter(item => {
    if (!item.requiredPermission) return true;
    return currentUser.role === "admin" || (currentUser.permissions as any)[item.requiredPermission];
  });

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-slate-950 flex transition-colors duration-200 text-slate-800 dark:text-slate-100 ${isRTL ? "rtl" : "ltr"}`}>
      {/* 1. Sidebar Navigation (Desktop) */}
      <aside className={`hidden md:flex flex-col w-64 bg-white dark:bg-slate-900 border-r dark:border-slate-800/80 shrink-0 transition-colors duration-200 z-10`}>
        {/* Brand header */}
        <div className="h-16 flex items-center px-6 border-b border-slate-100 dark:border-slate-800/60 justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            {settings.logo_url ? (
              <img
                src={settings.logo_url}
                alt="System Logo"
                className="h-7 w-7 object-contain rounded-md shrink-0"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-7 h-7 rounded-lg bg-blue-600 flex items-center justify-center text-white shrink-0 shadow-sm">
                <ShieldCheck className="w-4.5 h-4.5" />
              </div>
            )}
            <span className="font-extrabold text-slate-900 dark:text-white truncate tracking-tight text-xs">
              {settings.system_name ? settings.system_name.split("|")[0].trim() : "DocuFlow"}
            </span>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 px-4 py-5 space-y-1.5 overflow-y-auto">
          {filteredNavItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setSelectedDocId(null);
                setActiveTab(item.id);
              }}
              className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                activeTab === item.id && !selectedDocId
                  ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950 shadow-sm"
                  : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-200"
              }`}
            >
              <item.icon className="w-4.5 h-4.5 shrink-0 stroke-[1.75]" />
              <span className="truncate">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Current user footer info */}
        <div className="p-4 border-t border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-950/30 text-xs font-semibold">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold">
              {currentUser.full_name.charAt(0)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-slate-900 dark:text-white truncate">{currentUser.full_name}</p>
              <p className="text-[10px] text-slate-400 font-mono truncate">@{currentUser.username}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full mt-4 flex items-center justify-center gap-2 py-2 border border-slate-200 dark:border-slate-800 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-600 dark:hover:bg-rose-950/20 dark:hover:border-rose-900 dark:hover:text-rose-400 rounded-xl font-bold cursor-pointer transition-colors"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            <span>{getTranslation(lang, "logout_btn")}</span>
          </button>
        </div>
      </aside>

      {/* 2. Mobile Sidebar Navigation Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden bg-slate-950/40 backdrop-blur-xs flex">
          <div className="w-64 bg-white dark:bg-slate-900 h-full flex flex-col border-r dark:border-slate-800 fade-in">
            <div className="h-16 flex items-center px-6 justify-between border-b border-slate-100 dark:border-slate-800/60">
              <span className="font-bold text-slate-900 dark:text-white truncate text-xs">{settings.system_name}</span>
              <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-50">
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-1">
              {filteredNavItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelectedDocId(null);
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold transition-colors ${
                    activeTab === item.id && !selectedDocId
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-950"
                      : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  <item.icon className="w-4.5 h-4.5" />
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50 text-xs">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                  {currentUser.full_name.charAt(0)}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-slate-900 dark:text-white truncate">{currentUser.full_name}</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full py-2 border border-slate-200 dark:border-slate-800 hover:bg-rose-50 hover:text-rose-600 rounded-xl font-bold flex items-center justify-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                <span>{getTranslation(lang, "logout_btn")}</span>
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* 3. Main Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        {/* Top Header Controls bar */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b dark:border-slate-800/80 flex items-center justify-between px-6 shrink-0 transition-colors duration-200 z-10">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg text-slate-500 md:hidden cursor-pointer"
            >
              <Menu className="w-5.5 h-5.5" />
            </button>
            <div className="hidden md:flex flex-col">
              <span className="text-xs font-extrabold text-slate-900 dark:text-white tracking-wide">
                {settings.company_name}
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5 font-medium uppercase tracking-wider">
                DocuFlow Workspace • Active Session
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Dark Mode toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800 rounded-xl text-slate-500 dark:text-slate-400 cursor-pointer transition-colors"
              title="Toggle Theme"
            >
              {theme === "light" ? <Moon className="w-4.5 h-4.5" /> : <Sun className="w-4.5 h-4.5" />}
            </button>

            {/* Language switch */}
            <button
              onClick={() => handleLanguageChange(lang === "ar" ? "en" : "ar")}
              className="px-3 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-800 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Globe className="w-4 h-4 text-blue-500" />
              <span>{lang === "ar" ? "English" : "العربية"}</span>
            </button>

            {/* User Role Badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200/40 dark:border-slate-800/80 rounded-xl text-[10px] font-bold text-slate-500">
              <UserCheck className="w-3.5 h-3.5 text-blue-500 shrink-0" />
              <span className="uppercase">
                {currentUser.role === "admin" ? getTranslation(lang, "admin_tag") : currentUser.role === "editor" ? getTranslation(lang, "editor_tag") : getTranslation(lang, "viewer_tag")}
              </span>
            </div>
          </div>
        </header>

        {/* Scrollable Workspace Body */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <div className="max-w-7xl mx-auto fade-in">
            {selectedDocId !== null ? (
              <DocumentDetail
                documentId={selectedDocId}
                onBack={() => {
                  setSelectedDocId(null);
                  // Clear search query param on exit detail view
                  window.history.pushState({}, document.title, window.location.pathname);
                }}
                lang={lang}
              />
            ) : activeTab === "dashboard" ? (
              <Dashboard stats={stats} recentLogs={recentLogs} charts={charts} lang={lang} />
            ) : activeTab === "documents" ? (
              <DocumentList
                currentUser={currentUser}
                onViewDetail={(id) => {
                  setSelectedDocId(id);
                  // Update URL param so people can bookmark or share direct links
                  window.history.pushState({}, document.title, `?docId=${id}`);
                }}
                lang={lang}
              />
            ) : activeTab === "logs" ? (
              <ActivityLog lang={lang} />
            ) : activeTab === "users" ? (
              <UserManagement currentUser={currentUser} lang={lang} />
            ) : activeTab === "settings" ? (
              <BackupSettings
                currentUser={currentUser}
                settings={settings}
                onSettingsUpdate={(updated) => setSettings(updated)}
                lang={lang}
              />
            ) : (
              <div className="text-center py-20 text-slate-400">View not found</div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
