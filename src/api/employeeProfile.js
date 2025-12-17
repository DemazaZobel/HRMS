import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "./axios";

// Fetch all employee profiles
export const useEmployeeProfiles = () =>
  useQuery({
    queryKey: ["employeeProfiles"],
    queryFn: async () => {
      const res = await api.get("/employee-profiles");
      console.log("Fetched employee profiles:", res.data);
      return res.data;
    },
  });

// Create new profile
export const useCreateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      const res = await api.post("/employee-profiles", data);
      return res.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["employeeProfiles"] }),
  });
};

// Update profile
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, data }) => {
      const res = await api.put(`/employee-profiles/${id}`, data);
      return res.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["employeeProfiles"] }),
  });
};

// Delete profile
export const useDeleteProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/employee-profiles/${id}`);
      return res.data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["employeeProfiles"] }),
  });
};
