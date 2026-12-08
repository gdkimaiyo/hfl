import axios from "axios";
import { BACKEND_API } from "../secrets.config";
import type { FacilitySubmission } from "../types/facility.types";
import type { Coordinates } from "../types/user.types";

export const submitFacility = async (submission: FacilitySubmission): Promise<void> => {
  await axios.post(`${BACKEND_API}/api/v1/facilities/submissions`, submission, { timeout: 15000 });
};

export const getAllFacilities = async (
  page = 1,
  limit = 20,
  search = "",
  ownership = "both",
  city = "All",
  type = "",
) => {
  const response = await axios.get(`${BACKEND_API}/api/v1/facilities`, {
    params: { page, limit, search, ownership, city, type },
  });
  return response.data;
};

// Get suggested facilities
// Facilities that are in close proximity to the current visitor/user
// If userLocation is null, the API returns ONLY top facilities in Kenya
export const getSuggestedFacilities = async (userLocation: Coordinates | null) => {
  const params: Record<string, number> = {};

  if (userLocation) {
    params.longitude = userLocation[0];
    params.latitude = userLocation[1];
  }

  const response = await axios.get(`${BACKEND_API}/api/v1/facilities/suggested`, { params });
  return response.data;
};

// Get suggested facilities
// Facilities that are in close proximity to the current visitor/user
// If userLocation is null, the API returns ONLY top facilities in Kenya
export const getFacilitiesNearMe = async (userLocation: Coordinates | null, distance?: number) => {
  const params: Record<string, number> = {};

  if (distance) params.distance = distance;

  if (userLocation) {
    params.longitude = userLocation[0];
    params.latitude = userLocation[1];
  }

  const response = await axios.get(`${BACKEND_API}/api/v1/facilities/near-me`, { params });
  return response.data;
};
