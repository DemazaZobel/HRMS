import React, { useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import api from "../api/axios";
import { Users, FileText, Lock, Eye } from "lucide-react";

const ManagerDashboard = () => {
  const token = localStorage.getItem("token");
  const decoded = token ? jwtDecode(token) : null;
  const userId = decoded?.id;

  const [myEmployees, setMyEmployees] = useState([]);
  const [employeeDocuments, setEmployeeDocuments] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!userId || !token) return;

    const fetchData = async () => {
      try {
        // Get employees assigned to this manager
        const employeesRes = await api.get("/employee-profiles");
        const allEmployees = employeesRes.data || [];
        
        // Filter employees where this user is the manager
        const myTeam = allEmployees.filter(emp => emp.manager_id === userId);
        setMyEmployees(myTeam);

        // Get all documents
        const docsRes = await api.get("/documents");
        const allDocs = docsRes.data || [];
        
        // Filter INTERNAL documents of my employees
        const accessibleDocs = allDocs.filter(doc => {
          if (doc.visibility === "PUBLIC") return true;
          if (doc.visibility === "INTERNAL") {
            const docOwner = myTeam.find(emp => emp.user_id === doc.owner_id);
            return !!docOwner;
          }
          return false; // PRIVATE documents not accessible
        });
        
        setEmployeeDocuments(accessibleDocs);
        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch data:", err);
        setError(err?.response?.data?.message || "Failed to load dashboard data");
        setLoading(false);
      }
    };

    fetchData();
  }, [userId, token]);

  const getVisibilityBadgeColor = (visibility) => {
    switch (visibility) {
      case "PUBLIC": return "bg-green-100 text-green-800";
      case "INTERNAL": return "bg-yellow-100 text-yellow-800";
      case "PRIVATE": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex justify-center">
        <div className="h-10 w-10 border-4 border-gray-300 border-t-blue-500 animate-spin rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="p-8 bg-neutral_gray-50 min-h-screen">
      <h1 className="text-3xl font-bold mb-6 text-deep_blue-200 flex items-center gap-2">
        <Users className="text-primary_orange" size={32} />
        Manager Dashboard
      </h1>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {/* My Team Section */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <Users size={20} />
          My Team ({myEmployees.length} employees)
        </h2>
        
        {myEmployees.length === 0 ? (
          <p className="text-gray-600">No employees assigned to you yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border px-4 py-2 text-left">Name</th>
                  <th className="border px-4 py-2 text-left">Email</th>
                  <th className="border px-4 py-2 text-left">Department</th>
                  <th className="border px-4 py-2 text-left">Position</th>
                  <th className="border px-4 py-2 text-left">Salary</th>
                </tr>
              </thead>
              <tbody>
                {myEmployees.map((emp) => (
                  <tr key={emp.id} className="hover:bg-gray-50">
                    <td className="border px-4 py-2">{emp.profileUser?.username || "N/A"}</td>
                    <td className="border px-4 py-2">{emp.profileUser?.email || "N/A"}</td>
                    <td className="border px-4 py-2">{emp.profileDepartment?.name || "N/A"}</td>
                    <td className="border px-4 py-2">{emp.position || "N/A"}</td>
                    <td className="border px-4 py-2">
                      <span className="text-gray-400 italic text-sm">
                        [MAC: Access Denied - Salary is CONFIDENTIAL, only HR/Admin can view]
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Employee Documents Section */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
          <FileText size={20} />
          Employee Documents
        </h2>
        <p className="text-sm text-gray-600 mb-4">
          You can view PUBLIC and INTERNAL documents from your team members. PRIVATE documents are not accessible.
        </p>

        {employeeDocuments.length === 0 ? (
          <p className="text-gray-600">No accessible documents from your team yet.</p>
        ) : (
          <div className="space-y-3">
            {employeeDocuments.map((doc) => (
              <div
                key={doc.id}
                className="border rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="font-semibold">{doc.title || "Untitled document"}</h3>
                      <span className={`px-2 py-1 rounded text-xs font-semibold ${getVisibilityBadgeColor(doc.visibility)}`}>
                        {doc.visibility}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">
                      <strong>Owner:</strong> {doc.documentOwner?.username || "Unknown"} 
                      {doc.ownerProfile?.profileDepartment && (
                        <span className="ml-2">
                          • <strong>Department:</strong> {doc.ownerProfile.profileDepartment.name}
                        </span>
                      )}
                    </p>
                    {doc.visibility === "INTERNAL" && (
                      <p className="text-xs text-yellow-700 mt-1 bg-yellow-50 px-2 py-1 rounded">
                        ✓ [DAC] You can view this INTERNAL document because you are the manager of {doc.documentOwner?.username}
                      </p>
                    )}
                    {doc.visibility === "PRIVATE" && (
                      <p className="text-xs text-red-700 mt-1 bg-red-50 px-2 py-1 rounded">
                        <Lock size={12} className="inline mr-1" />
                        [MAC/DAC] Access Denied: PRIVATE documents are only visible to HR and Admin
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Eye size={16} className="text-gray-400" />
                    <span className="text-xs text-gray-500">View Only</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ManagerDashboard;




