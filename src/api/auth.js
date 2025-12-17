import { useMutation } from "@tanstack/react-query";
import api from "./axios";

export const useLogin = () =>
  useMutation({
    mutationFn: async (data) => {
      const res = await api.post("/auth/login", data);
      return res.data;
    },
  });

export const useSignup = () =>
  useMutation({
    mutationFn: async (data) => {
      const res = await api.post("/auth/signup", data);
      return res.data;
    },
  });
