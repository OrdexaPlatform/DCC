import React, { useState, useEffect } from "react";
import { Users, Plus, ShieldCheck, ShieldAlert, Key, Edit, Trash2, X, AlertTriangle } from "lucide-react";
import { getTranslation } from "../translations";
import { User, UserPermissions } from "../types";

interface UserManagementProps {
  currentUser: User;
  lang: "ar" | "en";
}

export default function UserManagement({ currentUser, lang }: UserManagementProps) {
  const isRTL = lang === "ar";

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [editingUserId, setEditingUserId] = useState<number | null>(null);

  // Form states
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [role, setRole] = useState<"admin" | "editor" | "viewer">("viewer");
  const [isActive, setIsActive] = useState(1);
  const [permissions, setPermissions] = useState<UserPermissions>({
    create: true,
    edit: false,
    delete: false,
    users: false,
    settings: false,
    backup: false,
  });

  const fetchUsers = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/users");
      const data = await res.json();
      if (data.success) {
        setUsers(data.users);
      } else {
        setError(data.message || "Failed to load users");
      }
    } catch (err) {
      setError("Server connection failure");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleChange = (selectedRole: "admin" | "editor" | "viewer") => {
    setRole(selectedRole);
    if (selectedRole === "admin") {
      setPermissions({
        create: true,
        edit: true,
        delete: true,
        users: true,
        settings: true,
        backup: true,
      });
    } else if (selectedRole === "editor") {
      setPermissions({
        create: true,
        edit: true,
        delete: false,
        users: false,
        settings: false,
        backup: false,
      });
    } else {
      setPermissions({
        create: false,
        edit: false,
        delete: false,
        users: false,
        settings: false,
        backup: false,
      });
    }
  };

  const handleTogglePermission = (field: keyof UserPermissions) => {
    if (role === "admin") return; // Admin has all permissions, lock them
    setPermissions({
      ...permissions,
      [field]: !permissions[field],
    });
  };

  const openAddModal = () => {
    setModalMode("add");
    setEditingUserId(null);
    setUsername("");
    setPassword("");
    setFullName("");
    setRole("viewer");
    setIsActive(1);
    setPermissions({
      create: false,
      edit: false,
      delete: false,
      users: false,
      settings: false,
      backup: false,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (user: User) => {
    setModalMode("edit");
    setEditingUserId(user.id);
    setUsername(user.username);
    setPassword(""); // Clear password field
    setFullName(user.full_name);
    setRole(user.role);
    setIsActive(user.is_active);
    setPermissions(user.permissions);
    setIsModalOpen(true);
  };

  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !fullName.trim() || (modalMode === "add" && !password.trim())) {
      alert(lang === "ar" ? "يرجى تعبئة جميع الحقول المطلوبة" : "Please fill in all required fields");
      return;
    }

    const payload = {
      username: username.trim().toLowerCase(),
      password: password.trim(),
      fullName: fullName.trim(),
      role,
      isActive,
      permissions,
    };

    try {
      const url = modalMode === "add" ? "/api/users" : `/api/users/${editingUserId}`;
      const method = modalMode === "add" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        fetchUsers();
      } else {
        alert(data.message || "Error saving user account");
      }
    } catch (err) {
      alert("Communication failure");
    }
  };

  const handleDeleteUser = async (id: number) => {
    if (id === currentUser.id) {
      alert(lang === "ar" ? "لا يمكنك حذف حسابك المسجل حالياً!" : "You cannot delete your own account!");
      return;
    }

    if (!confirm(getTranslation(lang, "confirm_delete_user"))) return;

    try {
      const res = await fetch(`/api/users/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        fetchUsers();
      } else {
        alert(data.message || "Failed to delete user");
      }
    } catch (err) {
      alert("Error deleting user");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header and Add button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-blue-500" />
            <span>{getTranslation(lang, "users_admin")}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {lang === "ar" ? "التحكم في الموظفين وتخصيص صلاحيات التعديل والحذف وتأمين الحسابات" : "Assign access levels and customize actions permissions"}
          </p>
        </div>

        <button
          onClick={openAddModal}
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2.5 rounded-xl font-semibold cursor-pointer transition-colors flex items-center gap-1.5 shadow-sm shadow-blue-500/10"
        >
          <Plus className="w-4 h-4" />
          <span>{getTranslation(lang, "add_user")}</span>
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-400">
          <svg className="animate-spin h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-xs font-medium">{getTranslation(lang, "loading")}</span>
        </div>
      ) : error ? (
        <div className="text-center py-10 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm text-xs text-rose-500">
          {error}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {users.map((u) => (
            <div
              key={u.id}
              className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-start gap-3">
                  <div className="space-y-1">
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">
                      {u.full_name}
                    </h4>
                    <p className="text-[11px] font-mono text-slate-400">@{u.username}</p>
                  </div>

                  <span className={`px-2.5 py-1 text-[10px] font-bold rounded-lg ${u.is_active === 1 ? "bg-emerald-50 text-emerald-700 border border-emerald-200" : "bg-rose-50 text-rose-700 border border-rose-200"}`}>
                    {u.is_active === 1 ? getTranslation(lang, "active") : getTranslation(lang, "suspended")}
                  </span>
                </div>

                <div className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5">
                  <Key className="w-3.5 h-3.5 text-blue-500" />
                  <span>
                    Role: {u.role === "admin" ? getTranslation(lang, "admin_tag") : u.role === "editor" ? getTranslation(lang, "editor_tag") : getTranslation(lang, "viewer_tag")}
                  </span>
                </div>

                {/* Permissions Indicators */}
                <div className="border-t border-slate-100 dark:border-slate-800/60 pt-3">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-bold block uppercase mb-1.5">
                    {getTranslation(lang, "permissions")}
                  </span>
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-bold">
                    <span className={`px-2 py-0.5 rounded-md ${u.permissions.create ? "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300" : "bg-slate-50 text-slate-300 dark:bg-slate-950/40 dark:text-slate-700 line-through"}`}>
                      Create
                    </span>
                    <span className={`px-2 py-0.5 rounded-md ${u.permissions.edit ? "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300" : "bg-slate-50 text-slate-300 dark:bg-slate-950/40 dark:text-slate-700 line-through"}`}>
                      Edit
                    </span>
                    <span className={`px-2 py-0.5 rounded-md ${u.permissions.delete ? "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300" : "bg-slate-50 text-slate-300 dark:bg-slate-950/40 dark:text-slate-700 line-through"}`}>
                      Delete
                    </span>
                    <span className={`px-2 py-0.5 rounded-md ${u.permissions.users ? "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300" : "bg-slate-50 text-slate-300 dark:bg-slate-950/40 dark:text-slate-700 line-through"}`}>
                      Users
                    </span>
                    <span className={`px-2 py-0.5 rounded-md ${u.permissions.backup ? "bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300" : "bg-slate-50 text-slate-300 dark:bg-slate-950/40 dark:text-slate-700 line-through"}`}>
                      Backup
                    </span>
                  </div>
                </div>
              </div>

              {/* Edit Actions */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/60 mt-2">
                <button
                  onClick={() => openEditModal(u)}
                  className="p-2 hover:bg-blue-50 dark:hover:bg-blue-950/20 text-blue-600 rounded-lg cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                >
                  <Edit className="w-3.5 h-3.5" />
                  <span>{getTranslation(lang, "edit_btn")}</span>
                </button>
                {u.id !== currentUser.id && (
                  <button
                    onClick={() => handleDeleteUser(u.id)}
                    className="p-2 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-600 rounded-lg cursor-pointer flex items-center gap-1.5 text-xs font-semibold"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{getTranslation(lang, "delete_doc")}</span>
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit User Modal */}
      {isModalOpen && (
        <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs ${isRTL ? "rtl" : "ltr"}`}>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-lg shadow-2xl relative max-h-[90vh] overflow-y-auto flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 dark:border-slate-800/60">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {modalMode === "add" ? getTranslation(lang, "add_user") : getTranslation(lang, "edit_btn")}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveUser} className="p-6 space-y-5 text-xs font-medium">
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                  {getTranslation(lang, "user_fullname")} *
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. محمد علي"
                  required
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-semibold text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "username")} *
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="e.g. m_ali"
                    required
                    disabled={modalMode === "edit"}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-mono text-xs"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "password")} {modalMode === "edit" && `(${isRTL ? "اتركه فارغاً للتخطي" : "Leave empty to skip"})`} *
                  </label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={modalMode === "add" ? "e.g. pass123" : "••••••••"}
                    required={modalMode === "add"}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "user_role")}
                  </label>
                  <select
                    value={role}
                    onChange={(e) => handleRoleChange(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-bold text-xs"
                  >
                    <option value="viewer">{getTranslation(lang, "viewer_tag")}</option>
                    <option value="editor">{getTranslation(lang, "editor_tag")}</option>
                    <option value="admin">{getTranslation(lang, "admin_tag")}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "is_active_label")}
                  </label>
                  <select
                    value={isActive}
                    onChange={(e) => setIsActive(Number(e.target.value))}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-bold text-xs"
                  >
                    <option value={1}>{getTranslation(lang, "active")}</option>
                    <option value={0}>{getTranslation(lang, "suspended")}</option>
                  </select>
                </div>
              </div>

              {/* Granular permissions list */}
              <div className="border-t border-slate-100 dark:border-slate-800/60 pt-4">
                <span className="text-[11px] text-slate-400 dark:text-slate-500 font-bold block uppercase mb-3">
                  {getTranslation(lang, "permissions")} {role === "admin" && `(${isRTL ? "مقفلة للمدير" : "Admin Locked"})`}
                </span>
                <div className="grid grid-cols-2 gap-3">
                  {(Object.keys(permissions) as Array<keyof UserPermissions>).map((perm) => (
                    <label
                      key={perm}
                      className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer select-none transition-all ${
                        permissions[perm]
                          ? "bg-blue-50/40 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900/50 text-blue-700 dark:text-blue-300"
                          : "bg-slate-50 dark:bg-slate-950/40 border-slate-200 dark:border-slate-850 text-slate-500"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={permissions[perm]}
                        onChange={() => handleTogglePermission(perm)}
                        disabled={role === "admin"}
                        className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="font-bold capitalize">{perm}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/60">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold cursor-pointer"
                >
                  {getTranslation(lang, "cancel")}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold cursor-pointer"
                >
                  {getTranslation(lang, "save")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
