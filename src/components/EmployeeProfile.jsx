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

  const { data: profiles } = useEmployeeProfiles();
  const { data: departments } = useDepartments();
  const { data: users } = useShareTargets();

  const createProfileMutation = useCreateProfile();
  const updateProfileMutation = useUpdateProfile();

  const [profile, setProfile] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedUserIds, setSelectedUserIds] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [error, setError] = useState("");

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
        // don't override profile errors
      }
    };

    fetchProfile();
    fetchDocuments();
  }, [userId, token]);

  const handleShareChange = (e) => {
    const options = Array.from(e.target.selectedOptions);
    setSelectedUserIds(options.map((opt) => opt.value));
  };

  // File upload handler
  const uploadDocument = async () => {
    if (!selectedFile) return setError("No file selected");

    const formData = new FormData();
    formData.append("file", selectedFile);
    if (selectedUserIds.length > 0) {
      formData.append("shared_with", selectedUserIds.join(",")); // comma-separated user IDs
    }

    try {
      const res = await api.post("/documents", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      console.log("File uploaded:", res.data);
      setSelectedFile(null); // reset file input
      setSelectedUserIds([]);
      setError("");

      // refresh documents list
      const docsRes = await api.get("/documents");
      setDocuments(docsRes.data || []);
    } catch (err) {
      console.error("Failed to upload document:", err?.response || err);
      const message =
        err?.response?.data?.message ||
        `Failed to upload document (${err?.response?.status || "network error"})`;
      setError(message);
    }
  };

  return (
    <div className="p-8 bg-neutral_gray-50 min-h-screen">
      <h1 className="text-2xl font-bold mb-6 text-deep_blue-200">My Profile</h1>

      {error && <div className="text-red-500 mb-4">{error}</div>}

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

          {/* File upload */}
          <div>
            <label className="font-semibold">Upload Document:</label>
            <input
              type="file"
              onChange={(e) => setSelectedFile(e.target.files[0])}
              className="block mt-2"
            />
            <div className="mt-2">
              <label className="font-semibold text-sm block mb-1">
                Who can see this document?
              </label>
              <select
                multiple
                value={selectedUserIds}
                onChange={handleShareChange}
                className="mt-1 border rounded px-2 py-1 w-full h-24"
              >
                {users?.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.username} ({u.email})
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Leave empty to keep it private (only you can access it). Hold
                Ctrl (Windows) or Cmd (Mac) to select multiple users.
              </p>
            </div>
            <button
              onClick={uploadDocument}
              className="mt-2 bg-primary_orange/80 text-white px-4 py-2 rounded hover:bg-primary_orange-200"
            >
              Upload
            </button>
          </div>

          {/* Previously uploaded / shared documents */}
          <div className="mt-6">
            <h2 className="text-lg font-semibold mb-2">My Documents</h2>
            {documents.length === 0 ? (
              <p className="text-sm text-gray-600">
                No documents uploaded or shared with you yet.
              </p>
            ) : (
              <ul className="space-y-1 text-sm">
                {documents.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex items-center justify-between border rounded px-3 py-1 bg-gray-50"
                  >
                    <span>{doc.title || "Untitled document"}</span>
                    {doc.owner_id === userId && (
                      <button
                        onClick={async () => {
                          try {
                            await api.delete(`/documents/${doc.id}`);
                            const res = await api.get("/documents");
                            setDocuments(res.data || []);
                          } catch (err) {
                            console.error("Failed to delete document:", err?.response || err);
                            const message =
                              err?.response?.data?.message ||
                              `Failed to delete document (${err?.response?.status || "network error"})`;
                            setError(message);
                          }
                        }}
                        className="text-xs text-red-600 hover:underline"
                      >
                        Delete
                      </button>
                    )}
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
