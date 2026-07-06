import React, { useState } from "react";
import {
  Download,
  Upload,
  RefreshCw,
  Sliders,
  Database,
  Lock,
  UploadCloud,
  Check,
  Paintbrush
} from "lucide-react";
import { getTranslation } from "../translations";
import { SystemSettings, User } from "../types";

interface BackupSettingsProps {
  currentUser: User;
  settings: SystemSettings;
  onSettingsUpdate: (updated: SystemSettings) => void;
  lang: "ar" | "en";
}

export default function BackupSettings({ currentUser, settings, onSettingsUpdate, lang }: BackupSettingsProps) {
  const isRTL = lang === "ar";

  // System Settings State
  const [systemName, setSystemName] = useState(settings.system_name);
  const [companyName, setCompanyName] = useState(settings.company_name);
  const [primaryColor, setPrimaryColor] = useState(settings.primary_color);
  const [accentColor, setAccentColor] = useState(settings.accent_color);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState(settings.logo_url);
  const [logoUploading, setLogoUploading] = useState(false);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsMessage, setSettingsMessage] = useState("");

  // Change Password State
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passLoading, setPassLoading] = useState(false);
  const [passMessage, setPassMessage] = useState("");
  const [passError, setPassError] = useState("");

  // Backup & Restore state
  const [restoreFile, setRestoreFile] = useState<File | null>(null);
  const [restoring, setRestoring] = useState(false);
  const [restoreStatus, setRestoreStatus] = useState("");

  // Handle logo change
  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));

      // Auto upload logo right away to get logo_url
      setLogoUploading(true);
      const formData = new FormData();
      formData.append("logo", file);

      try {
        const res = await fetch("/api/settings/logo", {
          method: "POST",
          body: formData
        });
        const data = await res.json();
        if (data.success) {
          onSettingsUpdate({ ...settings, logo_url: data.logo_url });
          alert(lang === "ar" ? "تم رفع الشعار بنجاح" : "Logo uploaded successfully");
        } else {
          alert(data.message || "Failed to upload logo");
        }
      } catch (err) {
        alert("Logo upload error");
      } finally {
        setLogoUploading(false);
      }
    }
  };

  // Handle settings save
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSettingsSaving(true);
    setSettingsMessage("");

    const payload = {
      system_name: systemName.trim(),
      company_name: companyName.trim(),
      primary_color: primaryColor,
      accent_color: accentColor,
    };

    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success) {
        onSettingsUpdate({ ...settings, ...payload });
        setSettingsMessage(lang === "ar" ? "تم حفظ إعدادات العلامة بنجاح" : "Identity settings saved successfully");
      } else {
        setSettingsMessage(data.message || "Save failed");
      }
    } catch (err) {
      setSettingsMessage("Server communication error");
    } finally {
      setSettingsSaving(false);
    }
  };

  // Handle password update
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError("");
    setPassMessage("");

    if (!oldPassword || !newPassword) {
      setPassError(lang === "ar" ? "يرجى ملء جميع الحقول" : "Please fill in all fields");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPassError(lang === "ar" ? "كلمة المرور الجديدة غير متطابقة" : "New password does not match");
      return;
    }

    setPassLoading(true);
    try {
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ oldPassword, newPassword })
      });
      const data = await res.json();
      if (data.success) {
        setPassMessage(getTranslation(lang, "pass_change_success"));
        setOldPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        setPassError(data.message || "Password update failed");
      }
    } catch (err) {
      setPassError("Network connection error");
    } finally {
      setPassLoading(false);
    }
  };

  // Trigger Complete Backup Download
  const handleDownloadBackup = () => {
    window.location.href = "/api/backup";
  };

  // Handle Backup JSON Restore
  const handleRestoreUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restoreFile) {
      setRestoreStatus(lang === "ar" ? "يرجى تحديد ملف نسخة احتياطية أولاً" : "Please select a backup file first");
      return;
    }

    if (
      !confirm(
        lang === "ar"
          ? "تحذير هام جداً: هذه العملية ستقوم بحذف كافة البيانات والملفات الحالية واستبدالها بنسخة الملف تماماً. هل أنت متأكد؟"
          : "CRITICAL WARNING: This will overwrite all current tables and attachments. Proceed?"
      )
    ) {
      return;
    }

    setRestoring(true);
    setRestoreStatus(lang === "ar" ? "جاري قراءة الملف وتمرير البيانات..." : "Parsing file and restoring schema...");

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const fileContent = event.target?.result as string;
        // Parse locally first to ensure it's valid JSON
        const parsedData = JSON.parse(fileContent);

        const res = await fetch("/api/restore", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ backupData: parsedData })
        });

        const data = await res.json();
        if (data.success) {
          setRestoreStatus(lang === "ar" ? "تمت عملية الاستعادة بنجاح كامل! قم بتحديث الصفحة." : "Restore completed successfully! Refreshing dashboard.");
          alert(lang === "ar" ? "تمت الاستعادة بنجاح كامل! سيتم الآن إعادة تحميل النظام." : "Restore completed! System will reload now.");
          window.location.reload();
        } else {
          setRestoreStatus(data.message || "Restore processing failed");
        }
      } catch (err: any) {
        setRestoreStatus(`Error restoring: ${err.message}`);
      } finally {
        setRestoring(false);
      }
    };

    reader.readAsText(restoreFile);
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="border-b border-slate-200 dark:border-slate-800/80 pb-5">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <Sliders className="w-5 h-5 text-blue-500" />
          <span>{getTranslation(lang, "settings")}</span>
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          {lang === "ar" ? "التحكم في هوية النظام والنسخ الاحتياطي وتأمين كلمات المرور" : "Configure company theme parameters, backups, and user credentials"}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
        {/* Left Column: Branding and Password */}
        <div className="lg:col-span-2 space-y-6">
          {/* Company Branding Settings */}
          {currentUser.permissions.settings && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <Paintbrush className="w-4 h-4 text-slate-400" />
                <span>{getTranslation(lang, "system_settings_title")}</span>
              </h3>

              {settingsMessage && (
                <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 rounded-xl font-medium">
                  {settingsMessage}
                </div>
              )}

              <form onSubmit={handleSaveSettings} className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1.5">
                      {getTranslation(lang, "system_name_label")}
                    </label>
                    <input
                      type="text"
                      value={systemName}
                      onChange={(e) => setSystemName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-semibold text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1.5">
                      {getTranslation(lang, "company_name_label")}
                    </label>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-semibold text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 items-end">
                  <div className="col-span-2">
                    <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1.5">
                      {getTranslation(lang, "logo_label")}
                    </label>
                    <div className="flex items-center gap-3">
                      {logoPreview ? (
                        <img
                          src={logoPreview}
                          alt="Company logo preview"
                          className="h-10 w-10 object-contain border border-slate-200 dark:border-slate-800 rounded-lg p-1 bg-white"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="h-10 w-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center text-slate-400 font-bold font-mono">
                          Logo
                        </div>
                      )}
                      <div className="relative flex-1">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleLogoChange}
                          className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                          disabled={logoUploading}
                        />
                        <button
                          type="button"
                          className="w-full bg-slate-50 dark:bg-slate-950 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl font-bold text-slate-600 dark:text-slate-300 cursor-pointer transition-colors"
                        >
                          {logoUploading ? getTranslation(lang, "loading") : getTranslation(lang, "upload_logo_btn")}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1.5">
                      {getTranslation(lang, "primary_color_label")}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={primaryColor}
                        onChange={(e) => setPrimaryColor(e.target.value)}
                        className="h-9 w-9 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer bg-transparent"
                      />
                      <span className="font-mono text-[10px] text-slate-400">{primaryColor}</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1.5">
                      {getTranslation(lang, "accent_color_label")}
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={accentColor}
                        onChange={(e) => setAccentColor(e.target.value)}
                        className="h-9 w-9 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer bg-transparent"
                      />
                      <span className="font-mono text-[10px] text-slate-400">{accentColor}</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={settingsSaving}
                    className="bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:hover:bg-white dark:text-slate-950 text-white font-bold px-5 py-2.5 rounded-xl cursor-pointer transition-all flex items-center gap-1.5 shadow-md dark:shadow-none"
                  >
                    <span>{getTranslation(lang, "save_settings_btn")}</span>
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Change User Password Card */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Lock className="w-4 h-4 text-slate-400" />
              <span>{getTranslation(lang, "change_pass_title")}</span>
            </h3>

            {passMessage && (
              <div className="mb-4 p-3 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900 text-emerald-700 dark:text-emerald-300 rounded-xl font-medium">
                {passMessage}
              </div>
            )}

            {passError && (
              <div className="mb-4 p-3 bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 rounded-xl font-medium">
                {passError}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "old_pass")}
                  </label>
                  <input
                    type="password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-mono text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "new_pass")}
                  </label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-mono text-xs"
                    required
                  />
                </div>

                <div>
                  <label className="block text-slate-500 dark:text-slate-400 font-bold mb-1.5">
                    {lang === "ar" ? "تأكيد كلمة المرور الجديدة" : "Confirm New Password"}
                  </label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-mono text-xs"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={passLoading}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-xl cursor-pointer transition-colors"
                >
                  {getTranslation(lang, "save")}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column: Database Backup and Restore */}
        <div className="space-y-6">
          {currentUser.permissions.backup && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm space-y-6">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2 border-b border-slate-100 dark:border-slate-850 pb-3">
                <Database className="w-4.5 h-4.5 text-blue-500" />
                <span>{getTranslation(lang, "backup_title")}</span>
              </h3>

              <p className="text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                {getTranslation(lang, "backup_desc")}
              </p>

              <button
                onClick={handleDownloadBackup}
                className="w-full bg-slate-950 hover:bg-slate-850 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-md dark:shadow-none cursor-pointer transition-colors"
              >
                <Download className="w-4 h-4 text-blue-400" />
                <span>{getTranslation(lang, "backup_btn")}</span>
              </button>

              <div className="border-t border-slate-100 dark:border-slate-800/60 pt-6 space-y-4">
                <h4 className="font-bold text-slate-900 dark:text-white">
                  {getTranslation(lang, "restore_title")}
                </h4>
                <p className="text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
                  {getTranslation(lang, "restore_desc")}
                </p>

                {restoreStatus && (
                  <div className="p-3 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900 text-amber-700 dark:text-amber-400 rounded-xl font-medium">
                    {restoreStatus}
                  </div>
                )}

                <form onSubmit={handleRestoreUpload} className="space-y-4">
                  <div className="border border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-4 text-center cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-850/40 relative">
                    <input
                      type="file"
                      accept=".json"
                      onChange={(e) => setRestoreFile(e.target.files ? e.target.files[0] : null)}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <UploadCloud className="w-8 h-8 text-slate-400 mx-auto mb-2" />
                    <span className="font-semibold text-slate-600 dark:text-slate-300 block truncate">
                      {restoreFile ? restoreFile.name : (lang === "ar" ? "اضغط لاختيار ملف النسخة الاحتياطية" : "Click to select backup file")}
                    </span>
                  </div>

                  <button
                    type="submit"
                    disabled={restoring || !restoreFile}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:dark:bg-slate-950 disabled:text-slate-400 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
                  >
                    <Upload className="w-4 h-4" />
                    <span>{restoring ? getTranslation(lang, "loading") : getTranslation(lang, "restore_btn")}</span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
