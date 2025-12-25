import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
import Signup from "./components/Signup";
import AdminLayout from "./components/AdminLayout";
import AdminDashboardHome from "./components/AdminDashboardHome";
import EmployeeTable from "./components/EmployeeTable";
import Departments from "./components/DepartmentTable";
import Roles from "./components/Roles";
import EmployeeProfile from "./components/EmployeeProfile";
import ManagerDashboard from "./components/ManagerDashboard";
import PublicHome from "./components/PublicHome";
function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<PublicHome />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/employee-profile" element={<EmployeeProfile />} />
      <Route path="/manager-dashboard" element={<ManagerDashboard />} />

      {/* Admin routes */}
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboardHome />} />
        <Route path="employees" element={<EmployeeTable />} />
        <Route path="departments" element={<Departments />} />
        {/* <Route path="positions" element={<Positions />} /> */}
        <Route path="roles" element={<Roles />} />
      </Route>

      {/* Redirect unknown routes */}
      <Route path="*" element={<Navigate to="/login" />} />
    </Routes>
  );
}

export default App;
