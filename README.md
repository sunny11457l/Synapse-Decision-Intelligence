# 🧠 Synapse — Decision Intelligence Platform

> *Think better. Decide smarter. Grow faster.*

Synapse is a production-grade React application that serves as your **personal decision operating system**. Log decisions with full reasoning, apply proven mental models, track outcomes, and build the self-awareness that makes you exceptional.

---

## 🎯 Problem Statement

Most people repeat the same cognitive mistakes because they **never record their reasoning**. After a decision plays out — good or bad — there's no systematic way to learn why. Synapse solves this by creating a structured feedback loop:

1. **Log** decisions with pros/cons, fears, constraints, and confidence
2. **Apply** mental models from a curated library of 20+ frameworks
3. **Track** outcomes weeks later — rate what happened and capture lessons
4. **Analyze** your win rate, cognitive patterns, and calibration over time

**Target User:** Students, professionals, and entrepreneurs who want to compound their decision-making intelligence.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 🔐 Auth | Email/password + Google OAuth via Firebase |
| 📓 Decision Journal | Log, search, filter, sort, and CRUD all decisions |
| 🧙 3-Step Wizard | Guided form for title → reasoning → mental models |
| 📚 Model Library | 20+ mental models with definitions, examples, steps |
| ⭐ Outcome Tracking | Rate decisions after they play out with lessons |
| 📊 Analytics | Win rate, trend chart, confidence scatter, bias detection |
| 🔖 Bookmarks | Save favourite mental models to Firestore |
| 📱 Responsive | Mobile-first, works on all screen sizes |

---

## ⚛️ React Concepts Demonstrated

- `useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`
- Context API (`AuthContext`, `DecisionsContext` with `useReducer`)
- React Router v6 with protected routes
- `React.lazy` + `Suspense` (Analytics page)
- Controlled components (all forms)
- Lifting state up, conditional rendering, lists & keys
- Custom hooks (`useAuth`, `useDecisions`)
- Framer Motion page animations

---

## 🛠️ Tech Stack

- **Framework:** Vite + React 18
- **Styling:** Tailwind CSS v4 + Custom CSS design system
- **Backend:** Firebase Auth + Firestore + Storage
- **Charts:** Recharts
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Deployment:** Vercel

---

## 🚀 Setup Instructions

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd synapse
npm install
```

### 2. Create a Firebase Project

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project called `synapse`
3. Enable **Authentication** → Email/Password + Google
4. Enable **Firestore Database** (start in test mode)
5. Go to Project Settings → Web App → copy the config

### 3. Configure Environment Variables

```bash
cp .env.example .env
```

Open `.env` and paste your Firebase config:

```env
VITE_FIREBASE_API_KEY=your_actual_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

### 4. Run Locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### 5. Deploy to Vercel

```bash
npm install -g vercel
vercel --prod
```

Add your `.env` variables in the Vercel dashboard under **Settings → Environment Variables**.

---

## 📁 Folder Structure

```
src/
├── components/
│   ├── layout/     # AppShell, Sidebar, ProtectedRoute
│   └── ui/         # Modal, Toast
├── context/        # AuthContext, DecisionsContext
├── data/           # mentalModels.js (20+ entries)
├── hooks/          # useAuth (via context)
├── pages/          # Landing, Auth, Dashboard, Journal, NewDecision,
│                   # DecisionDetail, EditDecision, ModelLibrary,
│                   # Analytics (lazy), Profile
├── services/       # firebase.js, auth.service.js, decisions.service.js
└── utils/          # analytics.js (pure computation functions)
```

---

## 🔐 Firestore Security Rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

---

## 🧑‍💻 Author

Built as an end-term project for **Building Web Applications with React** — Batch 2029.

> "This project is not just an assignment — it's your portfolio piece."
