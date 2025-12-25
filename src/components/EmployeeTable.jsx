// src/components/admin/EmployeeDashboard.jsx
import React, { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";

// Employee Profile Queries
import {
  useEmployeeProfiles,
  useCreateProfile,
  useUpdateProfile,
  useDeleteProfile,
} from "../api/employeeProfile";

// User & Department Queries
import { useCreateUser } from "../api/user";
import { useDepartments } from "../api/department";
import { useUsersWithRoles } from "../api/roles";

const EmployeeDashboard = () => {
  const queryClient = useQueryClient();

  // Fetch all employees
  const { data: employees = [], isLoading, isError } = useEmployeeProfiles();
  const { data: usersWithRoles = [] } = useUsersWithRoles();
  const { data: departments = [] } = useDepartments();

  // Mutations
  const createProfileMutation = useCreateProfile();
  const updateProfileMutation = useUpdateProfile();
  const deleteProfileMutation = useDeleteProfile();
  const createUserMutation = useCreateUser();

  // Local states for modals
  const [showAdd, setShowAdd] = useState(false);
  const [showEdit, setShowEdit] = useState(false);
  const [currentEmployee, setCurrentEmployee] = useState(null);

  const [form, setForm] = useState({
    username: "",
    email: "",
    department_id: "",
    position: "",
    salary: "",
    manager_id: "",
    sensitivityLevel: "Internal",
  });

  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // Add employee (User + Profile)
  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      // 1️⃣ Create User (password is generated server-side)
      const newUser = await createUserMutation.mutateAsync({
        username: form.username,
        email: form.email,
        roles: ["Employee"], // default role
      });
      console.log("Temp password for new user:", newUser.generatedPassword);

      // 2️⃣ Create Employee Profile
      await createProfileMutation.mutateAsync({
        user_id: newUser.id,
        department_id: form.department_id,
        manager_id: form.manager_id || null,
        position: form.position,
        salary: form.salary || null,
        sensitivityLevel: form.sensitivityLevel,
      });

      // Reset form & close modal
      setShowAdd(false);
      setForm({
        username: "",
        email: "",
        department_id: "",
        position: "",
        salary: "",
        manager_id: "",
        sensitivityLevel: "Internal",
      });

      queryClient.invalidateQueries(["employeeProfiles"]);
    } catch (err) {
      console.error(err);
    }
  };

  // Edit employee profile
  const handleEdit = async (e) => {
    e.preventDefault();
    try {
      await updateProfileMutation.mutateAsync({
        id: currentEmployee.id,
        data: {
          department_id: form.department_id,
          manager_id: form.manager_id || null,
          position: form.position,
          salary: form.salary || null,
          sensitivityLevel: form.sensitivityLevel,
        },
      });

      setShowEdit(false);
      setCurrentEmployee(null);
      queryClient.invalidateQueries(["employeeProfiles"]);
    } catch (err) {
      console.error(err);
    }
  };

  // Delete employee profile
  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this employee?")) {
      try {
        await deleteProfileMutation.mutateAsync(id);
        queryClient.invalidateQueries(["employeeProfiles"]);
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (isLoading) return <div>Loading...</div>;
  if (isError) return <div>Error loading employees.</div>;

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold mb-4">Employee Management</h2>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded mb-4"
        onClick={() => setShowAdd(true)}
      >
        Add Employee
      </button>

      {/* Employee Table */}
      <table className="min-w-full border border-gray-300">
        <thead>
          <tr className="bg-gray-200">
            <th className="px-4 py-2 border">Username</th>
            <th className="px-4 py-2 border">Email</th>
            <th className="px-4 py-2 border">Department</th>
            <th className="px-4 py-2 border">Position</th>
            <th className="px-4 py-2 border">Manager</th>
            <th className="px-4 py-2 border">Salary</th>
            <th className="px-4 py-2 border">Actions</th>
          </tr>
        </thead>
        <tbody>
          {employees.map((emp) => (
            <tr key={emp.id} className="text-center">
              <td className="px-4 py-2 border">{emp.profileUser?.username || "N/A"}</td>
              <td className="px-4 py-2 border">{emp.profileUser?.email || "N/A"}</td>
              <td className="px-4 py-2 border">{emp.profileDepartment?.name || "N/A"}</td>
              <td className="px-4 py-2 border">{emp.position || "N/A"}</td>
              <td className="px-4 py-2 border">{emp.profileManager?.username || "Not Assigned"}</td>
              <td className="px-4 py-2 border">
                <span className="text-green-600 font-bold">${emp.salary || "N/A"}</span>
                <span className="text-xs text-gray-500 ml-2">[MAC: HR/Admin only]</span>
              </td>
              <td className="px-4 py-2 border space-x-2">
                <button
                  className="bg-yellow-400 px-2 py-1 rounded"
                  onClick={() => {
                    setCurrentEmployee(emp);
                    setForm({
                      username: emp.profileUser?.username || "",
                      email: emp.profileUser?.email || "",
                      department_id: emp.profileDepartment?.id || "",
                      position: emp.position || "",
                      salary: emp.salary || "",
                      manager_id: emp.manager_id || "",
                      sensitivityLevel: emp.sensitivityLevel || "Internal",
                    });
                    setShowEdit(true);
                  }}
                >
                  ✎
                </button>
                <button
                  className="bg-red-500 text-white px-2 py-1 m-2 rounded"
                  onClick={() => handleDelete(emp.id)}
                >
                  🗑
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Add Employee Modal */}
      {showAdd && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30">
          <div className="bg-white p-6 rounded shadow-lg w-96">
            <h3 className="text-xl font-bold mb-4">Add Employee</h3>
            <form onSubmit={handleAdd} className="space-y-3">
              <input
                name="username"
                placeholder="Username"
                value={form.username}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />
              <input
                name="email"
                placeholder="Email"
                value={form.email}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                type="email"
                required
              />
              <select
                name="department_id"
                value={form.department_id}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              >
                <option value="">Select Department</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name}
                  </option>
                ))}
              </select>
              <input
                name="position"
                placeholder="Position"
                value={form.position}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />
              <input
                name="salary"
                placeholder="Salary"
                value={form.salary}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                type="number"
              />
              <select
                name="manager_id"
                value={form.manager_id || ""}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
              >
                <option value="">Select Manager (Optional)</option>
                {usersWithRoles?.filter(u => {
                  const userRoles = u.roles || [];
                  return Array.isArray(userRoles) 
                    ? userRoles.some(r => (typeof r === 'string' ? r : r.name) === 'Manager')
                    : false;
                }).map((manager) => (
                  <option key={manager.id} value={manager.id}>
                    {manager.username} ({manager.email})
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="bg-green-500 text-white px-4 py-2 rounded"
              >
                Add
              </button>
              <button
                type="button"
                className="ml-2 px-4 py-2 border rounded"
                onClick={() => setShowAdd(false)}
              >
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Edit Employee Modal */}
      {showEdit && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/30">
          <div className="bg-white p-6 rounded shadow-lg w-96">
            <h3 className="text-xl font-bold mb-4">Edit Employee</h3>
            <form onSubmit={handleEdit} className="space-y-3">
              <input
                name="department_id"
                placeholder="Department ID"
                value={form.department_id}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />
              <input
                name="position"
                placeholder="Position"
                value={form.position}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                required
              />
              <input
                name="salary"
                placeholder="Salary"
                value={form.salary}
                onChange={handleChange}
                className="w-full border px-3 py-2 rounded"
                type="number"
              />
              <button
                type="submit"
                className="bg-yellow-500 text-white px-4 py-2 rounded"
              >
                Update
              </button>
              <button
                type="button"
                className="ml-2 px-4 py-2 border rounded"
                onClick={() => setShowEdit(false)}
              >
                Cancel
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeDashboard;
