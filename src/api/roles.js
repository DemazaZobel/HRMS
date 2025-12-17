import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "./axios";

// --------------------------------------
// Fetch all users with their roles
// --------------------------------------
export const useUsersWithRoles = () => {
  return useQuery({
    queryKey: ["usersWithRoles"],
    queryFn: async () => {
      const { data } = await api.get("/roles/users-with-roles");
      return data;
    }
  });
};

// --------------------------------------
// Assign role
// --------------------------------------
export const useAssignRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, roleName }) => {
      return await api.post("/roles/assign", {
        user_id: userId,
        role_name: roleName
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["usersWithRoles"]);
    }
  });
};

// --------------------------------------
// Remove role
// --------------------------------------
export const useRemoveRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ userId, roleName }) => {
      return await api.post("/roles/remove", {
        user_id: userId,
        role_name: roleName
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["usersWithRoles"]);
    }
  });
};
