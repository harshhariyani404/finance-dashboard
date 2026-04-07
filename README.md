# Finance Dashboard Assessment

A modern, responsive, and robust Finance Dashboard built with React, Vite, Tailwind CSS, Recharts, and Zustand.

## 🚀 Features
- **Dashboard Overview:** Dynamic tracking of Income, Expenses, and Total Balance using real-time Recharts visualizations (Time-trend and Categorical Breakdown).
- **Transactions Management:** A full-featured interactive data table for viewing, searching, and filtering transactions with Role-based constraints. 
- **Role-Based UI:** Built-in viewer vs admin roles. Admins have power to Add/Edit/Delete transactions, Viewers are Read-Only.
- **Insights & Export:** Auto-calculated financial insights (Highest category, Savings rate) and 1-click CSV Export functionality.
- **Data Persistence:** All states (transactions, role, and theme) are persisted offline via `localStorage`.
- **Premium Design:** Glassmorphic modern interface using Global CSS architecture, fully responsive layout, and native Dark/Light mode tracking.

## 🛠 Tech Stack
- **Framework:** React + Vite
- **Styling:** Tailwind CSS + custom Global CSS Variables (Responsive & Dark Mode ready)
- **State Management:** Zustand with `zustand/middleware` for Storage persistence
- **Routing:** React Router
- **Charts:** Recharts
- **Icons:** Lucide React
- **Animations:** Framer Motion
- **Notifications:** Sonner

## 📦 Setup Instructions

1. **Clone & Install:**
   ```bash
   npm install
   ```

2. **Run Development Server:**
   ```bash
   npm run dev
   ```

3. **Production Build:**
   ```bash
   npm run build
   ```

## 🧠 Development Approach
- **Global CSS Strategy:** Avoided inline clutter by utilizing `index.css` for foundational design tokens (`:root` variables) allowing for instant theme swapping and a cleaner component tree.
- **Zustand over Context:** Opted for Zustand to manage the global state structure to prevent unnecessary re-renders that typically plague standard React Context setups, and to automatically sync data to `localStorage`.
- **Modularity:** Isolated logic into standard folders (`/pages`, `/components`, `/store`, `/data`).

This project solves all core assignment requirements while proactively including the optional enhancements (Dark mode, Data Persistence, Animations, Export CSV).
