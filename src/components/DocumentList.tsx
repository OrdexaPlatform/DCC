import React, { useState, useEffect } from "react";
import {
  Search,
  Filter,
  Plus,
  Printer,
  FileSpreadsheet,
  Copy,
  Edit2,
  Trash2,
  Eye,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  X,
  FileText
} from "lucide-react";
import { getTranslation, getStatusLabel, getStatusColor } from "../translations";
import { Document, User } from "../types";

interface DocumentListProps {
  currentUser: User;
  onViewDetail: (id: number) => void;
  lang: "ar" | "en";
}

const DEPARTMENTS = [
  "الإدارة المالية | Finance",
  "المشتريات | Procurement",
  "إدارة المشروعات | Project Management",
  "الشؤون القانونية | Legal Department",
  "الموارد البشرية | Human Resources",
  "إدارة السلامة والصحة المهنية | HSE Department",
  "إدارة الجودة والرقابة | QA/QC",
  "الشؤون الهندسية | Engineering Department",
  "المستودعات والخدمات اللوجستية | Logistics"
];

const COMPANYS = [
  "الشركة الوطنية للبترول | National Petroleum Co.",
  "مجموعة الاتحاد للمقاولات | Union Contracting Group",
  "غاز الشرق الأوسط | Middle East Gas",
  "شركة النيل للاستشارات الهندسية | Nile Engineering",
  "الواحة لخدمات حقول النفط | Oasis Oilfields Services"
];

const DOCUMENT_TYPES = [
  "فاتورة معتمدة | Approved Invoice",
  "مستخلص مقاول | Contractor Payment Certificate",
  "أمر توريد | Purchase Order (PO)",
  "سند استلام بضاعة | Goods Receipt Note (GRN)",
  "تقرير إنجاز أعمال | Progress Report",
  "خطاب ضمان | Letter of Guarantee",
  "شهادة إنجاز مشروع | Completion Certificate",
  "عقد توريد وخدمات | Service Contract",
  "مستند شحن وتخليص | Shipping Document"
];

const STATUSES = [
  "New",
  "Pending",
  "Received",
  "Under Review",
  "Returned",
  "Approved",
  "Rejected",
  "Sent to Finance",
  "Paid",
  "Closed"
];

