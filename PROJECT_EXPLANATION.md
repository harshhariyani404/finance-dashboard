# Project Architecture & Core Concepts Guide

This document provides a deep dive into how the Finance Dashboard works behind the scenes, exactly what dependencies were chosen, and the fundamental web development concepts applied to build it. It is designed to help you understand the codebase quickly or explain it to an evaluator.

---

## 1. How the Project Works (Architecture)

The application follows a standard **Single Page Application (SPA)** architecture. 

It is divided into logical layers:
- **Routing Layer (`App.jsx`):** We use `react-router-dom` to handle navigation between the `/` (Dashboard), `/transactions`, and `/insights` paths without reloading the browser page.
- **Layout Shell (`src/components/Layout.jsx`):** Instead of repeating the Navbar and Sidebar on every page, the `Layout` component acts as a persistent wrapper. It uses an `<Outlet />` component to dynamically render the current page's content inside the main viewing area.
- **Data Store (`src/store`):** A centralized "vault" for our application's state. Any component in the app can instantly read or update transactions and user settings without passing \"props\" down multiple layers.
- **Pages (`src/pages`):** High-level component files representing distinct views in our application. They fetch data directly from the Store and push it down to visual elements (like Charts or Tables).

---

## 2. What We Used (The Tech Stack)

| Technology | Purpose in Project | Why We Chose It |
| :--- | :--- | :--- |
| **React + Vite** | Core UI library & Build tool | React is industry-standard for dynamic UIs. Vite is extremely fast for local development compared to Create React App. |
| **Tailwind CSS** | Styling | Allows for rapid styling directly in the JSX via utility classes. Combined with variables, it enabled us to build dark-mode and glassmorphic designs instantly. |
| **Zustand** | State Management | A much simpler, faster, and more modern alternative to Redux or React Context. It prevents unnecessary component re-renders. |
| **Recharts** | Data Visualizations | Built specifically for React. Easily renders responsive SVG charts (Line trends, Pie categories) bound directly to our data arrays. |
| **Lucide React** | Iconography | Clean, customizable open-source icons that render as lightweight SVGs. |
| **Date-fns** | Date Manipulation | Makes formatting ISO timestamps into human-readable text (e.g., "Apr 02, 2026") extremely simple. |

---

## 3. Basics of Concepts Used

Here are the fundamental software engineering concepts implemented in this dashboard:

### A. Global State Management & Persistence
- **Concept:** In a standard React app, sharing data between two unrelated components is difficult (prop drilling). Global state acts as a single source of truth.
- **Implementation:** We used `zustand`. When a transaction is added via the Modal in the Transactions page, the `useFinanceStore` is updated. Because the Dashboard page *subscribes* to that exact same store, the charts instantly re-render with the new data.
- **Persistence:** We wrap our store in a `persist` middleware. This automatically converts our transactions into a JSON string and saves it inside the browser's `localStorage` API. When you refresh the page, Zustand immediately reloads that saved string, so you don't lose data.

### B. Role-Based Access Control (RBAC) Simulation
- **Concept:** Different users have different permissions in an application.
- **Implementation:** The `Navbar` houses a dropdown that toggles the user's `role` state between `VIEWER` and `ADMIN`. On the `Transactions.jsx` page, we implement *Conditional Rendering*. 
  ```jsx
  // Simple RBAC check
  {role === 'ADMIN' && <button>Add Transaction</button>}
  ```
  If the state is not `ADMIN`, React simply doesn't mount those buttons into the DOM.

### C. Design Tokens & Global CSS
- **Concept:** Hardcoding colors (like `#4f46e5`) everywhere is a bad practice. If you want to change the primary brand color, you would have to find-and-replace it in 50 different files.
- **Implementation:** In `src/index.css`, we declare CSS Variables globally (e.g., `--primary: #4f46e5`). 
- **Dark Mode:** When you toggle dark mode, we just attach a `.dark` class to the generic HTML element. Our CSS instantly overwrites the `--background` and `--text` variables, tricking every component into rendering dark colors without writing duplicate component logic.

### D. Data Transformation (Memoization)
- **Concept:** Data in the state store is often "raw". To chart it, we need to mathematically group and transform arrays of data safely without freezing the app.
- **Implementation:** We use React's `useMemo` hook inside `Dashboard.jsx`. 
  It loops through the raw transactions array to crunch numbers (like grouping by `category` for the Pie Chart). `useMemo` specifically "remembers" the answer. It will NOT redo the heavy math unless the original transaction list changes, saving extreme amounts of CPU power.
