# 🎓 Student Management System — Full-Stack Learning Guide

Welcome, future developer! This guide will walk you through every line of code in this **Student Management System** — a production-ready full-stack application built with **React, Express, MongoDB, and Tailwind CSS** featuring **JWT authentication**, **multi-language support (English/Arabic)**, and **role-based access control**.

By the end of this guide, you will not just know *what* the code does — you will understand *why* every piece exists and how to build it yourself from scratch.

---

## Table of Contents

1. [Architectural Blueprint](#a-architectural-blueprint)
2. [Step-by-Step Learning Roadmap](#b-step-by-step-learning-roadmap)
   - [Backend Initialization & Security Setup](#1-backend-initialization--security-setup)
   - [Database Modeling with Mongoose & Zod](#2-database-modeling-with-mongoose--zod)
   - [The Auth Pipeline (Deep Dive)](#3-the-auth-pipeline-deep-dive)
   - [Student CRUD Controllers](#4-student-crud-controllers)
   - [Frontend Tailwind & i18n Configuration](#5-frontend-tailwind--i18n-configuration)
   - [Axios Interceptor & Auth State](#6-axios-interceptor--auth-state)
   - [React Query Integration](#7-react-query-integration)
   - [RTL-Compliant Tailwind Dashboard UI](#8-rtl-compliant-tailwind-dashboard-ui)
3. [Running the Application](#running-the-application)

---

## A. Architectural Blueprint

Before we write code, let's understand the terrain. Here is the complete project structure:

```
student-management-system/
│
├── backend/                          # Express API server
│   ├── config/
│   │   └── db.js                     # MongoDB connection logic
│   ├── controllers/
│   │   ├── authController.js         # Login, register, get-me logic
│   │   └── studentController.js      # CRUD logic for students
│   ├── middleware/
│   │   ├── authMiddleware.js         # JWT verification & role checking
│   │   └── errorMiddleware.js        # Global error handler
│   ├── models/
│   │   ├── User.js                   # Mongoose schema for users
│   │   └── Student.js                # Mongoose schema for students
│   ├── routes/
│   │   ├── authRoutes.js             # Auth endpoint definitions
│   │   └── studentRoutes.js          # Student endpoint definitions
│   ├── validators/
│   │   ├── authValidator.js          # Zod schemas for auth input
│   │   └── studentValidator.js       # Zod schemas for student input
│   ├── .env                          # Environment variables
│   ├── package.json                  # Backend dependencies
│   └── server.js                     # Express app entry point
│
├── frontend/                         # React SPA (Vite)
│   ├── public/                       # Static assets
│   ├── src/
│   │   ├── api/
│   │   │   └── axios.js              # Global Axios instance with interceptors
│   │   ├── components/
│   │   │   ├── ConfirmModal.jsx      # Reusable delete confirmation modal
│   │   │   ├── Navbar.jsx            # Top navigation with lang toggle
│   │   │   └── ProtectedRoute.jsx    # Route guard component
│   │   ├── context/
│   │   │   └── AuthContext.jsx       # Global auth state (React Context)
│   │   ├── hooks/
│   │   │   └── useStudents.js        # React Query hooks for student API
│   │   ├── i18n/
│   │   │   ├── index.js              # i18next initialization
│   │   │   └── locales/
│   │   │       ├── en.json           # English translations
│   │   │       └── ar.json           # Arabic translations
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx         # Student listing with search/grade edit
│   │   │   ├── Login.jsx             # Login form page
│   │   │   └── StudentForm.jsx       # Add/Edit student form
│   │   ├── App.jsx                   # Root component with routing
│   │   ├── main.jsx                  # Entry point, sets dir/lang on <html>
│   │   └── index.css                 # Tailwind directives
│   ├── index.html                    # Vite HTML template
│   ├── tailwind.config.js            # Tailwind CSS configuration
│   ├── postcss.config.js             # PostCSS for Tailwind
│   ├── vite.config.js                # Vite config (proxy to backend)
│   └── package.json                  # Frontend dependencies
│
└── README.md                         # You are here!
```

### What does each folder do? (Why separate concerns?)

| Folder | Purpose | Why it matters |
|--------|---------|----------------|
| `controllers/` | Business logic — the actual code that runs when an API endpoint is hit | Keeps your route files thin and readable; you can test logic in isolation |
| `routes/` | Endpoint definitions — links URLs (like `/api/students`) to controller functions | Acts as a "table of contents" for your API; easy to see all endpoints at a glance |
| `models/` | Mongoose schemas — defines the shape of your MongoDB documents | The single source of truth for your data structure |
| `middleware/` | Functions that run *between* the request and the controller | Cross-cutting concerns like auth and error handling live here so every route doesn't need to repeat them |
| `validators/` | Zod schemas — validates incoming request bodies *before* they reach controllers | Catches bad data early ("fail fast"), prevents database corruption |
| `hooks/` | Custom React hooks that wrap React Query | UI components never call Axios directly — they call a hook, which handles caching, loading states, and error handling |
| `context/` | React Context providers for global state (auth) | Avoids "prop drilling" — any component anywhere can access the current user |
| `i18n/` | Translation files and i18next setup | Keeps all UI strings in one place; adding a new language is just a new JSON file |

---

## B. Step-by-Step Learning Roadmap

This roadmap follows the order *you* would build this project. Each step explains the concept, shows the code, and tells you *why* it's done that way.

---

### 1. Backend Initialization & Security Setup

#### Concept

Every Express app starts the same way: import express, create an app, add middleware, listen on a port. But in production, you need security headers (helmet), cross-origin support (cors), request logging (morgan), and configuration via environment variables (dotenv).

#### Code — `backend/server.js`

```javascript
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import { errorHandler } from './middleware/errorMiddleware.js';

// Connect to MongoDB (we'll set this up in the next step)
connectDB();

const app = express();

// ---------- Global Middleware Stack ----------
app.use(helmet());                    // Sets security headers (X-Frame-Options, CSP, etc.)
app.use(cors({                        // Allows the frontend (port 5173) to call this API
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(morgan('dev'));               // Logs every request in the console (method, url, status, time)
app.use(express.json());              // Parses incoming JSON request bodies into req.body

// ---------- Health Check ----------
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });         // Quick way to verify the server is running
});

// ---------- Route Mounting ----------
app.use('/api/auth', authRoutes);     // All auth endpoints prefixed with /api/auth
app.use('/api/students', studentRoutes); // All student endpoints prefixed with /api/students

// ---------- Error Handler (must be last!) ----------
app.use(errorHandler);

// ---------- Start Server ----------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

#### Why this order matters

Middleware runs **in the order you call `app.use()`**. Security headers (helmet) should be first. The error handler must be **last** because it catches errors thrown by everything above it. If you put it first, it never gets a chance to catch anything.

#### Code — `.env`

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/student-management
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
```

> **Never commit `.env` to Git!** It contains secrets. Add it to `.gitignore`.

---

### 2. Database Modeling with Mongoose & Zod

#### Concept

**Mongoose** is an ODM (Object Document Mapper) — it gives your MongoDB documents a clean JavaScript interface with validation, middleware (like hashing passwords before save), and query helpers.

**Zod** is a validation library that runs **before** data reaches Mongoose. Why two layers of validation?
- Zod validates the *HTTP request body* (e.g., "is email actually an email format?")
- Mongoose validates the *document structure* (e.g., "is this field required?")

Think of Zod as the bouncer at the door and Mongoose as the librarian who organizes the books.

#### Code — `backend/config/db.js`

```javascript
import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`MongoDB connection error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
```

#### Code — `backend/models/User.js`

```javascript
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,       // Creates a MongoDB unique index — no duplicate emails
      lowercase: true,    // Always store emails as lowercase
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: 6,
      select: false,      // ⚠️ Never return password in queries by default
    },
    role: {
      type: String,
      enum: ['admin', 'teacher'],
      default: 'teacher',
    },
  },
  { timestamps: true }    // Auto-adds createdAt and updatedAt
);

// 🔐 Pre-save hook: hashes the password BEFORE saving to the database
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next(); // Only hash if password changed
  const salt = await bcrypt.genSalt(12);            // 12 rounds of salt
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Instance method: compares a candidate password with the stored hash
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

export default mongoose.model('User', userSchema);
```

**Key insight:** `select: false` on the password field means `User.find()` returns users *without* the password. You must explicitly chain `.select('+password')` when you need it (like during login). This prevents accidentally leaking passwords in API responses.

#### Code — `backend/models/Student.js`

```javascript
import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: [true, 'First name is required'], trim: true },
    lastName:  { type: String, required: [true, 'Last name is required'], trim: true },
    email:     { type: String, required: true, unique: true, lowercase: true, trim: true },
    dateOfBirth: { type: Date, required: [true, 'Date of birth is required'] },
    class:     { type: String, required: [true, 'Class is required'], trim: true },
    grade:     { type: Number, min: 0, max: 100, default: null }, // Null means ungraded
  },
  { timestamps: true }
);

export default mongoose.model('Student', studentSchema);
```

#### Code — Zod Validators (`backend/validators/`)

```javascript
// authValidator.js
import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

// studentValidator.js
import { z } from 'zod';

export const createStudentSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName:  z.string().min(1, 'Last name is required'),
  email:     z.string().email('Invalid email format'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  class:     z.string().min(1, 'Class is required'),
  grade:     z.number().min(0).max(100).nullable().optional(),
});
```

**Zod's `.parse()`** throws a detailed `ZodError` if validation fails. Our error middleware catches it and returns a clean JSON response. This means your controller never receives malformed data.

---

### 3. The Auth Pipeline (Deep Dive)

Authentication is the most conceptually dense part. Here is the full flow:

```
User submits email+password
        │
        ▼
  Zod validates format
        │
        ▼
  Mongoose finds user (with password)
        │
        ▼
  bcrypt.compare() checks password
        │
        ▼
  JWT.sign() creates a token
        │
        ▼
  Token sent to client → stored in localStorage
        │
        ▼
  Every subsequent request includes:
  Authorization: Bearer <token>
        │
        ▼
  protect middleware verifies token → attaches user to req
```

#### Code — `backend/controllers/authController.js`

```javascript
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { loginSchema } from '../validators/authValidator.js';

// Helper: generates a signed JWT
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

export const login = async (req, res, next) => {
  try {
    // 1. Validate input
    const data = loginSchema.parse(req.body);

    // 2. Find user (explicitly include password with .select('+password'))
    const user = await User.findOne({ email: data.email }).select('+password');

    // 3. Check existence + password match
    if (!user || !(await user.comparePassword(data.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // 4. Generate token
    const token = generateToken(user._id);

    // 5. Respond (never send back the password)
    res.json({
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (error) {
    next(error); // Forward to error middleware
  }
};
```

#### Code — `backend/middleware/authMiddleware.js`

```javascript
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// 🔐 Protects routes — verifies the JWT from the Authorization header
export const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  // 1. Check header exists and uses Bearer scheme
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    // 2. Extract token (after "Bearer ")
    const token = authHeader.split(' ')[1];

    // 3. Verify — throws if expired or tampered
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 4. Attach user to request (so controllers can use req.user)
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({ message: 'User not found' });
    }

    next(); // ✅ All good, proceed to controller
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized, token invalid' });
  }
};

// 🛡️ Role-based access — must be called AFTER protect
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        message: `Role '${req.user.role}' is not authorized`,
      });
    }
    next();
  };
};
```

**Why does `authorize` return a function?** Because we need to pass arguments. `authorize('admin', 'teacher')` returns a middleware function that checks if `req.user.role` is in the list. This pattern is called a "middleware factory."

#### Code — `backend/routes/authRoutes.js`

```javascript
import { Router } from 'express';
import { login, register, getMe } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.post('/register', register);       // POST /api/auth/register
router.post('/login', login);             // POST /api/auth/login
router.get('/me', protect, getMe);        // GET  /api/auth/me (protected)

export default router;
```

#### Code — `backend/routes/studentRoutes.js`

```javascript
import { Router } from 'express';
import { getStudents, createStudent, deleteStudent, updateGrade } from '../controllers/studentController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = Router();

// 🔒 Every student route requires authentication
router.use(protect);

router.route('/')
  .get(getStudents)                         // GET  /api/students — any authenticated user
  .post(authorize('admin'), createStudent); // POST /api/students — only admin

router.patch('/:id/grade',
  authorize('admin', 'teacher'),            // PATCH /api/students/:id/grade
  updateGrade                                // Admin AND teacher can edit grades
);
```

---

### 4. Student CRUD Controllers

#### Code — `backend/controllers/studentController.js`

```javascript
import Student from '../models/Student.js';
import { createStudentSchema, updateGradeSchema } from '../validators/studentValidator.js';

export const getStudents = async (req, res, next) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    const query = {};

    // Build a search filter across firstName, lastName, email
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } }, // Case-insensitive regex
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const students = await Student.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await Student.countDocuments(query);

    res.json({
      students,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
    });
  } catch (error) {
    next(error);
  }
};