export default function DocumentList({ currentUser, onViewDetail, lang }: DocumentListProps) {
  const isRTL = lang === "ar";

  // Search & Filtering State
  const [search, setSearch] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [selectedContractor, setSelectedContractor] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [documents, setDocuments] = useState<Document[]>([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 15, pages: 1 });
  const [filterValues, setFilterValues] = useState({ companies: [], contractors: [], departments: [], employees: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [editingDocId, setEditingDocId] = useState<number | null>(null);

  // Form State
  const [docNum, setDocNum] = useState("");
  const [invoiceNum, setInvoiceNum] = useState("");
  const [employeeName, setEmployeeName] = useState(currentUser.full_name);
  const [contractorName, setContractorName] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [department, setDepartment] = useState("");
  const [docType, setDocType] = useState("");
  const [dateReceived, setDateReceived] = useState(new Date().toISOString().split("T")[0]);
  const [dateSent, setDateSent] = useState("");
  const [status, setStatus] = useState("New");
  const [revision, setRevision] = useState("Rev 0");
  const [description, setDescription] = useState("");
  const [notes, setNotes] = useState("");

  const [showFilters, setShowFilters] = useState(false);

  // Fetch Documents
  const fetchDocuments = async (page = 1) => {
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: "15",
        search,
        company: selectedCompany,
        contractor: selectedContractor,
        status: selectedStatus,
        department: selectedDept,
        employee: selectedEmployee,
        startDate,
        endDate
      });

      const res = await fetch(`/api/documents?${params.toString()}`);
      const data = await res.json();
      if (data.success) {
        setDocuments(data.documents);
        setPagination(data.pagination);
        setFilterValues(data.filterValues);
      } else {
        setError(data.message || "Failed to fetch documents");
      }
    } catch (err) {
      setError("Server connection failure");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments(1);
  }, [search, selectedCompany, selectedContractor, selectedStatus, selectedDept, selectedEmployee, startDate, endDate]);

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= pagination.pages) {
      fetchDocuments(newPage);
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setSelectedCompany("");
    setSelectedContractor("");
    setSelectedStatus("");
    setSelectedDept("");
    setSelectedEmployee("");
    setStartDate("");
    setEndDate("");
  };

  // Open modal for add
  const openAddModal = () => {
    setModalMode("add");
    setEditingDocId(null);
    setDocNum("");
    setInvoiceNum("");
    setEmployeeName(currentUser.full_name);
    setContractorName("");
    setCompanyName("");
    setDepartment("");
    setDocType("");
    setDateReceived(new Date().toISOString().split("T")[0]);
    setDateSent("");
    setStatus("New");
    setRevision("Rev 0");
    setDescription("");
    setNotes("");
    setIsModalOpen(true);
  };

  // Open modal for edit
  const openEditModal = (doc: Document) => {
    setModalMode("edit");
    setEditingDocId(doc.id);
    setDocNum(doc.document_number || "");
    setInvoiceNum(doc.invoice_number || "");
    setEmployeeName(doc.employee_name || "");
    setContractorName(doc.contractor_name || "");
    setCompanyName(doc.company_name || "");
    setDepartment(doc.department || "");
    setDocType(doc.document_type || "");
    setDateReceived(doc.date_received || "");
    setDateSent(doc.date_sent || "");
    setStatus(doc.status);
    setRevision(doc.revision || "Rev 0");
    setDescription(doc.description || "");
    setNotes(doc.notes || "");
    setIsModalOpen(true);
  };

  const handleSaveDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      document_number: docNum.trim(),
      invoice_number: invoiceNum.trim(),
      employee_name: employeeName.trim(),
      contractor_name: contractorName.trim(),
      company_name: companyName,
      department,
      document_type: docType,
      date_received: dateReceived,
      date_sent: dateSent,
      status,
      revision,
      description: description.trim(),
      notes: notes.trim()
    };

    try {
      const url = modalMode === "add" ? "/api/documents" : `/api/documents/${editingDocId}`;
      const method = modalMode === "add" ? "POST" : "PUT";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        setIsModalOpen(false);
        fetchDocuments(pagination.page);
      } else {
        alert(data.message || "Error saving document");
      }
    } catch (err) {
      alert("Error contacting server");
    }
  };

  const handleDuplicate = async (id: number) => {
    if (!confirm(lang === "ar" ? "هل ترغب في إنشاء نسخة مطابقة مكررة من هذا المستند؟" : "Would you like to duplicate this document?")) return;
    try {
      const res = await fetch(`/api/documents/${id}/copy`, { method: "POST" });
      const data = await res.json();
      if (data.success) {
        alert(getTranslation(lang, "duplicate_success"));
        fetchDocuments(1);
      } else {
        alert(data.message || "Copy failed");
      }
    } catch (err) {
      alert("Error duplicating");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm(getTranslation(lang, "confirm_delete"))) return;
    try {
      const res = await fetch(`/api/documents/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        fetchDocuments(pagination.page);
      } else {
        alert(data.message || "Delete failed");
      }
    } catch (err) {
      alert("Error deleting");
    }
  };

  // Direct CSV Exporter
  const handleExportCSV = () => {
    if (documents.length === 0) return;
    const headers = [
      getTranslation(lang, "tracking_number"),
      getTranslation(lang, "document_number"),
      getTranslation(lang, "invoice_number"),
      getTranslation(lang, "employee_name"),
      getTranslation(lang, "contractor_name"),
      getTranslation(lang, "company_name"),
      getTranslation(lang, "department"),
      getTranslation(lang, "document_type"),
      getTranslation(lang, "date_received"),
      getTranslation(lang, "status"),
      getTranslation(lang, "revision"),
      getTranslation(lang, "description")
    ];

    const rows = documents.map(doc => [
      doc.tracking_number,
      doc.document_number || "",
      doc.invoice_number || "",
      doc.employee_name || "",
      doc.contractor_name || "",
      doc.company_name || "",
      doc.department || "",
      doc.document_type || "",
      doc.date_received || "",
      doc.status,
      doc.revision || "",
      doc.description || ""
    ]);

    let csvContent = "data:text/csv;charset=utf-8,\uFEFF"; // Include BOM for proper Excel Arabic rendering
    csvContent += [headers.join(","), ...rows.map(e => e.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = window.document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `docuflow_export_${Date.now()}.csv`);
    window.document.body.appendChild(link);
    link.click();
    window.document.body.removeChild(link);
  };

  // Print directly
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Title & Action Buttons */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 dark:border-slate-800/80 pb-5">
        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-500" />
            <span>{getTranslation(lang, "documents")}</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {lang === "ar" ? "قائمة جميع المستندات والفواتير وطلبات الصرف في المشروع" : "Management grid of all oil sector and contractor invoices"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
          <button
            onClick={handlePrint}
            className="flex-1 sm:flex-none justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs px-3.5 py-2 rounded-xl font-medium cursor-pointer transition-colors flex items-center gap-2"
          >
            <Printer className="w-4 h-4 text-slate-400" />
            <span>{getTranslation(lang, "print")}</span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex-1 sm:flex-none justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs px-3.5 py-2 rounded-xl font-medium cursor-pointer transition-colors flex items-center gap-2"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
            <span>{getTranslation(lang, "export_excel")}</span>
          </button>

          {currentUser.permissions.create && (
            <button
              onClick={openAddModal}
              className="flex-1 sm:flex-none justify-center bg-blue-600 hover:bg-blue-700 text-white text-xs px-4 py-2 rounded-xl font-medium cursor-pointer transition-colors flex items-center gap-1.5 shadow-sm shadow-blue-500/10"
            >
              <Plus className="w-4.5 h-4.5" />
              <span>{getTranslation(lang, "add_doc")}</span>
            </button>
          )}
        </div>
      </div>

      {/* Instant Search Bar & Filter Toggle */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className={`absolute inset-y-0 ${isRTL ? "right-3" : "left-3"} flex items-center pointer-events-none text-slate-400`}>
              <Search className="w-4.5 h-4.5" />
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={getTranslation(lang, "search_placeholder")}
              className={`w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl py-2.5 ${isRTL ? "pr-10 pl-4" : "pl-10 pr-4"} text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 dark:text-white placeholder-slate-400 dark:placeholder-slate-600`}
            />
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2.5 border rounded-xl text-xs font-semibold cursor-pointer flex items-center gap-2 transition-all ${
                showFilters
                  ? "bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900 text-blue-600 dark:text-blue-400"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
              }`}
            >
              <Filter className="w-4 h-4" />
              <span>{getTranslation(lang, "filters")}</span>
            </button>

            <button
              onClick={handleResetFilters}
              className="px-3 py-2.5 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
            >
              {getTranslation(lang, "clear_filters")}
            </button>
          </div>
        </div>

        {/* Filter Dropdowns Panel */}
        {showFilters && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/60 fade-in text-xs">
            <div>
              <label className="block text-slate-500 dark:text-slate-400 font-semibold mb-1">
                {getTranslation(lang, "company_name")}
              </label>
              <select
                value={selectedCompany}
                onChange={(e) => setSelectedCompany(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 focus:outline-none text-xs dark:text-white"
              >
                <option value="">{isRTL ? "الكل" : "All"}</option>
                {COMPANYS.map((c, idx) => (
                  <option key={idx} value={c}>{c}</option>
                ))}
                {filterValues.companies.filter(c => !COMPANYS.includes(c)).map((c, idx) => (
                  <option key={idx} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-500 dark:text-slate-400 font-semibold mb-1">
                {getTranslation(lang, "contractor_name")}
              </label>
              <select
                value={selectedContractor}
                onChange={(e) => setSelectedContractor(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 focus:outline-none text-xs dark:text-white"
              >
                <option value="">{isRTL ? "الكل" : "All"}</option>
                {filterValues.contractors.map((c, idx) => (
                  <option key={idx} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-500 dark:text-slate-400 font-semibold mb-1">
                {getTranslation(lang, "status")}
              </label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 focus:outline-none text-xs dark:text-white"
              >
                <option value="">{isRTL ? "الكل" : "All"}</option>
                {STATUSES.map((s, idx) => (
                  <option key={idx} value={s}>{getStatusLabel(lang, s)}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-500 dark:text-slate-400 font-semibold mb-1">
                {getTranslation(lang, "department")}
              </label>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 focus:outline-none text-xs dark:text-white"
              >
                <option value="">{isRTL ? "الكل" : "All"}</option>
                {DEPARTMENTS.map((d, idx) => (
                  <option key={idx} value={d}>{d}</option>
                ))}
                {filterValues.departments.filter(d => !DEPARTMENTS.includes(d)).map((d, idx) => (
                  <option key={idx} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-500 dark:text-slate-400 font-semibold mb-1">
                {getTranslation(lang, "employee_name")}
              </label>
              <select
                value={selectedEmployee}
                onChange={(e) => setSelectedEmployee(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 focus:outline-none text-xs dark:text-white"
              >
                <option value="">{isRTL ? "الكل" : "All"}</option>
                {filterValues.employees.map((emp, idx) => (
                  <option key={idx} value={emp}>{emp}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-500 dark:text-slate-400 font-semibold mb-1">
                {isRTL ? "تاريخ الاستلام من" : "Received Date From"}
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 focus:outline-none text-xs dark:text-white"
              />
            </div>

            <div>
              <label className="block text-slate-500 dark:text-slate-400 font-semibold mb-1">
                {isRTL ? "إلى تاريخ" : "To Date"}
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2 focus:outline-none text-xs dark:text-white"
              />
            </div>
          </div>
        )}
      </div>

      {/* Main Grid Card list */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-slate-400">
          <svg className="animate-spin h-6 w-6 text-blue-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-xs font-medium">{getTranslation(lang, "loading")}</span>
        </div>
      ) : documents.length > 0 ? (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table id="documents-table" className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800/80 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                    <th className="px-6 py-4 text-center">{getTranslation(lang, "tracking_number")}</th>
                    <th className="px-5 py-4">{getTranslation(lang, "document_number")} / {getTranslation(lang, "invoice_number")}</th>
                    <th className="px-5 py-4">{getTranslation(lang, "company_name")}</th>
                    <th className="px-5 py-4">{getTranslation(lang, "contractor_name")}</th>
                    <th className="px-5 py-4">{getTranslation(lang, "department")}</th>
                    <th className="px-5 py-4">{getTranslation(lang, "date_received")}</th>
                    <th className="px-5 py-4 text-center">{getTranslation(lang, "status")}</th>
                    <th className="px-5 py-4 text-center">{getTranslation(lang, "revision")}</th>
                    <th className="px-6 py-4 text-center print:hidden">{getTranslation(lang, "actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/40 text-slate-700 dark:text-slate-300">
                  {documents.map((doc) => (
                    <tr
                      key={doc.id}
                      className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors font-medium"
                    >
                      {/* Tracking ID with stylish label */}
                      <td className="px-6 py-4 font-bold text-slate-950 dark:text-white font-mono text-center">
                        <button
                          onClick={() => onViewDetail(doc.id)}
                          className="hover:text-blue-600 hover:underline cursor-pointer"
                        >
                          {doc.tracking_number}
                        </button>
                      </td>

                      {/* Doc & Invoice Numbers */}
                      <td className="px-5 py-4 space-y-1">
                        <div className="font-bold text-slate-900 dark:text-slate-100">{doc.document_type || "N/A"}</div>
                        <div className="flex gap-3 text-[10px] text-slate-400 dark:text-slate-500 font-mono">
                          {doc.document_number && <span>Doc: {doc.document_number}</span>}
                          {doc.invoice_number && <span className="text-amber-600 dark:text-amber-500">Inv: {doc.invoice_number}</span>}
                        </div>
                      </td>

                      {/* Company */}
                      <td className="px-5 py-4 truncate max-w-[160px] text-slate-900 dark:text-slate-300">{doc.company_name || "-"}</td>

                      {/* Contractor */}
                      <td className="px-5 py-4 truncate max-w-[160px] text-slate-500 dark:text-slate-400">{doc.contractor_name || "-"}</td>

                      {/* Department */}
                      <td className="px-5 py-4 truncate max-w-[150px] text-slate-500 dark:text-slate-400">{doc.department?.split("|")[0]}</td>

                      {/* Received Date */}
                      <td className="px-5 py-4 text-slate-500 dark:text-slate-400 font-mono">{doc.date_received || "-"}</td>

                      {/* Status Badge */}
                      <td className="px-5 py-4 text-center">
                        <span className={`inline-flex px-2.5 py-1 text-[11px] font-bold rounded-lg border ${getStatusColor(doc.status)}`}>
                          {getStatusLabel(lang, doc.status)}
                        </span>
                      </td>

                      {/* Revision */}
                      <td className="px-5 py-4 text-center font-mono text-slate-500">{doc.revision}</td>

                      {/* Action buttons */}
                      <td className="px-6 py-4 text-center print:hidden">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => onViewDetail(doc.id)}
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg cursor-pointer"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {currentUser.permissions.edit && (
                            <button
                              onClick={() => openEditModal(doc)}
                              className="p-1.5 hover:bg-blue-50 dark:hover:bg-blue-950/20 text-blue-500 hover:text-blue-700 rounded-lg cursor-pointer"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                          )}

                          {currentUser.permissions.create && (
                            <button
                              onClick={() => handleDuplicate(doc.id)}
                              className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 rounded-lg cursor-pointer"
                            >
                              <Copy className="w-4 h-4" />
                            </button>
                          )}

                          {currentUser.permissions.delete && (
                            <button
                              onClick={() => handleDelete(doc.id)}
                              className="p-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/20 text-rose-500 hover:text-rose-700 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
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
                ? `عرض ${documents.length} من إجمالي ${pagination.total} مستند`
                : `Showing ${documents.length} of ${pagination.total} items`}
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
        <div className="text-center py-20 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm space-y-3">
          <FileText className="w-12 h-12 text-slate-300 mx-auto" />
          <p className="text-slate-400 text-sm font-semibold">
            {lang === "ar" ? "لا توجد مستندات تطابق معايير البحث الخاصة بك" : "No documents match your filtering criteria"}
          </p>
        </div>
      )}

      {/* Insert / Edit Modal */}
      {isModalOpen && (
        <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs ${isRTL ? "rtl" : "ltr"}`}>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl w-full max-w-4xl shadow-2xl relative max-h-[90vh] overflow-y-auto flex flex-col">
            {/* Header */}
            <div className="flex justify-between items-center px-6 py-4 border-b border-slate-100 dark:border-slate-800/60">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {modalMode === "add" ? getTranslation(lang, "add_doc") : getTranslation(lang, "edit_doc")}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveDocument} className="p-6 space-y-6 flex-1 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {/* Document Type select */}
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "document_type")} *
                  </label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-semibold"
                  >
                    <option value="">{isRTL ? "-- اختر نوع السند --" : "-- Choose Document Type --"}</option>
                    {DOCUMENT_TYPES.map((t, idx) => (
                      <option key={idx} value={t}>{t}</option>
                    ))}
                  </select>
                </div>

                {/* Doc Number */}
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "document_number")}
                  </label>
                  <input
                    type="text"
                    value={docNum}
                    onChange={(e) => setDocNum(e.target.value)}
                    placeholder="e.g. DOC-9098"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-medium"
                  />
                </div>

                {/* Invoice Number */}
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "invoice_number")}
                  </label>
                  <input
                    type="text"
                    value={invoiceNum}
                    onChange={(e) => setInvoiceNum(e.target.value)}
                    placeholder="e.g. INV-2026-003"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-medium"
                  />
                </div>

                {/* Company Name */}
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "company_name")}
                  </label>
                  <select
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-medium"
                  >
                    <option value="">{isRTL ? "اختر الشركة" : "Select Owner"}</option>
                    {COMPANYS.map((c, idx) => (
                      <option key={idx} value={c}>{c}</option>
                    ))}
                  </select>
                </div>

                {/* Contractor Name */}
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "contractor_name")}
                  </label>
                  <input
                    type="text"
                    value={contractorName}
                    onChange={(e) => setContractorName(e.target.value)}
                    placeholder="e.g. Arab Contractors"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-medium"
                  />
                </div>

                {/* Department */}
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "department")}
                  </label>
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-medium"
                  >
                    <option value="">{isRTL ? "اختر الإدارة" : "Select Department"}</option>
                    {DEPARTMENTS.map((d, idx) => (
                      <option key={idx} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                {/* Date Received */}
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "date_received")}
                  </label>
                  <input
                    type="date"
                    value={dateReceived}
                    onChange={(e) => setDateReceived(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-mono"
                  />
                </div>

                {/* Date Sent */}
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "date_sent")}
                  </label>
                  <input
                    type="date"
                    value={dateSent}
                    onChange={(e) => setDateSent(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-mono"
                  />
                </div>

                {/* Revision */}
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "revision")}
                  </label>
                  <input
                    type="text"
                    value={revision}
                    onChange={(e) => setRevision(e.target.value)}
                    placeholder="e.g. Rev 0, Rev A"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-mono font-medium"
                  />
                </div>

                {/* Status selector */}
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "status")}
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-semibold"
                  >
                    {STATUSES.map((s, idx) => (
                      <option key={idx} value={s}>{getStatusLabel(lang, s)}</option>
                    ))}
                  </select>
                </div>

                {/* Employee Name (Disabled auto-lock to current editing/creating) */}
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                    {getTranslation(lang, "employee_name")}
                  </label>
                  <input
                    type="text"
                    value={employeeName}
                    onChange={(e) => setEmployeeName(e.target.value)}
                    placeholder="Employee name"
                    className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-medium"
                  />
                </div>
              </div>

              {/* Description field */}
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                  {getTranslation(lang, "description")}
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-medium"
                />
              </div>

              {/* Notes field */}
              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1.5">
                  {getTranslation(lang, "notes")}
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={2}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 focus:outline-none dark:text-white font-medium"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/60">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-semibold cursor-pointer transition-colors"
                >
                  {getTranslation(lang, "cancel")}
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold cursor-pointer transition-colors"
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
