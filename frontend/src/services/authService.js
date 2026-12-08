import apiClient from "./apiClient";

export const signIn = async (credentials) => {
  const { data } = await apiClient.post("/api/auth/signin", credentials);
  return data;
};

export const signUp = async (details) => {
  const { data } = await apiClient.post("/api/auth/signup", details);
  return data;
};

export const fetchProfile = async () => {
  const { data } = await apiClient.get("/api/auth/profile");
  return data;
};

export const requestOtp = async (payload) => {
  const { data } = await apiClient.patch("/api/auth/forgot-password", payload);
  return data;
};

export const resetPassword = async (payload, email) => {
  const { data } = await apiClient.patch(`/api/auth/reset-password/${email}`, payload);
  return data;
};
