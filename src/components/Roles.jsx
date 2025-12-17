import React, { useState } from "react";
import {
  useUsersWithRoles,
  useAssignRole,
  useRemoveRole,
} from "../api/roles";
import { Shield, UserRound, BadgeCheck, X, Plus } from "lucide-react";

const Roles = () => {
  const { data, isLoading } = useUsersWithRoles();
  const assignRole = useAssignRole();
  const removeRole = useRemoveRole();

  const [selectedUser, setSelectedUser] = useState(null);
  const [newRole, setNewRole] = useState("");

  if (isLoading) {
    return (
      <div className="p-6 flex justify-center">
        <div className="h-10 w-10 border-4 border-gray-300 border-t-blue-500 animate-spin rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* HEADER */}
      <h2 className="text-3xl font-bold flex items-center gap-2 mb-6">
        <Shield className="text-blue-600" /> Manage Roles
      </h2>

      <div className="overflow-x-auto rounded-xl shadow-lg border bg-white">
        <table className="w-full text-left">
          <thead className="bg-gray-100 text-gray-600 uppercase text-sm">
            <tr>
              <th className="p-4">User</th>
              <th className="p-4">Email</th>
              <th className="p-4">Roles</th>
              <th className="p-4">Actions</th>
            </tr>
          </thead>

          <tbody>
            {data?.map((user) => (
              <tr key={user.id} className="border-b hover:bg-gray-50">
                <td className="p-4 flex items-center gap-2 font-medium">
                  <UserRound size={18} className="text-gray-500" />
                  {user.username}
                </td>

                <td className="p-4 text-gray-700">{user.email}</td>

                {/* LIST ROLES */}
                <td className="p-4">
                  <div className="flex flex-wrap gap-2">
                    {user.roles.map((role) => (
                      <div
                        key={role.id}
                        className="flex items-center bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold gap-1"
                      >
                        <BadgeCheck size={14} />
                        {role.name}

                        {/* REMOVE ROLE BUTTON */}
                        <button
                          onClick={() =>
                            removeRole.mutate({
                              userId: user.id,
                              roleName: role.name,
                            })
                          }
                          className="ml-1 hover:text-red-500"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </td>

                {/* ASSIGN ROLE */}
                <td className="p-4">
                  <button
                    onClick={() => setSelectedUser(user)}
                    className="flex items-center gap-2 bg-green-600 text-white px-3 py-2 rounded-lg hover:bg-green-700"
                  >
                    <Plus size={16} /> Assign Role
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ASSIGN ROLE MODAL */}
      {selectedUser && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center">
          <div className="bg-white p-6 rounded-xl shadow-xl w-96">
            <h3 className="text-xl font-bold mb-4">
              Assign Role to {selectedUser.username}
            </h3>

            <input
              type="text"
              placeholder="Role name (e.g., Manager)"
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              className="w-full border p-2 mb-4 rounded"
            />

            <div className="flex justify-end gap-3">
              <button
                onClick={() => setSelectedUser(null)}
                className="px-4 py-2 bg-gray-200 rounded"
              >
                Cancel
              </button>

              <button
                onClick={() => {
                  assignRole.mutate({
                    userId: selectedUser.id,
                    roleName: newRole,
                  });
                  setSelectedUser(null);
                  setNewRole("");
                }}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Assign
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Roles;
