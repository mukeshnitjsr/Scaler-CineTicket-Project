import apiClient from "./apiClient";

export const fetchAllFilms = async () => {
  const { data } = await apiClient.get("/api/films");
  return data;
};

export const fetchFilmById = async (id) => {
  const { data } = await apiClient.get(`/api/films/${id}`);
  return data;
};

export const createFilm = async (payload) => {
  const { data } = await apiClient.post("/api/films", payload);
  return data;
};

export const modifyFilm = async (payload) => {
  const { data } = await apiClient.put("/api/films", payload);
  return data;
};

export const removeFilm = async (payload) => {
  const { data } = await apiClient.delete("/api/films", { data: payload });
  return data;
};
