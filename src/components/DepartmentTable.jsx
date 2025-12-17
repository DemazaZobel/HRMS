import React, { useState } from "react";
import { useDepartments } from "../api/department";
import api from "../api/axios";

const DepartmentDashboard = () => {
  const { data: departments, isLoading, error, refetch } = useDepartments();
  const [form, setForm] = useState({ name: "", manager_id: "" });
  const [editingId, setEditingId] = useState(null);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/departments/${editingId}`, form);
      } else {
        await api.post("/departments", form);
      }
      setForm({ name: "", manager_id: "" });
      setEditingId(null);
      refetch();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save department");
    }
  };

  const handleEdit = (dept) => {
    setForm({ name: dept.name, manager_id: dept.manager_id || "" });
    setEditingId(dept.id);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this department?")) return;
    try {
      await api.delete(`/departments/${id}`);
      refetch();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to delete department");
    }
  };

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">{error.message}</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Departments</h1>
      {/* Form */}
      <div className="mb-6 p-4 bg-white rounded shadow-md">
        <h2 className="text-xl font-semibold mb-2">{editingId ? "Edit" : "Add"} Department</h2>
        <form className="flex gap-4" onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Department Name"
            value={form.name}
            onChange={handleChange}
            className="border p-2 rounded flex-1"
            required
          />
          <input
            type="number"
            name="manager_id"
            placeholder="Manager ID"
            value={form.manager_id}
            onChange={handleChange}
            className="border p-2 rounded w-32"
          />
          <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
            {editingId ? "Update" : "Add"}
          </button>
          {editingId && (
            <button
              type="button"
              className="px-4 py-2 bg-gray-400 text-white rounded hover:bg-gray-500"
              onClick={() => {
                setForm({ name: "", manager_id: "" });
                setEditingId(null);
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      {/* Table */}
      <div className="overflow-x-auto bg-white rounded shadow-md">
        <table className="min-w-full border">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-4 py-2 border">ID</th>
              <th className="px-4 py-2 border">Name</th>
              <th className="px-4 py-2 border">Manager ID</th>
              <th className="px-4 py-2 border">Actions</th>
            </tr>
          </thead>
          <tbody>
            {departments.map((dept) => (
              <tr key={dept.id}>
                <td className="px-4 py-2 border">{dept.id}</td>
                <td className="px-4 py-2 border">{dept.name}</td>
                <td className="px-4 py-2 border">{dept.manager_id || "N/A"}</td>
                <td className="px-4 py-2 border flex gap-2">
                  <button
                    className="px-2 py-1 bg-yellow-400 text-white rounded hover:bg-yellow-500"
                    onClick={() => handleEdit(dept)}
                  >
                    Edit
                  </button>
                  <button
                    className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                    onClick={() => handleDelete(dept.id)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DepartmentDashboard;
