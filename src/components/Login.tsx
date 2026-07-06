import React, { useState } from "react";
import { Lock, User, Eye, EyeOff, ShieldCheck, Database } from "lucide-react";
import { getTranslation } from "../translations";
import { SystemSettings } from "../types";

interface LoginProps {
  onLoginSuccess: (user: any) => void;
  settings: SystemSettings;
  lang: "ar" | "en";
  setLang: (l: "ar" | "en") => void;
}

export default function Login({ onLoginSuccess, settings, lang, setLang }: LoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError(lang === "ar" ? "يرجى كتابة اسم المستخدم وكلمة المرور" : "Please fill in all fields");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();
      if (data.success) {
        onLoginSuccess(data.user);
      } else {
        setError(data.message || (lang === "ar" ? "فشل تسجيل الدخول" : "Login failed"));
      }
    } catch (err) {
      setError(lang === "ar" ? "خطأ في الاتصال بالخادم الرئيسي" : "Server communication error");
    } finally {
      setLoading(false);
    }
  };

  const isRTL = lang === "ar";

  return (
    <div className={`min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4 transition-colors duration-200 ${isRTL ? "rtl" : "ltr"}`}>
      {/* Top Language Toggle & Branding Badge */}
      <div className="absolute top-4 right-4 left-4 flex justify-between items-center z-10">
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 px-3 py-1.5 rounded-full text-xs font-medium shadow-sm">
          <Database className="w-3.5 h-3.5 text-blue-500" />
          <span className="text-slate-600 dark:text-slate-300">Self-Hosted SQLite Mode</span>
        </div>
        <button
          onClick={() => setLang(lang === "ar" ? "en" : "ar")}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs px-4 py-2 rounded-lg font-medium text-slate-700 dark:text-slate-300 cursor-pointer transition-colors shadow-sm"
        >
          {lang === "ar" ? "English" : "العربية"}
        </button>
      </div>

      <div className="w-full max-w-md">
        {/* Logo / Company Header */}
        <div className="text-center mb-8">
          {settings.logo_url ? (
            <img
              src={settings.logo_url}
              alt="Logo"
              className="h-16 mx-auto mb-4 object-contain rounded-md filter drop-shadow-sm"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="w-14 h-14 bg-gradient-to-tr from-sky-600 to-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-md">
              <ShieldCheck className="w-7 h-7 text-white" />
            </div>
          )}
          <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white">
            {settings.system_name || getTranslation(lang, "system_title")}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 font-medium">
            {settings.company_name || getTranslation(lang, "login_subtitle")}
          </p>
        </div>

        {/* Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-8 shadow-xl dark:shadow-slate-950/40 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-sky-500 via-amber-500 to-emerald-500" />
          
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-6 text-center">
            {getTranslation(lang, "login_title")}
          </h2>

          {error && (
            <div className="mb-6 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 text-rose-700 dark:text-rose-300 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">
                {getTranslation(lang, "username")}
              </label>
              <div className="relative">
                <span className={`absolute inset-y-0 ${isRTL ? "right-3" : "left-3"} flex items-center pointer-events-none text-slate-400 dark:text-slate-500`}>
                  <User className="w-4.5 h-4.5" />
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="admin"
                  className={`w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 ${isRTL ? "pr-10 pl-4" : "pl-10 pr-4"} text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 dark:text-white dark:focus:ring-sky-500/10 placeholder-slate-400 dark:placeholder-slate-600 font-medium transition-all`}
                  disabled={loading}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wide">
                {getTranslation(lang, "password")}
              </label>
              <div className="relative">
                <span className={`absolute inset-y-0 ${isRTL ? "right-3" : "left-3"} flex items-center pointer-events-none text-slate-400 dark:text-slate-500`}>
                  <Lock className="w-4.5 h-4.5" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="admin123"
                  className={`w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-3 ${isRTL ? "pr-10 pl-10" : "pl-10 pr-10"} text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 dark:text-white dark:focus:ring-sky-500/10 placeholder-slate-400 dark:placeholder-slate-600 font-medium transition-all`}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={`absolute inset-y-0 ${isRTL ? "left-3" : "right-3"} flex items-center text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-300 cursor-pointer`}
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white dark:text-slate-950 text-white font-medium py-3 rounded-xl shadow-lg hover:shadow-xl dark:shadow-none hover:-translate-y-0.5 active:translate-y-0 transition-all cursor-pointer text-sm flex items-center justify-center gap-2"
              disabled={loading}
            >
              {loading ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  <span>{getTranslation(lang, "loading")}</span>
                </>
              ) : (
                <span>{getTranslation(lang, "login_btn")}</span>
              )}
            </button>
          </form>

          {/* Quick Info Box for default users */}
          <div className="mt-8 border-t border-slate-100 dark:border-slate-800/80 pt-6 text-center">
            <div className="inline-flex flex-col items-center gap-1 p-3 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-100 dark:border-slate-800/60 text-xs text-slate-500 dark:text-slate-400 w-full">
              <span className="font-semibold text-slate-700 dark:text-slate-300">
                {lang === "ar" ? "بيانات الدخول الافتراضية لأول تشغيل:" : "Default Credentials for First Run:"}
              </span>
              <div className="flex gap-4 font-mono mt-1 text-slate-600 dark:text-slate-400">
                <span>User: <strong className="text-blue-500 select-all">admin</strong></span>
                <span>Pass: <strong className="text-blue-500 select-all">admin123</strong></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
