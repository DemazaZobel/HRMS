import React, { useState, useEffect } from "react";
import api from "../api/axios";
import { Users, FileText, Building2, Shield } from "lucide-react";

const PublicHome = () => {
  const [hrAdmins, setHrAdmins] = useState([]);
  const [managersByDept, setManagersByDept] = useState({});
  const [publicDocuments, setPublicDocuments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Get public documents (no auth required)
        const docsRes = await api.get("/documents/public");
        setPublicDocuments(docsRes.data || []);

        // Get users with roles to find HR/Admin and Managers
        const usersRes = await api.get("/users/share-targets");
        const allUsers = usersRes.data || [];

        // Filter HR/Admin
        const hrAdminUsers = allUsers.filter(u => {
          // This is a simplified check - in real app, you'd check roles properly
          return u.username?.toLowerCase().includes('admin') || 
                 u.username?.toLowerCase().includes('hr') ||
                 u.email?.toLowerCase().includes('admin') ||
                 u.email?.toLowerCase().includes('hr');
        });
        setHrAdmins(hrAdminUsers);

        // Get departments and managers (may require auth)
        try {
          const deptRes = await api.get("/departments");
          const departments = deptRes.data || [];

          // Get employee profiles to map managers
          const profilesRes = await api.get("/employee-profiles");
          const profiles = profilesRes.data || [];

          // Group managers by department
          const managersMap = {};
          departments.forEach(dept => {
            const deptManagers = profiles
              .filter(p => p.department_id === dept.id && p.profileManager)
              .map(p => p.profileManager);
            if (deptManagers.length > 0) {
              managersMap[dept.name] = [...new Set(deptManagers.map(m => m.username))];
            }
          });
          setManagersByDept(managersMap);
        } catch (err) {
          console.log("Could not fetch department/manager info (may require auth)");
        }

        setLoading(false);
      } catch (err) {
        console.error("Failed to fetch public data:", err);
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral_gray-50">
        <div className="h-10 w-10 border-4 border-gray-300 border-t-blue-500 animate-spin rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral_gray-50">
      {/* Header */}
      <div className="bg-white shadow-md">
        <div className="max-w-7xl mx-auto px-8 py-6">
          <h1 className="text-4xl font-bold text-deep_blue-200 mb-2">
            HRMS Public Portal
          </h1>
          <p className="text-gray-600">
            Welcome to our Human Resources Management System
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-8 py-8">
        {/* HR/Admin Section */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <Shield className="text-primary_orange" size={24} />
            HR & Administration
          </h2>
          {hrAdmins.length === 0 ? (
            <p className="text-gray-600">No HR/Admin information available.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {hrAdmins.map((admin) => (
                <div key={admin.id} className="border rounded-lg p-4 bg-gray-50">
                  <p className="font-semibold">{admin.username}</p>
                  <p className="text-sm text-gray-600">{admin.email}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Managers by Department */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <Building2 className="text-primary_orange" size={24} />
            Managers by Department
          </h2>
          {Object.keys(managersByDept).length === 0 ? (
            <p className="text-gray-600">No manager information available.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(managersByDept).map(([deptName, managers]) => (
                <div key={deptName} className="border rounded-lg p-4 bg-gray-50">
                  <h3 className="font-semibold text-lg mb-2">{deptName}</h3>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Users size={16} className="text-gray-500" />
                    {managers.map((manager, idx) => (
                      <span key={idx} className="text-sm text-gray-700">
                        {manager}
                        {idx < managers.length - 1 && ", "}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Public Documents */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <FileText className="text-primary_orange" size={24} />
            Public Documents
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            These documents are marked as PUBLIC and are visible to everyone.
          </p>
          
          {publicDocuments.length === 0 ? (
            <p className="text-gray-600">No public documents available.</p>
          ) : (
            <div className="space-y-3">
              {publicDocuments.map((doc) => (
                <div
                  key={doc.id}
                  className="border rounded-lg p-4 bg-gray-50 hover:bg-gray-100 transition"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg">{doc.title || "Untitled document"}</h3>
                        <span className="px-2 py-1 rounded text-xs font-semibold bg-green-100 text-green-800">
                          PUBLIC
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">
                        <strong>Posted by:</strong> {doc.documentOwner?.username || "Unknown"}
                        {doc.ownerProfile?.profileDepartment && (
                          <span className="ml-2">
                            • <strong>Department:</strong> {doc.ownerProfile.profileDepartment.name}
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        View-only access • Posted on {new Date(doc.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PublicHome;

