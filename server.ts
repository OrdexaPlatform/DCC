import express from "express";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import sqlite3 from "sqlite3";
import { open, Database } from "sqlite";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import multer from "multer";
import { createServer as createViteServer } from "vite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "docu-flow-secret-key-oil-contracting";
const DB_FILE = "./database.sqlite";
const UPLOADS_DIR = "./uploads";

// Ensure upload directory exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Custom simple cookie parser helper
function getCookie(req: express.Request, name: string): string | null {
  const cookies = req.headers.cookie?.split(";") || [];
  for (const cookie of cookies) {
    const [key, val] = cookie.trim().split("=");
    if (key === name) return decodeURIComponent(val);
  }
  return null;
}

// Main App Start function
async function startServer() {
  const app = express();

  // Support large backup payloads (e.g., base64 uploads)
  app.use(express.json({ limit: "100mb" }));
  app.use(express.urlencoded({ limit: "100mb", extended: true }));

  // Initialize SQLite Database
  console.log("Initializing SQLite Database...");
  const db: Database = await open({
    filename: DB_FILE,
    driver: sqlite3.Database,
  });

  // Enable foreign keys
  await db.run("PRAGMA foreign_keys = ON;");

  // Create tables if they do not exist
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL,
      is_active INTEGER DEFAULT 1,
      permissions TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      tracking_number TEXT UNIQUE NOT NULL,
      document_number TEXT,
      invoice_number TEXT,
      employee_name TEXT,
      contractor_name TEXT,
      company_name TEXT,
      department TEXT,
      document_type TEXT,
      date_received TEXT,
      date_sent TEXT,
      status TEXT NOT NULL,
      revision TEXT,
      description TEXT,
      notes TEXT,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      document_id INTEGER NOT NULL,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      filepath TEXT NOT NULL,
      file_size INTEGER NOT NULL,
      uploaded_at TEXT NOT NULL,
      FOREIGN KEY (document_id) REFERENCES documents (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS timeline (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      document_id INTEGER NOT NULL,
      user_id INTEGER,
      username TEXT,
      action_type TEXT NOT NULL,
      details TEXT NOT NULL,
      timestamp TEXT NOT NULL,
      FOREIGN KEY (document_id) REFERENCES documents (id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS activity_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      username TEXT,
      action_type TEXT NOT NULL,
      ip_address TEXT,
      details TEXT NOT NULL,
      timestamp TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  // Seed default admin user if none exists
  const adminExists = await db.get("SELECT id FROM users WHERE username = 'admin'");
  if (!adminExists) {
    const defaultPasswordHash = bcrypt.hashSync("admin123", 10);
    const defaultPermissions = JSON.stringify({
      create: true,
      edit: true,
      delete: true,
      users: true,
      settings: true,
      backup: true
    });
    await db.run(
      "INSERT INTO users (username, password_hash, full_name, role, is_active, permissions) VALUES (?, ?, ?, ?, ?, ?)",
      ["admin", defaultPasswordHash, "المدير العام (Admin)", "admin", 1, defaultPermissions]
    );
    console.log("Default Admin User seeded successfully: admin / admin123");
  }

  // Seed default settings if none exist
  const defaultSettings = [
    { key: "system_name", value: "نظام إدارة المستندات والفواتير | DocuFlow" },
    { key: "company_name", value: "الشركة الوطنية للبترول والمقاولات" },
    { key: "logo_url", value: "" },
    { key: "primary_color", value: "#0284c7" },
    { key: "accent_color", value: "#f59e0b" },
    { key: "allow_public_register", value: "0" }
  ];

  for (const setting of defaultSettings) {
    const exists = await db.get("SELECT key FROM settings WHERE key = ?", [setting.key]);
    if (!exists) {
      await db.run("INSERT INTO settings (key, value) VALUES (?, ?)", [setting.key, setting.value]);
    }
  }

  // Helper function to log activity
  async function logActivity(userId: number | null, username: string | null, actionType: string, ip: string | null, details: string) {
    const timestamp = new Date().toISOString();
    await db.run(
      "INSERT INTO activity_log (user_id, username, action_type, ip_address, details, timestamp) VALUES (?, ?, ?, ?, ?, ?)",
      [userId, username, actionType, ip || "127.0.0.1", details, timestamp]
    );
  }

  // Authentication Middleware
  const authenticateToken = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    try {
      const token = getCookie(req, "token") || req.headers.authorization?.split(" ")[1];
      if (!token) {
        res.status(401).json({ success: false, message: "غير مصرح: يرجى تسجيل الدخول أولاً" });
        return;
      }

      const decoded: any = jwt.verify(token, JWT_SECRET);
      const user = await db.get("SELECT id, username, full_name, role, is_active, permissions FROM users WHERE id = ?", [decoded.id]);

      if (!user) {
        res.status(401).json({ success: false, message: "المستخدم غير موجود" });
        return;
      }

      if (user.is_active === 0) {
        res.status(403).json({ success: false, message: "تم إيقاف هذا الحساب، يرجى التواصل مع المدير" });
        return;
      }

      req.user = {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        role: user.role,
        permissions: JSON.parse(user.permissions)
      };
      next();
    } catch (err) {
      res.status(401).json({ success: false, message: "انتهت الجلسة أو الرمز غير صالح" });
    }
  };

  // Configure Multer for File Uploads
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, UPLOADS_DIR);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
      // Clean filename from non-ascii characters to avoid encoding issues
      const cleanOriginalName = file.originalname.replace(/[^\w.-]/g, "_");
      cb(null, uniqueSuffix + "-" + cleanOriginalName);
    },
  });
  const upload = multer({
    storage,
    limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB max file size
  });

  // Serve uploads folder statically
  app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

  // ==========================================
  // AUTHENTICATION ENDPOINTS
  // ==========================================

  // Login
  app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      res.status(400).json({ success: false, message: "يرجى إدخال اسم المستخدم وكلمة المرور" });
      return;
    }

    try {
      const user = await db.get("SELECT * FROM users WHERE username = ?", [username.trim()]);
      if (!user) {
        res.status(401).json({ success: false, message: "اسم المستخدم أو كلمة المرور غير صحيحة" });
        return;
      }

      if (user.is_active === 0) {
        res.status(403).json({ success: false, message: "هذا الحساب معطل حالياً" });
        return;
      }

      const match = bcrypt.compareSync(password, user.password_hash);
      if (!match) {
        res.status(401).json({ success: false, message: "اسم المستخدم أو كلمة المرور غير صحيحة" });
        return;
      }

      // Sign JWT
      const token = jwt.sign({ id: user.id, username: user.username, role: user.role }, JWT_SECRET, { expiresIn: "1d" });

      // Set cookie
      res.setHeader(
        "Set-Cookie",
        `token=${token}; HttpOnly; Path=/; Max-Age=86400; SameSite=Strict; Secure=${process.env.NODE_ENV === "production"}`
      );

      const parsedPermissions = JSON.parse(user.permissions);
      await logActivity(user.id, user.username, "login", req.ip, "تم تسجيل الدخول بنجاح");

      res.json({
        success: true,
        message: "تم تسجيل الدخول بنجاح",
        user: {
          id: user.id,
          username: user.username,
          full_name: user.full_name,
          role: user.role,
          permissions: parsedPermissions,
        },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // Logout
  app.post("/api/auth/logout", authenticateToken, async (req, res) => {
    await logActivity(req.user.id, req.user.username, "logout", req.ip, "تم تسجيل الخروج");
    res.setHeader("Set-Cookie", "token=; HttpOnly; Path=/; Max-Age=0; SameSite=Strict");
    res.json({ success: true, message: "تم تسجيل الخروج بنجاح" });
  });

  // Get current user details
  app.get("/api/auth/me", authenticateToken, (req, res) => {
    res.json({ success: true, user: req.user });
  });

  // Change Password
  app.post("/api/auth/change-password", authenticateToken, async (req, res) => {
    const { oldPassword, newPassword } = req.body;
    if (!oldPassword || !newPassword) {
      res.status(400).json({ success: false, message: "الحقول المطلوبة مفقودة" });
      return;
    }

    try {
      const user = await db.get("SELECT password_hash FROM users WHERE id = ?", [req.user.id]);
      const match = bcrypt.compareSync(oldPassword, user.password_hash);
      if (!match) {
        res.status(400).json({ success: false, message: "كلمة المرور الحالية غير صحيحة" });
        return;
      }

      const newHash = bcrypt.hashSync(newPassword, 10);
      await db.run("UPDATE users SET password_hash = ? WHERE id = ?", [newHash, req.user.id]);
      await logActivity(req.user.id, req.user.username, "update", req.ip, "تم تغيير كلمة المرور للمستخدم");

      res.json({ success: true, message: "تم تعديل كلمة المرور بنجاح" });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // ==========================================
  // USER MANAGEMENT ENDPOINTS
  // ==========================================

  // Get all users
  app.get("/api/users", authenticateToken, async (req, res) => {
    if (req.user.role !== "admin" && !req.user.permissions.users) {
      res.status(403).json({ success: false, message: "ليس لديك صلاحية لإدارة المستخدمين" });
      return;
    }

    try {
      const rows = await db.all("SELECT id, username, full_name, role, is_active, permissions FROM users ORDER BY id ASC");
      const users = rows.map((u) => ({
        ...u,
        permissions: JSON.parse(u.permissions),
      }));
      res.json({ success: true, users });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // Create User
  app.post("/api/users", authenticateToken, async (req, res) => {
    if (req.user.role !== "admin" && !req.user.permissions.users) {
      res.status(403).json({ success: false, message: "ليس لديك صلاحية لإدارة المستخدمين" });
      return;
    }

    const { username, password, fullName, role, permissions } = req.body;
    if (!username || !password || !fullName || !role) {
      res.status(400).json({ success: false, message: "يرجى تعبئة جميع الحقول المطلوبة" });
      return;
    }

    try {
      const exists = await db.get("SELECT id FROM users WHERE username = ?", [username.trim()]);
      if (exists) {
        res.status(400).json({ success: false, message: "اسم المستخدم هذا موجود مسبقاً" });
        return;
      }

      const hash = bcrypt.hashSync(password, 10);
      const permString = JSON.stringify(permissions || { create: true, edit: false, delete: false, users: false, settings: false, backup: false });

      const result = await db.run(
        "INSERT INTO users (username, password_hash, full_name, role, is_active, permissions) VALUES (?, ?, ?, ?, 1, ?)",
        [username.trim().toLowerCase(), hash, fullName.trim(), role, permString]
      );

      await logActivity(req.user.id, req.user.username, "create", req.ip, `تم إنشاء مستخدم جديد: ${username}`);
      res.json({ success: true, message: "تم إنشاء المستخدم بنجاح", userId: result.lastID });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // Update User
  app.put("/api/users/:id", authenticateToken, async (req, res) => {
    if (req.user.role !== "admin" && !req.user.permissions.users) {
      res.status(403).json({ success: false, message: "ليس لديك صلاحية لإدارة المستخدمين" });
      return;
    }

    const userId = parseInt(req.params.id, 10);
    const { fullName, role, isActive, permissions, password } = req.body;

    try {
      const targetUser = await db.get("SELECT username, role FROM users WHERE id = ?", [userId]);
      if (!targetUser) {
        res.status(404).json({ success: false, message: "المستخدم غير موجود" });
        return;
      }

      // Protect against editing yourself to suspend or de-admin yourself
      if (userId === req.user.id) {
        if (isActive === 0) {
          res.status(400).json({ success: false, message: "لا يمكنك إيقاف حسابك الخاص" });
          return;
        }
        if (role !== "admin" && req.user.role === "admin") {
          res.status(400).json({ success: false, message: "لا يمكنك سحب صلاحيات الأدمن من نفسك" });
          return;
        }
      }

      const permString = JSON.stringify(permissions);

      if (password && password.trim().length > 0) {
        const hash = bcrypt.hashSync(password, 10);
        await db.run(
          "UPDATE users SET full_name = ?, role = ?, is_active = ?, permissions = ?, password_hash = ? WHERE id = ?",
          [fullName, role, isActive, permString, hash, userId]
        );
      } else {
        await db.run(
          "UPDATE users SET full_name = ?, role = ?, is_active = ?, permissions = ? WHERE id = ?",
          [fullName, role, isActive, permString, userId]
        );
      }

      await logActivity(req.user.id, req.user.username, "update", req.ip, `تم تعديل بيانات المستخدم: ${targetUser.username}`);
      res.json({ success: true, message: "تم تحديث بيانات المستخدم بنجاح" });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // Delete User
  app.delete("/api/users/:id", authenticateToken, async (req, res) => {
    if (req.user.role !== "admin" && !req.user.permissions.users) {
      res.status(403).json({ success: false, message: "ليس لديك صلاحية لإدارة المستخدمين" });
      return;
    }

    const userId = parseInt(req.params.id, 10);
    if (userId === req.user.id) {
      res.status(400).json({ success: false, message: "لا يمكنك حذف حسابك الخاص" });
      return;
    }

    try {
      const targetUser = await db.get("SELECT username FROM users WHERE id = ?", [userId]);
      if (!targetUser) {
        res.status(404).json({ success: false, message: "المستخدم غير موجود" });
        return;
      }

      await db.run("DELETE FROM users WHERE id = ?", [userId]);
      await logActivity(req.user.id, req.user.username, "delete", req.ip, `تم حذف المستخدم: ${targetUser.username}`);
      res.json({ success: true, message: "تم حذف المستخدم بنجاح" });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // ==========================================
  // DOCUMENTS ENDPOINTS
  // ==========================================

  // Tracking Number Generator
  async function generateTrackingNumber() {
    const currentYear = new Date().getFullYear();
    const row = await db.get("SELECT tracking_number FROM documents WHERE tracking_number LIKE ? ORDER BY id DESC LIMIT 1", [`OP-${currentYear}-%`]);

    let nextSeq = 1;
    if (row) {
      const parts = row.tracking_number.split("-");
      const lastSeq = parseInt(parts[2], 10);
      if (!isNaN(lastSeq)) {
        nextSeq = lastSeq + 1;
      }
    }

    const seqStr = String(nextSeq).padStart(6, "0");
    return `OP-${currentYear}-${seqStr}`;
  }

  // Get all documents (with search, pagination, filter)
  app.get("/api/documents", authenticateToken, async (req, res) => {
    const { search, company, contractor, status, department, employee, startDate, endDate, page = 1, limit = 15 } = req.query;

    const offset = (Number(page) - 1) * Number(limit);
    let query = "SELECT * FROM documents WHERE 1=1";
    const params: any[] = [];

    // Search filter across fields
    if (search && String(search).trim() !== "") {
      const searchPattern = `%${String(search).trim()}%`;
      query += ` AND (
        tracking_number LIKE ? OR 
        document_number LIKE ? OR 
        invoice_number LIKE ? OR 
        employee_name LIKE ? OR 
        company_name LIKE ? OR 
        contractor_name LIKE ? OR 
        department LIKE ? OR 
        description LIKE ? OR
        status LIKE ?
      )`;
      for (let i = 0; i < 9; i++) {
        params.push(searchPattern);
      }
    }

    // Direct filters
    if (company) {
      query += " AND company_name = ?";
      params.push(company);
    }
    if (contractor) {
      query += " AND contractor_name = ?";
      params.push(contractor);
    }
    if (status) {
      query += " AND status = ?";
      params.push(status);
    }
    if (department) {
      query += " AND department = ?";
      params.push(department);
    }
    if (employee) {
      query += " AND employee_name = ?";
      params.push(employee);
    }
    if (startDate) {
      query += " AND date_received >= ?";
      params.push(startDate);
    }
    if (endDate) {
      query += " AND date_received <= ?";
      params.push(endDate);
    }

    try {
      // Get count
      const countQuery = query.replace("SELECT *", "SELECT COUNT(*) as count");
      const totalCountRow = await db.get(countQuery, params);
      const total = totalCountRow ? totalCountRow.count : 0;

      // Get records
      query += " ORDER BY id DESC LIMIT ? OFFSET ?";
      params.push(Number(limit), offset);

      const rows = await db.all(query, params);

      // Populate file lists
      const documents = [];
      for (const doc of rows) {
        const files = await db.all("SELECT id, filename, original_name, file_size, uploaded_at FROM files WHERE document_id = ?", [doc.id]);
        documents.push({ ...doc, files });
      }

      // Unique values for filter dropdowns
      const filterValues = {
        companies: (await db.all("SELECT DISTINCT company_name FROM documents WHERE company_name IS NOT NULL AND company_name != ''")).map(r => r.company_name),
        contractors: (await db.all("SELECT DISTINCT contractor_name FROM documents WHERE contractor_name IS NOT NULL AND contractor_name != ''")).map(r => r.contractor_name),
        departments: (await db.all("SELECT DISTINCT department FROM documents WHERE department IS NOT NULL AND department != ''")).map(r => r.department),
        employees: (await db.all("SELECT DISTINCT employee_name FROM documents WHERE employee_name IS NOT NULL AND employee_name != ''")).map(r => r.employee_name),
      };

      res.json({
        success: true,
        documents,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / Number(limit))
        },
        filterValues
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // Get single document detail (with files & timeline)
  app.get("/api/documents/:id", authenticateToken, async (req, res) => {
    const docId = parseInt(req.params.id, 10);
    try {
      const doc = await db.get("SELECT * FROM documents WHERE id = ?", [docId]);
      if (!doc) {
        res.status(404).json({ success: false, message: "المستند غير موجود" });
        return;
      }

      const files = await db.all("SELECT id, filename, original_name, filepath, file_size, uploaded_at FROM files WHERE document_id = ?", [docId]);
      const timeline = await db.all("SELECT * FROM timeline WHERE document_id = ? ORDER BY id DESC", [docId]);

      res.json({ success: true, document: { ...doc, files, timeline } });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // Create Document
  app.post("/api/documents", authenticateToken, async (req, res) => {
    if (!req.user.permissions.create) {
      res.status(403).json({ success: false, message: "ليس لديك صلاحية لإضافة مستندات" });
      return;
    }

    const {
      document_number,
      invoice_number,
      employee_name,
      contractor_name,
      company_name,
      department,
      document_type,
      date_received,
      date_sent,
      status = "New",
      revision = "Rev 0",
      description,
      notes
    } = req.body;

    try {
      const tracking_number = await generateTrackingNumber();
      const now = new Date().toISOString();

      const result = await db.run(
        `INSERT INTO documents (
          tracking_number, document_number, invoice_number, employee_name, contractor_name, 
          company_name, department, document_type, date_received, date_sent, 
          status, revision, description, notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          tracking_number,
          document_number || "",
          invoice_number || "",
          employee_name || "",
          contractor_name || "",
          company_name || "",
          department || "",
          document_type || "",
          date_received || new Date().toISOString().split("T")[0],
          date_sent || "",
          status,
          revision,
          description || "",
          notes || "",
          now,
          now
        ]
      );

      const newDocId = result.lastID;

      // Add timeline entry
      await db.run(
        "INSERT INTO timeline (document_id, user_id, username, action_type, details, timestamp) VALUES (?, ?, ?, ?, ?, ?)",
        [
          newDocId,
          req.user.id,
          req.user.username,
          "create",
          `تم إنشاء المستند برقم التتبع ${tracking_number} والـ Revision الأولي ${revision}`,
          now
        ]
      );

      // Log general activity
      await logActivity(req.user.id, req.user.username, "create", req.ip, `تم إضافة مستند جديد برقم تتبع: ${tracking_number}`);

      res.json({ success: true, message: "تم إضافة المستند بنجاح", id: newDocId, tracking_number });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // Edit/Update Document
  app.put("/api/documents/:id", authenticateToken, async (req, res) => {
    if (!req.user.permissions.edit) {
      res.status(403).json({ success: false, message: "ليس لديك صلاحية لتعديل المستندات" });
      return;
    }

    const docId = parseInt(req.params.id, 10);
    const {
      document_number,
      invoice_number,
      employee_name,
      contractor_name,
      company_name,
      department,
      document_type,
      date_received,
      date_sent,
      status,
      revision,
      description,
      notes
    } = req.body;

    try {
      const oldDoc = await db.get("SELECT * FROM documents WHERE id = ?", [docId]);
      if (!oldDoc) {
        res.status(404).json({ success: false, message: "المستند غير موجود" });
        return;
      }

      const now = new Date().toISOString();

      await db.run(
        `UPDATE documents SET 
          document_number = ?, invoice_number = ?, employee_name = ?, contractor_name = ?, 
          company_name = ?, department = ?, document_type = ?, date_received = ?, date_sent = ?, 
          status = ?, revision = ?, description = ?, notes = ?, updated_at = ?
        WHERE id = ?`,
        [
          document_number,
          invoice_number,
          employee_name,
          contractor_name,
          company_name,
          department,
          document_type,
          date_received,
          date_sent,
          status,
          revision,
          description,
          notes,
          now,
          docId
        ]
      );

      // Build timeline change description
      const changes: string[] = [];
      if (oldDoc.status !== status) {
        changes.push(`تغيير الحالة من (${oldDoc.status}) إلى (${status})`);
        await logActivity(req.user.id, req.user.username, "status_change", req.ip, `تم تغيير حالة المستند ${oldDoc.tracking_number} إلى ${status}`);
      }
      if (oldDoc.revision !== revision) changes.push(`تغيير المراجعة من (${oldDoc.revision}) إلى (${revision})`);
      if (oldDoc.document_number !== document_number) changes.push(`تحديث رقم المستند`);
      if (oldDoc.invoice_number !== invoice_number) changes.push(`تحديث رقم الفاتورة`);
      if (oldDoc.contractor_name !== contractor_name) changes.push(`تحديث اسم المقاول`);
      if (oldDoc.company_name !== company_name) changes.push(`تحديث اسم الشركة`);
      if (oldDoc.department !== department) changes.push(`تحديث الإدارة`);

      const changeLogStr = changes.length > 0 ? changes.join("، ") : "تعديل بيانات المستند العامة";

      await db.run(
        "INSERT INTO timeline (document_id, user_id, username, action_type, details, timestamp) VALUES (?, ?, ?, ?, ?, ?)",
        [
          docId,
          req.user.id,
          req.user.username,
          "update",
          changeLogStr,
          now
        ]
      );

      await logActivity(req.user.id, req.user.username, "update", req.ip, `تم تعديل بيانات المستند ${oldDoc.tracking_number}`);

      res.json({ success: true, message: "تم تعديل المستند بنجاح" });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // Duplicate/Copy Document
  app.post("/api/documents/:id/copy", authenticateToken, async (req, res) => {
    if (!req.user.permissions.create) {
      res.status(403).json({ success: false, message: "ليس لديك صلاحية لإنشاء مستندات" });
      return;
    }

    const docId = parseInt(req.params.id, 10);
    try {
      const source = await db.get("SELECT * FROM documents WHERE id = ?", [docId]);
      if (!source) {
        res.status(404).json({ success: false, message: "المستند المراد نسخه غير موجود" });
        return;
      }

      const tracking_number = await generateTrackingNumber();
      const now = new Date().toISOString();

      const result = await db.run(
        `INSERT INTO documents (
          tracking_number, document_number, invoice_number, employee_name, contractor_name, 
          company_name, department, document_type, date_received, date_sent, 
          status, revision, description, notes, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
        [
          tracking_number,
          source.document_number ? `${source.document_number} - Copy` : "",
          source.invoice_number || "",
          req.user.full_name, // Current employee duplicating
          source.contractor_name || "",
          source.company_name || "",
          source.department || "",
          source.document_type || "",
          new Date().toISOString().split("T")[0], // Date duplicated is today
          "",
          "New", // Reset to New
          "Rev 0", // Reset revision
          source.description || "",
          source.notes || "",
          now,
          now
        ]
      );

      const copyDocId = result.lastID;

      // Add timeline entry for copy
      await db.run(
        "INSERT INTO timeline (document_id, user_id, username, action_type, details, timestamp) VALUES (?, ?, ?, ?, ?, ?)",
        [
          copyDocId,
          req.user.id,
          req.user.username,
          "create",
          `تم إنشاء هذا المستند كنسخة مكررة من المستند ذو الرقم ${source.tracking_number}`,
          now
        ]
      );

      await logActivity(req.user.id, req.user.username, "create", req.ip, `تم نسخ المستند ${source.tracking_number} إلى مستند جديد ${tracking_number}`);

      res.json({ success: true, message: "تم نسخ المستند بنجاح", id: copyDocId, tracking_number });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // Delete Document
  app.delete("/api/documents/:id", authenticateToken, async (req, res) => {
    if (!req.user.permissions.delete) {
      res.status(403).json({ success: false, message: "ليس لديك صلاحية لحذف المستندات" });
      return;
    }

    const docId = parseInt(req.params.id, 10);
    try {
      const doc = await db.get("SELECT tracking_number FROM documents WHERE id = ?", [docId]);
      if (!doc) {
        res.status(404).json({ success: false, message: "المستند غير موجود" });
        return;
      }

      // Find files linked to delete from disk
      const files = await db.all("SELECT filepath FROM files WHERE document_id = ?", [docId]);
      for (const f of files) {
        const fullPath = path.resolve(f.filepath);
        if (fs.existsSync(fullPath)) {
          fs.unlinkSync(fullPath);
        }
      }

      // Delete from database
      await db.run("DELETE FROM documents WHERE id = ?", [docId]);

      await logActivity(req.user.id, req.user.username, "delete", req.ip, `تم حذف المستند ${doc.tracking_number} وجميع ملفاته المرفقة`);
      res.json({ success: true, message: "تم حذف المستند بنجاح" });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // ==========================================
  // FILE ATTACHMENTS ENDPOINTS
  // ==========================================

  // Upload files to document
  app.post("/api/documents/:id/upload", authenticateToken, upload.array("files"), async (req, res) => {
    const docId = parseInt(req.params.id, 10);
    const uploadedFiles = (req.files as Express.Multer.File[]) || [];

    if (uploadedFiles.length === 0) {
      res.status(400).json({ success: false, message: "لم يتم رفع أي ملفات" });
      return;
    }

    try {
      const doc = await db.get("SELECT tracking_number FROM documents WHERE id = ?", [docId]);
      if (!doc) {
        res.status(404).json({ success: false, message: "المستند غير موجود" });
        return;
      }

      const now = new Date().toISOString();
      const insertedFiles = [];

      for (const file of uploadedFiles) {
        const result = await db.run(
          "INSERT INTO files (document_id, filename, original_name, filepath, file_size, uploaded_at) VALUES (?, ?, ?, ?, ?, ?)",
          [docId, file.filename, file.originalname, file.path, file.size, now]
        );

        insertedFiles.push({
          id: result.lastID,
          filename: file.filename,
          original_name: file.originalname,
          file_size: file.size,
          uploaded_at: now
        });

        // Document timeline entry
        await db.run(
          "INSERT INTO timeline (document_id, user_id, username, action_type, details, timestamp) VALUES (?, ?, ?, ?, ?, ?)",
          [
            docId,
            req.user.id,
            req.user.username,
            "upload_file",
            `تم إرفاق ملف جديد: ${file.originalname}`,
            now
          ]
        );

        await logActivity(req.user.id, req.user.username, "upload_file", req.ip, `تم رفع الملف ${file.originalname} للمستند ${doc.tracking_number}`);
      }

      res.json({ success: true, message: "تم رفع الملفات وإرفاقها بالمستند بنجاح", files: insertedFiles });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // Delete single file attachment
  app.delete("/api/files/:id", authenticateToken, async (req, res) => {
    if (!req.user.permissions.edit) {
      res.status(403).json({ success: false, message: "ليس لديك صلاحية لتعديل أو حذف مرفقات المستندات" });
      return;
    }

    const fileId = parseInt(req.params.id, 10);
    try {
      const file = await db.get("SELECT * FROM files WHERE id = ?", [fileId]);
      if (!file) {
        res.status(404).json({ success: false, message: "الملف غير موجود" });
        return;
      }

      const doc = await db.get("SELECT tracking_number FROM documents WHERE id = ?", [file.document_id]);
      const now = new Date().toISOString();

      // Delete from storage disk
      const fullPath = path.resolve(file.filepath);
      if (fs.existsSync(fullPath)) {
        fs.unlinkSync(fullPath);
      }

      // Delete from Database
      await db.run("DELETE FROM files WHERE id = ?", [fileId]);

      // Timeline entry
      await db.run(
        "INSERT INTO timeline (document_id, user_id, username, action_type, details, timestamp) VALUES (?, ?, ?, ?, ?, ?)",
        [
          file.document_id,
          req.user.id,
          req.user.username,
          "delete_file",
          `تم حذف الملف المرفق: ${file.original_name}`,
          now
        ]
      );

      await logActivity(req.user.id, req.user.username, "delete", req.ip, `تم حذف الملف ${file.original_name} من المستند ${doc?.tracking_number || ""}`);

      res.json({ success: true, message: "تم حذف الملف بنجاح" });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // ==========================================
  // DASHBOARD STATS ENDPOINT
  // ==========================================
  app.get("/api/stats", authenticateToken, async (req, res) => {
    try {
      const totalDocsRow = await db.get("SELECT COUNT(*) as count FROM documents");
      const totalUsersRow = await db.get("SELECT COUNT(*) as count FROM users WHERE is_active=1");

      const countByStatus = await db.all("SELECT status, COUNT(*) as count FROM documents GROUP BY status");
      const counts: Record<string, number> = {
        New: 0,
        Pending: 0,
        Received: 0,
        "Under Review": 0,
        Returned: 0,
        Approved: 0,
        Rejected: 0,
        "Sent to Finance": 0,
        Paid: 0,
        Closed: 0
      };

      let totalInvoicesCount = 0;
      countByStatus.forEach((row) => {
        counts[row.status] = row.count;
      });

      // Count actual invoices (documents that have invoice_number values)
      const invoiceDocsRow = await db.get("SELECT COUNT(*) as count FROM documents WHERE invoice_number IS NOT NULL AND invoice_number != ''");
      totalInvoicesCount = invoiceDocsRow ? invoiceDocsRow.count : 0;

      // Recent general activities
      const recentLogs = await db.all("SELECT * FROM activity_log ORDER BY id DESC LIMIT 10");

      // Chart 1: Status Distribution
      const chartStatusData = Object.keys(counts).map((key) => ({
        name: key,
        value: counts[key],
      }));

      // Chart 2: Creation Trend by Department
      const deptCounts = await db.all("SELECT department, COUNT(*) as count FROM documents WHERE department IS NOT NULL AND department != '' GROUP BY department LIMIT 8");
      const chartDeptData = deptCounts.map((row) => ({
        name: row.department,
        documents: row.count,
      }));

      // Chart 3: Monthly trend (simulate for current and past few months based on received dates)
      const monthlyRows = await db.all(`
        SELECT strftime('%Y-%m', date_received) as month, COUNT(*) as count 
        FROM documents 
        WHERE date_received IS NOT NULL AND date_received != '' 
        GROUP BY month 
        ORDER BY month DESC 
        LIMIT 6
      `);
      const chartMonthlyData = monthlyRows.reverse().map((row) => ({
        month: row.month,
        count: row.count
      }));

      res.json({
        success: true,
        stats: {
          totalDocuments: totalDocsRow ? totalDocsRow.count : 0,
          totalInvoices: totalInvoicesCount,
          newDocs: counts.New,
          underReviewDocs: counts["Under Review"],
          sentToFinanceDocs: counts["Sent to Finance"],
          closedDocs: counts.Closed,
          totalUsers: totalUsersRow ? totalUsersRow.count : 0,
        },
        recentLogs,
        charts: {
          statusData: chartStatusData,
          departmentData: chartDeptData,
          monthlyTrend: chartMonthlyData
        }
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // ==========================================
  // SYSTEM SETTINGS ENDPOINTS
  // ==========================================
  app.get("/api/settings", async (req, res) => {
    try {
      const rows = await db.all("SELECT key, value FROM settings");
      const config: Record<string, string> = {};
      rows.forEach((row) => {
        config[row.key] = row.value;
      });
      res.json({ success: true, settings: config });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  app.post("/api/settings", authenticateToken, async (req, res) => {
    if (req.user.role !== "admin" && !req.user.permissions.settings) {
      res.status(403).json({ success: false, message: "ليس لديك صلاحية لتعديل الإعدادات" });
      return;
    }

    const config = req.body;
    try {
      for (const [key, value] of Object.entries(config)) {
        await db.run("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = ?", [key, String(value), String(value)]);
      }

      await logActivity(req.user.id, req.user.username, "update", req.ip, "تم تحديث إعدادات النظام الرئيسية");
      res.json({ success: true, message: "تم حفظ الإعدادات بنجاح" });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // Dedicated upload endpoint for Logo
  app.post("/api/settings/logo", authenticateToken, upload.single("logo"), async (req, res) => {
    if (req.user.role !== "admin" && !req.user.permissions.settings) {
      res.status(403).json({ success: false, message: "ليس لديك صلاحية لتعديل الإعدادات" });
      return;
    }

    if (!req.file) {
      res.status(400).json({ success: false, message: "يرجى اختيار ملف الشعار" });
      return;
    }

    try {
      const logoUrl = `/uploads/${req.file.filename}`;
      await db.run("INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = ?", ["logo_url", logoUrl, logoUrl]);
      await logActivity(req.user.id, req.user.username, "upload_file", req.ip, "تم رفع شعار جديد للنظام");

      res.json({ success: true, logo_url: logoUrl, message: "تم رفع الشعار وتحديثه بنجاح" });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // ==========================================
  // ACTIVITY LOGS ENDPOINT (ReadOnly, No deletion)
  // ==========================================
  app.get("/api/activity-log", authenticateToken, async (req, res) => {
    const { search, limit = 100, page = 1 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);

    let query = "SELECT * FROM activity_log WHERE 1=1";
    const params: any[] = [];

    if (search && String(search).trim() !== "") {
      const searchPattern = `%${String(search).trim()}%`;
      query += " AND (username LIKE ? OR action_type LIKE ? OR details LIKE ?)";
      params.push(searchPattern, searchPattern, searchPattern);
    }

    query += " ORDER BY id DESC LIMIT ? OFFSET ?";
    params.push(Number(limit), offset);

    try {
      const logs = await db.all(query, params);
      const countQuery = query.replace("SELECT *", "SELECT COUNT(*) as count").split("LIMIT")[0];
      const countParams = params.slice(0, params.length - 2);
      const countRow = await db.get(countQuery, countParams);
      const total = countRow ? countRow.count : 0;

      res.json({
        success: true,
        logs,
        pagination: {
          total,
          page: Number(page),
          limit: Number(limit),
          pages: Math.ceil(total / Number(limit))
        }
      });
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // ==========================================
  // BACKUP & RESTORE ENDPOINTS
  // ==========================================

  // Create a Full Self-Contained Backup Payload (JSON with tables + all uploads encoded in Base64)
  app.get("/api/backup", authenticateToken, async (req, res) => {
    if (req.user.role !== "admin" && !req.user.permissions.backup) {
      res.status(403).json({ success: false, message: "ليس لديك صلاحية لعمل نسخة احتياطية" });
      return;
    }

    try {
      // 1. Read all tables
      const tables = ["users", "documents", "files", "timeline", "activity_log", "settings"];
      const dbBackup: Record<string, any[]> = {};

      for (const table of tables) {
        dbBackup[table] = await db.all(`SELECT * FROM ${table}`);
      }

      // 2. Read and Base64 encode all uploaded files
      const backupFiles: Array<{ filename: string; original_name: string; base64: string }> = [];
      const fileRecords = await db.all("SELECT filename, original_name, filepath FROM files");

      // Also check if custom logo file exists
      const logoSetting = await db.get("SELECT value FROM settings WHERE key = 'logo_url'");
      if (logoSetting && logoSetting.value && logoSetting.value.startsWith("/uploads/")) {
        const logoName = logoSetting.value.split("/").pop();
        if (logoName) {
          const logoPath = path.join(UPLOADS_DIR, logoName);
          if (fs.existsSync(logoPath) && !fileRecords.some(f => f.filename === logoName)) {
            fileRecords.push({
              filename: logoName,
              original_name: "logo_uploaded.png",
              filepath: logoPath
            });
          }
        }
      }

      for (const record of fileRecords) {
        const fullPath = path.resolve(record.filepath);
        if (fs.existsSync(fullPath)) {
          const fileBuffer = fs.readFileSync(fullPath);
          backupFiles.push({
            filename: record.filename,
            original_name: record.original_name,
            base64: fileBuffer.toString("base64"),
          });
        }
      }

      const backupPayload = {
        version: "1.0",
        timestamp: new Date().toISOString(),
        database: dbBackup,
        files: backupFiles,
      };

      await logActivity(req.user.id, req.user.username, "backup", req.ip, "تم إنشاء وتصدير نسخة احتياطية كاملة للمشروع");

      res.setHeader("Content-Disposition", `attachment; filename=docuflow_backup_${Date.now()}.json`);
      res.setHeader("Content-Type", "application/json");
      res.send(JSON.stringify(backupPayload, null, 2));
    } catch (err: any) {
      res.status(500).json({ success: false, message: err.message });
    }
  });

  // Restore DB & Upload files from JSON backup payload
  app.post("/api/restore", authenticateToken, async (req, res) => {
    if (req.user.role !== "admin" && !req.user.permissions.backup) {
      res.status(403).json({ success: false, message: "ليس لديك صلاحية لاستعادة النسخة الاحتياطية" });
      return;
    }

    const { backupData } = req.body;
    if (!backupData) {
      res.status(400).json({ success: false, message: "بيانات النسخة الاحتياطية مفقودة" });
      return;
    }

    try {
      const payload = typeof backupData === "string" ? JSON.parse(backupData) : backupData;

      if (!payload.database || !payload.files) {
        res.status(400).json({ success: false, message: "صيغة ملف النسخة الاحتياطية غير صالحة" });
        return;
      }

      // Start transaction or serialize insertions
      // Drop all existing data from tables in order
      await db.run("PRAGMA foreign_keys = OFF;");
      await db.run("DELETE FROM files");
      await db.run("DELETE FROM timeline");
      await db.run("DELETE FROM activity_log");
      await db.run("DELETE FROM documents");
      await db.run("DELETE FROM users");
      await db.run("DELETE FROM settings");

      // 1. Restore Database Tables
      const tables = ["users", "documents", "files", "timeline", "activity_log", "settings"];
      for (const table of tables) {
        const rows = payload.database[table] || [];
        if (rows.length === 0) continue;

        // Get column names
        const columns = Object.keys(rows[0]);
        const placeholders = columns.map(() => "?").join(",");
        const insertStmt = `INSERT OR REPLACE INTO ${table} (${columns.join(",")}) VALUES (${placeholders})`;

        for (const row of rows) {
          const values = columns.map(col => row[col]);
          await db.run(insertStmt, values);
        }
      }
      await db.run("PRAGMA foreign_keys = ON;");

      // 2. Restore Uploaded Files
      const filesToRestore = payload.files || [];
      for (const file of filesToRestore) {
        const filePath = path.join(UPLOADS_DIR, file.filename);
        const fileBuffer = Buffer.from(file.base64, "base64");
        fs.writeFileSync(filePath, fileBuffer);
      }

      await logActivity(req.user.id, req.user.username, "restore", req.ip, "تم استعادة نسخة احتياطية بنجاح وتحديث قاعدة البيانات والملفات المرفقة");

      res.json({ success: true, message: "تم استعادة النسخة الاحتياطية وتهيئة جميع البيانات والملفات بنجاح!" });
    } catch (err: any) {
      res.status(500).json({ success: false, message: `فشل استعادة النسخة الاحتياطية: ${err.message}` });
    }
  });

  // ==========================================
  // VITE DEVELOPMENT OR STATIC PRODUCTION
  // ==========================================
  if (process.env.NODE_ENV !== "production") {
    console.log("Setting up Vite Development Server middleware...");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    console.log("Serving static files in Production mode...");
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  // Handle server errors gracefully
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Unhandled Server Error:", err);
    res.status(500).json({ success: false, message: "حدث خطأ داخلي في الخادم" });
  });

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`=========================================`);
    console.log(`  DocuFlow System Running on port ${PORT}`);
    console.log(`  Local URL: http://localhost:${PORT}`);
    console.log(`=========================================`);
  });
}

// Global typing extension for Express Request
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        username: string;
        full_name: string;
        role: string;
        permissions: {
          create: boolean;
          edit: boolean;
          delete: boolean;
          users: boolean;
          settings: boolean;
          backup: boolean;
        };
      };
    }
  }
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
