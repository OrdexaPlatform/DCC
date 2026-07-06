export const translations = {
  ar: {
    system_title: "نظام إدارة المستندات والفواتير",
    login_title: "بوابة التحكم والتوثيق",
    login_subtitle: "الشركة الوطنية للبترول والمقاولات",
    username: "اسم المستخدم",
    password: "كلمة المرور",
    login_btn: "تسجيل الدخول",
    logout_btn: "تسجيل الخروج",
    loading: "جاري التحميل...",
    dashboard: "لوحة التحكم",
    documents: "إدارة المستندات",
    activity_log: "سجل العمليات",
    users_admin: "صلاحيات المستخدمين",
    settings: "إعدادات النظام",
    backup_restore: "النسخ الاحتياطي",
    admin_tag: "مدير النظام",
    editor_tag: "محرر مستندات",
    viewer_tag: "مشاهد فقط",
    active: "نشط",
    suspended: "موقوف",
    permissions: "الصلاحيات",
    
    // Stats
    total_docs: "إجمالي المستندات",
    total_invoices: "الفواتير المسجلة",
    new_docs: "المستندات الجديدة",
    under_review: "قيد المراجعة",
    sent_finance: "مرسل للمالية",
    closed_docs: "المستندات المنتهية",
    users_count: "المستخدمين النشطين",
    recent_activities: "آخر العمليات على النظام",
    stats_visuals: "الرسوم البيانية والتحليلات",
    docs_by_dept: "توزيع المستندات حسب الإدارات",
    monthly_trend: "معدل تدفق المستندات شهرياً",
    status_dist: "توزيع الحالات الحالية",

    // Document Fields
    tracking_number: "رقم التتبع التلقائي",
    document_number: "رقم المستند",
    invoice_number: "رقم الفاتورة",
    employee_name: "اسم الموظف المسجل",
    contractor_name: "اسم المقاول / المورد",
    company_name: "اسم الشركة المالكة",
    department: "الإدارة المعنية",
    document_type: "نوع المستند",
    date_received: "تاريخ الاستلام",
    date_sent: "تاريخ الإرسال",
    status: "الحالة الحالية",
    revision: "رقم النسخة (Revision)",
    description: "وصف المستند / الفاتورة",
    notes: "ملاحظات وتوجيهات",
    attachments: "الملفات والمرفقات",
    actions: "الإجراءات",

    // Actions
    add_doc: "إضافة مستند جديد",
    edit_doc: "تعديل المستند",
    delete_doc: "حذف المستند",
    copy_doc: "نسخ المستند",
    search_placeholder: "بحث سريع برقم الفاتورة، المستند، الموظف، المقاول، الشركة أو الحالة...",
    filters: "تصفية متقدمة",
    clear_filters: "إعادة تعيين",
    print: "طباعة مباشرة",
    export_excel: "تصدير CSV / Excel",
    export_pdf: "تصدير PDF",
    add_btn: "إضافة",
    edit_btn: "تعديل",
    cancel: "إلغاء",
    save: "حفظ التغييرات",
    confirm_delete: "هل أنت متأكد من رغبتك في حذف هذا المستند نهائياً؟",
    confirm_delete_user: "هل أنت متأكد من رغبتك في حذف هذا المستخدم؟",
    duplicate_success: "تم نسخ وتكرار المستند بنجاح برقم تتبع جديد",

    // Status Names
    status_New: "جديد (New)",
    status_Pending: "معلق (Pending)",
    status_Received: "تم الاستلام (Received)",
    status_UnderReview: "قيد المراجعة (Under Review)",
    status_Returned: "مرتجع للتعديل (Returned)",
    status_Approved: "تم الاعتماد (Approved)",
    status_Rejected: "مرفوض (Rejected)",
    status_SentToFinance: "مرسل للإدارة المالية (Sent to Finance)",
    status_Paid: "تم الصرف / الدفع (Paid)",
    status_Closed: "مغلق ومؤرشف (Closed)",

    // Timeline
    timeline: "الجدول الزمني للعمليات والمراجعات",
    timeline_create: "إنشاء المستند",
    timeline_update: "تحديث البيانات",
    timeline_status: "تغيير الحالة",
    timeline_upload: "رفع ملف مرفق",
    timeline_delete: "حذف ملف مرفق",
    by: "بواسطة",

    // Uploads
    drag_drop_file: "اسحب الملف وأفلته هنا أو اضغط للاختيار يدوياً",
    upload_rules: "يدعم صيغ PDF, DOCX, XLSX, PNG, JPG, ZIP (الحد الأقصى 20 ميجابايت)",
    no_attachments: "لا توجد ملفات مرفقة لهذا المستند حالياً",
    download_btn: "تحميل الملف",
    file_size_bytes: "بايت",

    // User management page
    add_user: "إضافة مستخدم جديد",
    user_fullname: "الاسم الكامل للموظف",
    user_role: "صلاحية الدور الرئيسية",
    is_active_label: "حالة الحساب",
    change_pass_title: "تغيير كلمة المرور الخاصة بك",
    old_pass: "كلمة المرور الحالية",
    new_pass: "كلمة المرور الجديدة",
    pass_change_success: "تم تحديث كلمة المرور بنجاح",

    // Backup Restore & System Settings
    backup_title: "إدارة النسخ الاحتياطي واستعادة النظام",
    backup_desc: "يمكنك تحميل نسخة كاملة ومستقلة تحتوي على ملف قاعدة بيانات SQLite بجميع الجداول، بالإضافة إلى كافة الملفات والمستندات المرفوعة في مجلد uploads كملف JSON مشفر وقابل للاستعادة في أي وقت.",
    backup_btn: "إنشاء وتنزيل نسخة احتياطية كاملة",
    restore_title: "استعادة النظام من نسخة احتياطية",
    restore_desc: "قم برفع ملف النسخة الاحتياطية (.json) لإعادة إعمار قاعدة البيانات واسترجاع جميع الملفات المرفوعة. تحذير: هذه العملية ستحل محل جميع البيانات الحالية بالكامل.",
    restore_btn: "رفع واستعادة النسخة الاحتياطية",
    system_settings_title: "تخصيص هوية وعلامة النظام",
    system_name_label: "اسم النظام في الترويسة",
    company_name_label: "اسم الشركة المالكة",
    primary_color_label: "اللون الرئيسي للنظام",
    accent_color_label: "اللون الثانوي للنظام",
    logo_label: "شعار الشركة (يظهر في القائمة والتقارير)",
    upload_logo_btn: "رفع شعار جديد",
    save_settings_btn: "حفظ الإعدادات والهوية",
    qr_title: "رمز التتبع السريع QR Code",
    qr_desc: "امسح الرمز لفتح صفحة هذا المستند وتفاصيله مباشرة من الجوال أو التابلت.",
    copy_link: "نسخ رابط المشاركة المباشر",
    link_copied: "تم نسخ رابط المستند المباشر بنجاح"
  },
  en: {
    system_title: "DocuFlow - Document & Invoice Controller",
    login_title: "Control & Archiving Portal",
    login_subtitle: "National Petroleum & Contracting Company",
    username: "Username",
    password: "Password",
    login_btn: "Log In",
    logout_btn: "Log Out",
    loading: "Loading...",
    dashboard: "Dashboard",
    documents: "Document Manager",
    activity_log: "Activity Log",
    users_admin: "User Permissions",
    settings: "System Settings",
    backup_restore: "Backup & Restore",
    admin_tag: "Administrator",
    editor_tag: "Document Editor",
    viewer_tag: "Viewer Only",
    active: "Active",
    suspended: "Suspended",
    permissions: "Permissions",

    // Stats
    total_docs: "Total Documents",
    total_invoices: "Registered Invoices",
    new_docs: "New Documents",
    under_review: "Under Review",
    sent_finance: "Sent to Finance",
    closed_docs: "Closed Documents",
    users_count: "Active Users",
    recent_activities: "Recent System Operations",
    stats_visuals: "Visual Analytics & Charts",
    docs_by_dept: "Document Distribution by Department",
    monthly_trend: "Monthly Document Inflow Trend",
    status_dist: "Current Status Distribution",

    // Document Fields
    tracking_number: "Auto Tracking ID",
    document_number: "Document Number",
    invoice_number: "Invoice Number",
    employee_name: "Registered Employee",
    contractor_name: "Contractor / Vendor",
    company_name: "Owner Company",
    department: "Department",
    document_type: "Document Type",
    date_received: "Date Received",
    date_sent: "Date Sent",
    status: "Current Status",
    revision: "Revision Number",
    description: "Description / Details",
    notes: "Notes / Comments",
    attachments: "Attachments & Files",
    actions: "Actions",

    // Actions
    add_doc: "Add New Document",
    edit_doc: "Edit Document",
    delete_doc: "Delete Document",
    copy_doc: "Duplicate Document",
    search_placeholder: "Search by Invoice, Doc No, Employee, Contractor, Company, Status...",
    filters: "Advanced Filters",
    clear_filters: "Reset Filters",
    print: "Direct Print",
    export_excel: "Export CSV / Excel",
    export_pdf: "Export PDF Report",
    add_btn: "Add",
    edit_btn: "Edit",
    cancel: "Cancel",
    save: "Save Changes",
    confirm_delete: "Are you sure you want to permanently delete this document?",
    confirm_delete_user: "Are you sure you want to delete this user account?",
    duplicate_success: "Document duplicated successfully with a new tracking ID",

    // Status Names
    status_New: "New (جديد)",
    status_Pending: "Pending (معلق)",
    status_Received: "Received (تم الاستلام)",
    status_UnderReview: "Under Review (قيد المراجعة)",
    status_Returned: "Returned (مرتجع للتعديل)",
    status_Approved: "Approved (تم الاعتماد)",
    status_Rejected: "Rejected (مرفوض)",
    status_SentToFinance: "Sent to Finance (مرسل للمالية)",
    status_Paid: "Paid (تم الصرف / الدفع)",
    status_Closed: "Closed (مغلق ومؤرشف)",

    // Timeline
    timeline: "Document Audit Trail & History",
    timeline_create: "Document created",
    timeline_update: "Metadata updated",
    timeline_status: "Status changed",
    timeline_upload: "File attached",
    timeline_delete: "File detached",
    by: "by",

    // Uploads
    drag_drop_file: "Drag and drop files here, or click to select manually",
    upload_rules: "Supports PDF, DOCX, XLSX, PNG, JPG, ZIP (Max size: 20 MB)",
    no_attachments: "No files attached to this document yet",
    download_btn: "Download File",
    file_size_bytes: "bytes",

    // User management page
    add_user: "Create New User",
    user_fullname: "Employee Full Name",
    user_role: "Main Access Role",
    is_active_label: "Account Status",
    change_pass_title: "Change Your Password",
    old_pass: "Current Password",
    new_pass: "New Password",
    pass_change_success: "Password updated successfully",

    // Backup Restore & System Settings
    backup_title: "System Backups & Recovery",
    backup_desc: "Generate and download a complete standalone database backup containing all SQLite schema tables, activity histories, audits, and uploads. The backup is exported as a single JSON file and can be restored seamlessly on any environment.",
    backup_btn: "Generate & Download Complete Backup",
    restore_title: "Restore System from Backup File",
    restore_desc: "Upload a valid .json backup file to rebuild the entire database and write all attachments back to the uploads folder. WARNING: This will overwrite all current system data.",
    restore_btn: "Upload & Restore Database",
    system_settings_title: "System Identity & Branding",
    system_name_label: "Header App Name",
    company_name_label: "Owner Corporate Name",
    primary_color_label: "Primary UI Color Accent",
    accent_color_label: "Secondary UI Color Accent",
    logo_label: "Company Logo (Displayed in Navbar & Reports)",
    upload_logo_btn: "Upload New Logo",
    save_settings_btn: "Save Settings & Branding",
    qr_title: "Quick Access QR Tracking Link",
    qr_desc: "Scan the QR code to open this document's detail page instantly on mobile or tablet devices.",
    copy_link: "Copy Direct Link",
    link_copied: "Document direct link copied to clipboard"
  }
};
export type TranslationsType = typeof translations.ar;
export type TranslationKeys = keyof TranslationsType;
export const getTranslation = (lang: "ar" | "en", key: TranslationKeys) => {
  return translations[lang][key] || key;
};
export const getStatusLabel = (lang: "ar" | "en", status: string) => {
  const map: Record<string, keyof TranslationsType> = {
    "New": "status_New",
    "Pending": "status_Pending",
    "Received": "status_Received",
    "Under Review": "status_UnderReview",
    "Returned": "status_Returned",
    "Approved": "status_Approved",
    "Rejected": "status_Rejected",
    "Sent to Finance": "status_SentToFinance",
    "Paid": "status_Paid",
    "Closed": "status_Closed"
  };
  const key = map[status];
  if (key) {
    return translations[lang][key];
  }
  return status;
};
export const getStatusColor = (status: string) => {
  const map: Record<string, string> = {
    "New": "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:border-blue-800",
    "Pending": "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800",
    "Received": "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800",
    "Under Review": "bg-yellow-50 text-yellow-800 border-yellow-200 dark:bg-yellow-950/40 dark:text-yellow-300 dark:border-yellow-800",
    "Returned": "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 dark:border-purple-800",
    "Approved": "bg-green-100 text-green-800 border-green-200 dark:bg-green-950/40 dark:text-green-300 dark:border-green-800/60",
    "Rejected": "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800",
    "Sent to Finance": "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-300 dark:border-indigo-800",
    "Paid": "bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/40 dark:text-teal-300 dark:border-teal-800",
    "Closed": "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/60 dark:text-slate-300 dark:border-slate-700"
  };
  return map[status] || "bg-gray-50 text-gray-700 border-gray-200";
};
