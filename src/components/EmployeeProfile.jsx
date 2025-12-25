import React, { useState, useEffect } from "react";
import { useEmployeeProfiles, useCreateProfile, useUpdateProfile } from "../api/employeeProfile";
import { useDepartments } from "../api/department";
import { useShareTargets } from "../api/user";
import { jwtDecode } from "jwt-decode";
import api from "../api/axios";

const EmployeeProfile = () => {
  const token = localStorage.getItem("token");
  const decoded = token ? jwtDecode(token) : null;
  const userId = decoded?.id;
  const userRoles = decoded?.roles || [];

  const { data: profiles } = useEmployeeProfiles();
  const { data: departments } = useDepartments();
  const { data: users } = useShareTargets();

  const createProfileMutation = useCreateProfile();
  const updateProfileMutation = useUpdateProfile();

  const [profile, setProfile] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [documentVisibility, setDocumentVisibility] = useState("PRIVATE");
  const [documents, setDocuments] = useState([]);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Fetch current user's profile
  useEffect(() => {
    if (!userId || !token) return;

    const fetchProfile = async () => {
      try {
        const res = await api.get(`/employee-profiles/me`);
        setProfile(res.data);
        setError("");
      } catch (err) {
        console.error("Failed to fetch profile:", err?.response || err);
        const message =
          err?.response?.data?.message ||
          `Failed to fetch profile (${err?.response?.status || "network error"})`;
        setError(message);
      }
    };

    const fetchDocuments = async () => {
      try {
        const res = await api.get("/documents");
        setDocuments(res.data || []);
      } catch (err) {
        console.error("Failed to fetch documents:", err?.response || err);
      }
    };

    fetchProfile();
    fetchDocuments();
  }, [userId, token]);

  // File upload handler with visibility
  const uploadDocument = async () => {
    if (!selectedFile) return setError("No file selected");

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("visibility", documentVisibility);

    try {
      const res = await api.post("/documents", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      console.log("File uploaded:", res.data);
      setSelectedFile(null);
      setDocumentVisibility("PRIVATE");
      setError("");
      setSuccess(`Document uploaded successfully with ${documentVisibility} visibility!`);

      // refresh documents list
      const docsRes = await api.get("/documents");
      setDocuments(docsRes.data || []);
      
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      console.error("Failed to upload document:", err?.response || err);
      const message =
        err?.response?.data?.message ||
        `Failed to upload document (${err?.response?.status || "network error"})`;
      setError(message);
    }
  };

  // Update document visibility (DAC)
  const updateDocumentVisibility = async (docId, newVisibility) => {
    try {
      await api.put(`/documents/${docId}`, { visibility: newVisibility });
      setSuccess(`Document visibility updated to ${newVisibility}!`);
      const docsRes = await api.get("/documents");
      setDocuments(docsRes.data || []);
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      const message = err?.response?.data?.message || "Failed to update visibility";
      setError(message);
    }
  };

  const getVisibilityBadgeColor = (visibility) => {
    switch (visibility) {
      case "PUBLIC": return "bg-green-100 text-green-800";
      case "INTERNAL": return "bg-yellow-100 text-yellow-800";
      case "PRIVATE": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="p-8 bg-neutral_gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6 text-deep_blue-200">My Profile</h1>

      {error && <div className="text-red-500 mb-4 p-3 bg-red-50 rounded">{error}</div>}
      {success && <div className="text-green-600 mb-4 p-3 bg-green-50 rounded">{success}</div>}

      {profile ? (
        <div className="bg-white p-6 rounded shadow-md space-y-4">
          <div>
            <label className="font-semibold">Name:</label>
            <span className="ml-2">
              {profile.profileUser?.username || profile.name}
            </span>
          </div>
          <div>
            <label className="font-semibold">Email:</label>
            <span className="ml-2">
              {profile.profileUser?.email || profile.email}
            </span>
          </div>
          <div>
            <label className="font-semibold">Department:</label>
            <span className="ml-2">
              {profile.profileDepartment?.name || profile.department?.name}
            </span>
          </div>
          <div>
            <label className="font-semibold">Position:</label>
            <span className="ml-2">{profile.position || "N/A"}</span>
          </div>
          
          {/* Salary - MAC enforced: Only HR/Admin can see */}
          <div>
            <label className="font-semibold">Salary:</label>
            <span className="ml-2">
              {userRoles.includes("Admin") || userRoles.includes("HR") ? (
                <span className="text-green-600 font-bold">
                  ${profile.salary || "N/A"} 
                  <span className="text-xs text-gray-500 ml-2">[MAC: CONFIDENTIAL - HR/Admin only]</span>
                </span>
              ) : (
                <span className="text-gray-400 italic">
                  [MAC: Access Denied - Salary data is CONFIDENTIAL and only visible to HR and Admin]
                </span>
              )}
            </span>
          </div>

          {/* File upload with visibility selection */}
          <div className="border-t pt-4 mt-4">
            <h3 className="font-semibold text-lg mb-3">Upload Document</h3>
            <input
              type="file"
              onChange={(e) => setSelectedFile(e.target.files[0])}
              className="block mt-2 mb-3"
            />
            
            <div className="mb-3">
              <label className="font-semibold text-sm block mb-2">
                Document Visibility (DAC):
              </label>
              <select
                value={documentVisibility}
                onChange={(e) => setDocumentVisibility(e.target.value)}
                className="border rounded px-3 py-2 w-full"
              >
                <option value="PUBLIC">PUBLIC - Visible to everyone (including unauthenticated users)</option>
                <option value="INTERNAL">INTERNAL - Visible only to your assigned manager</option>
                <option value="PRIVATE">PRIVATE - Visible only to HR and Admin</option>
              </select>
              <p className="text-xs text-gray-500 mt-1">
                As the document owner, you can change this visibility later (DAC).
              </p>
            </div>
            
            <button
              onClick={uploadDocument}
              className="mt-2 bg-primary_orange/80 text-white px-4 py-2 rounded hover:bg-primary_orange-200"
            >
              Upload Document
            </button>
          </div>

          {/* My Documents with visibility labels */}
          <div className="mt-6 border-t pt-4">
            <h2 className="text-lg font-semibold mb-2">My Documents</h2>
            {documents.length === 0 ? (
              <p className="text-sm text-gray-600">
                No documents uploaded or shared with you yet.
              </p>
            ) : (
              <ul className="space-y-2">
                {documents
                  .filter(doc => doc.owner_id === userId)
                  .map((doc) => (
                    <li
                      key={doc.id}
                      className="flex items-center justify-between border rounded px-3 py-2 bg-gray-50"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{doc.title || "Untitled document"}</span>
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${getVisibilityBadgeColor(doc.visibility)}`}>
                          {doc.visibility || "PRIVATE"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {/* DAC: Only owner can change visibility */}
                        <select
                          value={doc.visibility || "PRIVATE"}
                          onChange={(e) => updateDocumentVisibility(doc.id, e.target.value)}
                          className="text-xs border rounded px-2 py-1"
                        >
                          <option value="PUBLIC">PUBLIC</option>
                          <option value="INTERNAL">INTERNAL</option>
                          <option value="PRIVATE">PRIVATE</option>
                        </select>
                        <button
                          onClick={async () => {
                            try {
                              await api.delete(`/documents/${doc.id}`);
                              const res = await api.get("/documents");
                              setDocuments(res.data || []);
                              setSuccess("Document deleted successfully!");
                              setTimeout(() => setSuccess(""), 3000);
                            } catch (err) {
                              const message = err?.response?.data?.message || "Failed to delete document";
                              setError(message);
                            }
                          }}
                          className="text-xs text-red-600 hover:underline px-2"
                        >
                          Delete
                        </button>
                      </div>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </div>
      ) : (
        <div>Loading profile...</div>
      )}
    </div>
  );
};

export default EmployeeProfile;