export const createStudent = async (req, res, next) => {
  try {
    const data = createStudentSchema.parse(req.body); // Zod validates first
    const student = await Student.create(data);
    res.status(201).json({ student });
  } catch (error) {
    next(error);
  }
};

export const updateGrade = async (req, res, next) => {
  try {
    const data = updateGradeSchema.parse(req.body);
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { grade: data.grade },
      { new: true, runValidators: true } // Return updated doc + run Mongoose validators
    );
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ student });
  } catch (error) {
    next(error);
  }
};

export const deleteStudent = async (req, res, next) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    next(error);
  }
};
```

#### Global Error Middleware

```javascript
// backend/middleware/errorMiddleware.js
export const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Handle Mongoose validation errors (model-level)
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({ message: 'Validation error', errors: messages });
  }

  // Handle duplicate key errors (unique fields)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    return res.status(409).json({ message: `Duplicate value for ${field}` });
  }

  res.status(statusCode).json({ message });
};
```

This middleware catches **every** error thrown from any controller or Zod validation. Without it, an unhandled error would crash the server.

---

### 5. Frontend Tailwind & i18n Configuration

#### Concept

**Tailwind CSS** is a utility-first framework — you build UIs by composing tiny utility classes directly in your JSX. **No custom CSS files needed.**

**i18next** is an internationalization framework. We set it up to:
1. Load translation files (JSON)
2. Detect the saved language from localStorage
3. Dynamically change the `<html>` element's `dir` attribute between `ltr` and `rtl`

#### Tailwind Setup

```javascript
// tailwind.config.js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: { extend: {} },
  plugins: [],
};
```

```css
/* src/index.css */
@tailwind base;
@tailwind components;
@tailwind utilities;
```

#### i18n Setup

```javascript
// src/i18n/index.js
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './locales/en.json';
import ar from './locales/ar.json';

