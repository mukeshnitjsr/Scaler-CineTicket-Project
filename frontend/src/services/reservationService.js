import apiClient from "./apiClient";

export const createPaymentIntent = async (payload) => {
  const { data } = await apiClient.post("/api/reservations/create-intent", payload);
  return data;
};

export const bookSeats = async (payload) => {
  const { data } = await apiClient.post("/api/reservations/book", payload);
  return data;
};

export const fetchMyReservations = async () => {
  const { data } = await apiClient.get("/api/reservations/my-bookings");
  return data;
};
