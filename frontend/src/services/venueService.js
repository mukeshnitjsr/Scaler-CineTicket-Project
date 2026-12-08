import apiClient from "./apiClient";

export const createVenue = async (payload) => {
  const { data } = await apiClient.post("/api/venues", payload);
  return data;
};

export const fetchAllVenues = async () => {
  const { data } = await apiClient.get("/api/venues");
  return data;
};

export const fetchVenuesByVendor = async (vendorId) => {
  const { data } = await apiClient.get(`/api/venues/vendor/${vendorId}`);
  return data;
};

export const modifyVenue = async (payload) => {
  const { data } = await apiClient.put("/api/venues", payload);
  return data;
};

export const removeVenue = async (venueId) => {
  const { data } = await apiClient.delete(`/api/venues/${venueId}`);
  return data;
};