const savedLang = localStorage.getItem('lang') || 'en';

i18n.use(initReactI18next).init({
  resources: { en: { translation: en }, ar: { translation: ar } },
  lng: savedLang,
  fallbackLng: 'en',
  interpolation: { escapeValue: false }, // React already escapes XSS
});

export default i18n;
```

#### Dynamic `dir` attribute — `src/main.jsx`

```javascript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

const lang = localStorage.getItem('lang') || 'en';
document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
document.documentElement.lang = lang;

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

**Why does this matter?** Setting `dir="rtl"` on `<html>` tells the browser (and Tailwind) to mirror the layout. When combined with Tailwind's **logical properties** (`ms-auto` instead of `ml-auto`, `pe-4` instead of `pr-4`, `text-start` instead of `text-left`), the UI perfectly flips between English and Arabic with zero extra CSS.

#### Translation Files

```json
// en.json
{
  "app": {
    "title": "Student Management System",
    "login": "Login",
    "logout": "Logout",
    "dashboard": "Dashboard"
  }
}

// ar.json
{
  "app": {
    "title": "نظام إدارة الطلاب",
    "login": "تسجيل الدخول",
    "logout": "تسجيل الخروج",
    "dashboard": "لوحة التحكم"
  }
}
```

---

### 6. Axios Interceptor & Auth State

