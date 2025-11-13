import axios from "axios";

const API_BASE = "https://localhost:7228/api";

export const fetchComplaints = async (userId: number) => {
  try {
    const res = await axios.get(`${API_BASE}/Complaints/user/${userId}`);
    return res.data;
  } catch (err: any) {
    // If backend returns 404 for "no complaints", treat it as an empty list
    if (axios.isAxiosError(err) && err.response?.status === 404) {
      return [];
    }
    // otherwise rethrow so callers can handle network/server errors
    throw err;
  }
};

export const submitComplaint = async (data: { title: string; description: string }) => {
  const res = await axios.post(`${API_BASE}/Complaints`, data);
  return res.data;
};
