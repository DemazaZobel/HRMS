// src/components/admin/AdminLayout.jsx
import React from "react";
import { NavLink, Outlet } from "react-router-dom";

const navLinkBase =
  "flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors";

const AdminLayout = () => {
  return (
    <div className="flex h-screen bg-neutral_gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-xl flex flex-col border-r border-neutral_gray-100">
        <div className="px-6 py-5 border-b border-neutral_gray-100">
          <h1 className="text-xl font-extrabold tracking-tight text-deep_blue-200">
            HRMS <span className="text-primary_orange">Admin</span>
          </h1>
          <p className="mt-1 text-xs text-gray-500">
            Manage employees, departments, and access.
          </p>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1 text-sm">
          <NavLink
            to="/admin"
            end
            className={({ isActive }) =>
              `${navLinkBase} ${
                isActive
                  ? "bg-primary_orange/10 text-primary_orange"
                  : "text-gray-700 hover:bg-neutral_gray-50"
              }`
            }
          >
            <span className="text-xs">🏠</span>
            Overview
          </NavLink>
          <NavLink
            to="/admin/employees"
            className={({ isActive }) =>
              `${navLinkBase} ${
                isActive
                  ? "bg-primary_orange/10 text-primary_orange"
                  : "text-gray-700 hover:bg-neutral_gray-50"
              }`
            }
          >
            <span className="text-xs">👥</span>
            Employees
          </NavLink>
          <NavLink
            to="/admin/departments"
            className={({ isActive }) =>
              `${navLinkBase} ${
                isActive
                  ? "bg-primary_orange/10 text-primary_orange"
                  : "text-gray-700 hover:bg-neutral_gray-50"
              }`
            }
          >
            <span className="text-xs">🏢</span>
            Departments
          </NavLink>
          <NavLink
            to="/admin/roles"
            className={({ isActive }) =>
              `${navLinkBase} ${
                isActive
                  ? "bg-primary_orange/10 text-primary_orange"
                  : "text-gray-700 hover:bg-neutral_gray-50"
              }`
            }
          >
            <span className="text-xs">🛡️</span>
            Roles & Access
          </NavLink>
        </nav>

        <div className="px-4 py-4 border-t border-neutral_gray-100">
          <button
            onClick={() => {
              localStorage.removeItem("token");
              window.location.href = "/login";
            }}
            className="w-full px-4 py-2 text-sm font-semibold bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col">
        <header className="h-14 px-6 flex items-center justify-between border-b border-neutral_gray-100 bg-white/60 backdrop-blur">
          <h2 className="text-sm font-semibold text-gray-700">
            Admin Dashboard
          </h2>
          <span className="text-xs text-gray-500">
            Signed in as <span className="font-medium">Admin</span>
          </span>
        </header>
        <section className="flex-1 p-6 overflow-auto">
          <Outlet />
        </section>
      </main>
    </div>
  );
};

export default AdminLayout;