#### Concept

Every API call needs a JWT in the `Authorization` header. Instead of manually attaching it in every component, we configure a **global Axios instance** with a **request interceptor** that reads the token from localStorage and attaches it automatically.

We also add a **response interceptor** that catches 401 errors (expired or invalid token) and redirects to the login page.

#### Code — `src/api/axios.js`

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

// 🔗 Request interceptor — attaches JWT to every outgoing request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 🔗 Response interceptor — catches 401 errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear auth state
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'; // Force redirect (hard reload)
      }
    }
    return Promise.reject(error); // Still propagate error to calling code
  }
);

export default api;
```

#### AuthContext — `src/context/AuthContext.jsx`

```javascript
import { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('user');
    return saved ? JSON.parse(saved) : null;
  });
  const [loading, setLoading] = useState(true);

  // On app start, verify existing token is still valid
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      api.get('/auth/me')
        .then((res) => {
          setUser(res.data.user);
          localStorage.setItem('user', JSON.stringify(res.data.user));
        })
        .catch(() => {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', res.data.token);
    localStorage.setItem('user', JSON.stringify(res.data.user));
    setUser(res.data.user);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook to access auth state from any component
export const useAuth = () => useContext(AuthContext);
```

---

### 7. React Query Integration

#### Concept

**React Query (TanStack Query)** manages server state — data that lives on your backend. It handles:
- **Caching** — if you fetch students twice, the second call returns cached data instantly
- **Loading/error states** — `isLoading`, `error`, `data` are returned from every query
- **Background refetching** — data stays fresh automatically
- **Mutations** — `useMutation` handles create/update/delete with automatic cache invalidation

#### Why React Query instead of useEffect + useState?

| Approach | What you have to write manually |
|----------|-------------------------------|
| useEffect + fetch | loading state, error state, caching, refetch logic, race conditions |
| React Query | Just the fetch function. Everything else is built-in. |

#### Code — `src/hooks/useStudents.js`

```javascript
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/axios';

// 📥 GET /students — returns { students, total, pages }
export function useStudents(search = '', classFilter = '') {
  return useQuery({
    queryKey: ['students', search, classFilter], // Unique key for caching
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (classFilter) params.append('class', classFilter);
      const res = await api.get(`/students?${params}`);
      return res.data;
    },
  });
}

// 📤 POST /students — creating a new student
export function useCreateStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data) => api.post('/students', data),
    onSuccess: () => {
      // After successful creation, refetch the students list
      queryClient.invalidateQueries({ queryKey: ['students'] });
    },
  });
}

