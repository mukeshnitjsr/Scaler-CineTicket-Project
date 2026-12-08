import apiClient from "./apiClient";

export const createScreening = async (payload) => {
  const { data } = await apiClient.post("/api/screenings", payload);
  return data;
};

export const modifyScreening = async (payload) => {
  const { data } = await apiClient.put("/api/screenings", payload);
  return data;
};

export const removeScreening = async (payload) => {
  const { data } = await apiClient.post("/api/screenings/remove", payload);
  return data;
};

export const fetchScreeningsByVenue = async (payload) => {
  const { data } = await apiClient.post("/api/screenings/by-venue", payload);
  return data;
};

export const fetchVenuesByFilm = async (payload) => {
  const { data } = await apiClient.post("/api/screenings/by-film", payload);
  return data;
};

export const fetchScreeningById = async (payload) => {
  const { data } = await apiClient.post("/api/screenings/details", payload);
  return data;
};
