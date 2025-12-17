import React, { useState, useEffect } from "react";
import { useEmployeeProfiles, useCreateProfile, useUpdateProfile } from "../api/employeeProfile";
import { useDepartments } from "../api/department";
import { jwtDecode } from "jwt-decode";
import api from "../api/axios";

const EmployeeProfile = () => {
  const token = localStorage.getItem("token");
  const decoded = token ? jwtDecode(token) : null;
  const userId = decoded?.id;

  const { data: profiles } = useEmployeeProfiles();
  const { data: departments } = useDepartments();

  const createProfileMutation = useCreateProfile();
  const updateProfileMutation = useUpdateProfile();

  const [profile, setProfile] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState("");

  // Fetch current user's profile
  useEffect(() => {
    if (!userId) return;

    const fetchProfile = async () => {
      try {
        const res = await api.get(`/employee-profiles/${userId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setProfile(res.data);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch profile.");
      }
    };

    fetchProfile();
  }, [userId, token]);

  // File upload handler
  const uploadDocument = async () => {
    if (!selectedFile) return setError("No file selected");

    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("employee_id", userId); // connect file to user

    try {
      const res = await api.post("/documents", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });
      console.log("File uploaded:", res.data);
      setSelectedFile(null); // reset file input
    } catch (err) {
      console.error(err);
      setError("Failed to upload document.");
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
            <span className="ml-2">{profile.name}</span>
          </div>
          <div>
            <label className="font-semibold">Email:</label>
            <span className="ml-2">{profile.email}</span>
          </div>
          <div>
            <label className="font-semibold">Department:</label>
            <span className="ml-2">{profile.department?.name}</span>
          </div>

          {/* File upload */}
          <div>
            <label className="font-semibold">Upload Document:</label>
            <input
              type="file"
              onChange={(e) => setSelectedFile(e.target.files[0])}
              className="block mt-2"
            />
            <button
              onClick={uploadDocument}
              className="mt-2 bg-primary_orange/80 text-white px-4 py-2 rounded hover:bg-primary_orange-200"
            >
              Upload
            </button>
          </div>
        </div>
      ) : (
        <div>Loading profile...</div>
      )}
    </div>
  );
};

export default EmployeeProfile;
