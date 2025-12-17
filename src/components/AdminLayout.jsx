// src/components/admin/AdminLayout.jsx
import React from "react";
import { Link, Outlet } from "react-router-dom";

const AdminLayout = () => {
  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <aside className="w-64 bg-white shadow-md flex flex-col">
        <div className="p-6 font-bold text-xl text-primary_orange">
          Dashboard
        </div>
        <nav className="flex-1 px-4 space-y-2">
          <Link
            to="/admin/employees"
            className="block px-4 py-2 rounded hover:bg-primary_orange/20"
          >
            Employees
          </Link>
          <Link
            to="/admin/departments"
            className="block px-4 py-2 rounded hover:bg-primary_orange/20"
          >
            Departments
          </Link>
          <Link
            to="/admin/positions"
            className="block px-4 py-2 rounded hover:bg-primary_orange/20"
          >
            Positions
          </Link>
          <Link
            to="/admin/roles"
            className="block px-4 py-2 rounded hover:bg-primary_orange/20"
          >
            Roles
          </Link>
        </nav>
        <div className="p-4 border-t">
          <button className="w-full px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 overflow-auto">
        <Outlet />
      </main>
    </div>
  );
};

export default AdminLayout;