// 📤 DELETE /students/:id
export function useDeleteStudent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => api.delete(`/students/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['students'] }),
  });
}
```

#### How the Dashboard uses React Query

```javascript
// Inside Dashboard.jsx
const { data, isLoading, error } = useStudents(search);
const deleteMutation = useDeleteMutation();

// React Query gives us everything we need:
if (isLoading) return <Spinner />;
if (error) return <ErrorBanner />;
if (data.students.length === 0) return <EmptyState />;

// Mutations are triggered by user actions:
const handleDelete = async (id) => {
  await deleteMutation.mutateAsync(id);
};
```

**Notice:** The `Dashboard` component never imports `axios` or calls `api.get()`. It calls a custom hook, which wraps React Query, which calls Axios. This is **separation of concerns** — the UI layer knows nothing about HTTP.

---

### 8. RTL-Compliant Tailwind Dashboard UI

#### The Golden Rule of RTL in Tailwind

| ❌ Don't use | ✅ Use instead | Why |
|-------------|---------------|-----|
| `ml-auto` | `ms-auto` | `ms` = margin-inline-start |
| `mr-2` | `me-2` | `me` = margin-inline-end |
| `pl-4` | `ps-4` | `ps` = padding-inline-start |
| `pr-4` | `pe-4` | `pe` = padding-inline-end |
| `text-left` | `text-start` | Flips with dir |
| `text-right` | `text-end` | Flips with dir |
| `border-l-2` | `border-s-2` | Border on start edge |
| `rounded-l-lg` | `rounded-s-lg` | Start-side radius |

When `dir="ltr"`: `ms-auto` = `margin-left: auto`
When `dir="rtl"`: `ms-auto` = `margin-right: auto`

#### Dashboard UI Code — `src/pages/Dashboard.jsx`

```jsx
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useStudents, useDeleteStudent, useUpdateGrade } from '../hooks/useStudents';
import { useAuth } from '../context/AuthContext';
import ConfirmModal from '../components/ConfirmModal';

export default function Dashboard() {
  const { t } = useTranslation();          // t() translates strings
  const { user } = useAuth();
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [editingGrade, setEditingGrade] = useState(null);
  const [gradeValue, setGradeValue] = useState('');

  const { data, isLoading, error } = useStudents(search);
  const deleteMutation = useDeleteStudent();
  const updateGradeMutation = useUpdateGrade();

  const handleDelete = async () => {
    await deleteMutation.mutateAsync(deleteTarget);
    setDeleteTarget(null);
  };

  const handleGradeSubmit = async (id) => {
    await updateGradeMutation.mutateAsync({
      id,
      grade: gradeValue === '' ? null : Number(gradeValue),
    });
    setEditingGrade(null);
    setGradeValue('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header with search */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('app.dashboard')}</h1>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('app.search')}
          className="w-full sm:w-72 px-4 py-2 border border-gray-300 rounded-lg
                     focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
        />
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="text-center py-12 text-gray-500">{t('app.loading')}</div>
      )}

      {/* Error */}
      {error && (
        <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg mb-4">
          {t('app.error')}
        </div>
      )}

      {/* Empty */}
      {!isLoading && !error && data?.students?.length === 0 && (
        <div className="text-center py-12 text-gray-400">{t('app.noStudents')}</div>
      )}

      {/* Table */}
      {!isLoading && !error && data?.students?.length > 0 && (
        <div className="overflow-x-auto bg-white rounded-xl shadow-sm border border-gray-200">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200">
                <th className="text-start px-4 py-3 font-semibold text-gray-700">
                  {t('student.firstName')}
                </th>
                <th className="text-start px-4 py-3 font-semibold text-gray-700">
                  {t('student.lastName')}
                </th>
                <th className="text-start px-4 py-3 font-semibold text-gray-700">
                  {t('student.email')}
                </th>
                <th className="text-start px-4 py-3 font-semibold text-gray-700">
                  {t('student.class')}
                </th>
                <th className="text-start px-4 py-3 font-semibold text-gray-700">
                  {t('student.grade')}
                </th>
                <th className="text-end px-4 py-3 font-semibold text-gray-700">
                  {t('student.actions')}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {data.students.map((student) => (
                <tr key={student._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 text-gray-900">{student.firstName}</td>
                  <td className="px-4 py-3 text-gray-900">{student.lastName}</td>
                  <td className="px-4 py-3 text-gray-600">{student.email}</td>
                  <td className="px-4 py-3">
                    <span className="bg-blue-100 text-blue-800 px-2.5 py-0.5 rounded-full text-xs font-medium">
                      {student.class}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {editingGrade === student._id ? (
                      /* Inline grade editor */
                      <div className="flex items-center gap-2">
                        <input
                          type="number" min="0" max="100"
                          value={gradeValue}
                          onChange={(e) => setGradeValue(e.target.value)}
                          className="w-20 px-2 py-1 border border-gray-300 rounded text-sm"
                          autoFocus
                        />
                        <button onClick={() => handleGradeSubmit(student._id)}
                          className="text-green-600 hover:text-green-800 text-xs font-medium">
                          {t('app.save')}
                        </button>
                        <button onClick={() => setEditingGrade(null)}
                          className="text-gray-400 hover:text-gray-600 text-xs">
                          {t('app.cancel')}
                        </button>
                      </div>
                    ) : (
                      <span className={`font-medium ${
                        student.grade !== null && student.grade < 50
                          ? 'text-red-600'
                          : 'text-gray-900'
                      }`}>
                        {student.grade !== null ? student.grade : '--'}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-2">
                      {(user.role === 'admin' || user.role === 'teacher') && (
                        <button onClick={() => {
                          setEditingGrade(student._id);
                          setGradeValue(student.grade !== null ? String(student.grade) : '');
                        }}
                          className="text-blue-600 hover:text-blue-800 text-xs font-medium">
                          {t('student.editGrade')}
                        </button>
                      )}
                      {user.role === 'admin' && (
                        <button onClick={() => setDeleteTarget(student._id)}
                          className="text-red-600 hover:text-red-800 text-xs font-medium">
                          {t('app.deleteStudent')}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        open={deleteTarget !== null}
        title={t('app.deleteStudent')}
        message={t('app.confirmDelete')}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
```

**Notice the pattern:** Every Tailwind class uses logical properties (`text-start`, `text-end`). When the user switches to Arabic, the `dir` attribute flips to `rtl`, and the entire table layout mirrors — the Actions column moves to the left, text shifts to the right — all without a single line of custom CSS.

---

## Running the Application

### Prerequisites

- **Node.js** v18+ (check with `node -v`)
- **MongoDB** running locally on port 27017 (or update `MONGO_URI` in `.env`)
- **npm** v9+ (check with `npm -v`)

### 1. Start the Backend

```bash
cd backend
npm install
npm run dev
```

The server starts on `http://localhost:5000`. You should see:
```
MongoDB Connected: localhost
Server running on port 5000
```

### 2. Seed a User (First Time)

MongoDB starts empty. You need at least one user to log in. Use the registration endpoint:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Admin User",
    "email": "admin@example.com",
    "password": "password123",
    "role": "admin"
  }'
