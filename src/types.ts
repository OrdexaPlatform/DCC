export interface UserPermissions {
  create: boolean;
  edit: boolean;
  delete: boolean;
  users: boolean;
  settings: boolean;
  backup: boolean;
}

export interface User {
  id: number;
  username: string;
  full_name: string;
  role: "admin" | "editor" | "viewer";
  is_active: number; // 1 = active, 0 = suspended
  permissions: UserPermissions;
}

export interface DocumentFile {
  id: number;
  document_id: number;
  filename: string;
  original_name: string;
  filepath: string;
  file_size: number;
  uploaded_at: string;
}

export interface TimelineEntry {
  id: number;
  document_id: number;
  user_id: number | null;
  username: string | null;
  action_type: "create" | "update" | "status_change" | "upload_file" | "delete_file" | "copy";
  details: string;
  timestamp: string;
}

export interface ActivityLogEntry {
  id: number;
  user_id: number | null;
  username: string | null;
  action_type: string;
  ip_address: string;
  details: string;
  timestamp: string;
}

export interface Document {
  id: number;
  tracking_number: string;
  document_number: string;
  invoice_number: string;
  employee_name: string;
  contractor_name: string;
  company_name: string;
  department: string;
  document_type: string;
  date_received: string;
  date_sent: string;
  status: "New" | "Pending" | "Received" | "Under Review" | "Returned" | "Approved" | "Rejected" | "Sent to Finance" | "Paid" | "Closed";
  revision: string;
  description: string;
  notes: string;
  created_at: string;
  updated_at: string;
  files?: DocumentFile[];
  timeline?: TimelineEntry[];
}

export interface SystemSettings {
  system_name: string;
  company_name: string;
  logo_url: string;
  primary_color: string;
  accent_color: string;
  allow_public_register: string;
}

export type AppLanguage = "ar" | "en";
export type AppTheme = "light" | "dark";
