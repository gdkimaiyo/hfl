import axios from "axios";
import { BACKEND_API } from "../secrets.config";
import type { FacilityDetails, FacilitySubmission, SimilarFacility } from "../types/facility.types";
import type { Coordinates } from "../types/user.types";

const submissionsUrl = `${BACKEND_API}/api/v1/facilities/submissions`;

export const getFacilityDetails = async (
  id: string,
  signal: AbortSignal,
): Promise<FacilityDetails> => {
  const response = await axios.get<{ data: FacilityDetails }>(
    `${BACKEND_API}/api/v1/facilities/${encodeURIComponent(id)}`,
    { signal, timeout: 15000 },
  );
  return response.data.data;
};

export const getSimilarFacilities = async (
  id: string,
  signal: AbortSignal,
): Promise<SimilarFacility[]> => {
  const response = await axios.get<{ data: SimilarFacility[] }>(
    `${BACKEND_API}/api/v1/facilities/${encodeURIComponent(id)}/similar`,
    { signal, timeout: 15000 },
  );
  return response.data.data;
};

export const requestFacilityVerification = async (
  submission: FacilitySubmission,
): Promise<string> => {
  const response = await axios.post<{ data: { verificationId: string } }>(
    `${submissionsUrl}/verification`,
    submission,
    { timeout: 45000 },
  );
  return response.data.data.verificationId;
};

export const submitFacility = async (
  submission: FacilitySubmission,
  verificationId: string,
  code: string,
): Promise<void> => {
  await axios.post(submissionsUrl, { ...submission, verificationId, code }, { timeout: 15000 });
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
