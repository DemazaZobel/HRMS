import React from "react";
import { useEmployeeProfiles } from "../api/employeeProfile";
import { useDepartments } from "../api/department";
import { useUsersWithRoles } from "../api/roles";

const StatCard = ({ label, value, helper }) => (
  <div className="flex flex-col justify-between rounded-2xl bg-white shadow-sm border border-neutral_gray-100 px-5 py-4">
    <div className="text-xs uppercase tracking-wide text-gray-500">
      {label}
    </div>
    <div className="mt-1 text-2xl font-bold text-deep_blue-200">{value}</div>
    {helper && (
      <div className="mt-1 text-[11px] text-gray-500 truncate">{helper}</div>
    )}
  </div>
);

const AdminDashboardHome = () => {
  const { data: employees = [] } = useEmployeeProfiles();
  const { data: departments = [] } = useDepartments();
  const { data: usersWithRoles = [] } = useUsersWithRoles();

  const managersCount = usersWithRoles.filter((u) =>
    u.roles?.some((r) => r.name === "Manager")
  ).length;
  const adminsCount = usersWithRoles.filter((u) =>
    u.roles?.some((r) => r.name === "Admin")
  ).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-deep_blue-200">
          Welcome back, Admin
        </h2>
        <p className="mt-1 text-sm text-gray-600">
          Quick overview of your organization. Use the sidebar to manage people,
          departments, and access.
        </p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Employees"
          value={employees.length}
          helper="Active employee profiles"
        />
        <StatCard
          label="Departments"
          value={departments.length}
          helper="Functional teams in the org"
        />
        <StatCard
          label="Managers"
          value={managersCount}
          helper="Users with Manager role"
        />
        <StatCard
          label="Admins"
          value={adminsCount}
          helper="Users with Admin role"
        />
      </div>

      {/* Helpful next actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white border border-dashed border-primary_orange/40 px-5 py-4">
          <h3 className="text-sm font-semibold text-deep_blue-200 mb-1">
            Add a new employee
          </h3>
          <p className="text-xs text-gray-600 mb-2">
            Create an account and profile for a new hire so they can access the
            system.
          </p>
          <a
            href="/admin/employees"
            className="inline-flex text-xs font-semibold text-primary_orange hover:underline"
          >
            Go to Employees
          </a>
        </div>

        <div className="rounded-2xl bg-white border border-dashed border-primary_orange/40 px-5 py-4">
          <h3 className="text-sm font-semibold text-deep_blue-200 mb-1">
            Organize departments
          </h3>
          <p className="text-xs text-gray-600 mb-2">
            Keep your structure clean by updating department names and managers.
          </p>
          <a
            href="/admin/departments"
            className="inline-flex text-xs font-semibold text-primary_orange hover:underline"
          >
            Go to Departments
          </a>
        </div>

        <div className="rounded-2xl bg-white border border-dashed border-primary_orange/40 px-5 py-4">
          <h3 className="text-sm font-semibold text-deep_blue-200 mb-1">
            Review access & roles
          </h3>
          <p className="text-xs text-gray-600 mb-2">
            Ensure the right people have Admin / Manager roles.
          </p>
          <a
            href="/admin/roles"
            className="inline-flex text-xs font-semibold text-primary_orange hover:underline"
          >
            Go to Roles
          </a>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardHome;




