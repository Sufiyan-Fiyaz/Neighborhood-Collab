import axios from "axios";

const API_BASE = "https://localhost:7228/api";

export const fetchComplaints = async (userId: number) => {
  const res = await axios.get(`${API_BASE}/Complaints/user/${userId}`);
  return res.data;
};

export const submitComplaint = async (data: { title: string; description: string }) => {
  const res = await axios.post(`${API_BASE}/Complaints`, data);
  return res.data;
};