```

Or, if you prefer, import this into Postman or create a quick Node script.

### 3. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

The Vite dev server starts on `http://localhost:5173` and proxies `/api` requests to the backend.

### 4. Log In

Open `http://localhost:5173` in your browser. Log in with:
- **Email:** `admin@example.com`
- **Password:** `password123`

### 5. Toggle Language

Click the language toggle button in the top-right corner. The entire UI flips between English (LTR) and Arabic (RTL).

---

## What You Learned

By building this project, you have practiced:

- **Express server setup** with security middleware (helmet, cors, morgan)
- **MongoDB/Mongoose** schema design and hooks (password hashing with bcrypt)
- **JWT authentication** — token generation, verification, and route protection
- **Zod validation** — runtime input validation
- **React with Vite** — modern build tooling
- **Tailwind CSS logical properties** — LTR/RTL support without hardcoded directions
- **i18next** — multi-language support with dynamic `dir` switching
- **React Query** — server state management (caching, mutations, auto-refetch)
- **Axios interceptors** — global JWT attachment and 401 handling
- **React Context** — global auth state management
- **Role-based access control** — admin vs teacher permissions

This architecture (Express API + React SPA with React Query) is the same pattern used by thousands of production applications. You can now build on top of it — add attendance tracking, exam management, payment systems — the pattern scales.

**Happy coding! 🚀**
