"use client";

import { useState } from "react";
import axios from "axios";
import { useAuth } from "@/context/AuthContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/ui/ui/select";

interface ComplaintFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function ComplaintForm({
  isOpen,
  onClose,
  onSuccess,
}: ComplaintFormProps) {
  const { user } = useAuth();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [customCategory, setCustomCategory] = useState("");
  const [priority, setPriority] = useState<string | undefined>(undefined);
  const [location, setLocation] = useState("");
  const [nearestPopularPlace, setNearestPopularPlace] = useState("");
  const [scope, setScope] = useState<string | undefined>(undefined);
  const [taggedPersons, setTaggedPersons] = useState("");
  const [remarks, setRemarks] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [assignedDepartment, setAssignedDepartment] = useState<string | undefined>(undefined);
  const [customDepartment, setCustomDepartment] = useState("");
  const [mediaFiles, setMediaFiles] = useState<FileList | null>(null);
  const [loading, setLoading] = useState(false);
  const [category, setCategory] = useState<string | undefined>(undefined);

  const categories = [
    "Garbage",
    "Noise",
    "Streetlight",
    "Water",
    "Security",
    "Parking",
    "Maintenance",
    "Other",
  ];
  const priorities = ["Low", "Medium", "High", "Critical", "Emergency"];
  const scopes = ["Street", "Block", "Society", "AdminOnly"];
  const departments = [
    "Maintenance",
    "Security",
    "Cleaning",
    "Electricity",
    "Water Supply",
    "Waste Management",
    "Parking Control",
    "Admin Office",
    "Gardening",
    "Plumbing",
    "Other",
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMediaFiles(e.target.files);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
     if (!user?.id) {
      alert("Please log in to submit a complaint.");
      return;
    }
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("UserId", user.id.toString());
      formData.append("UserType", "Resident");
      formData.append("Title", title);
      formData.append("Description", description);
      formData.append("Category", category ?? "");
      if (category === "Other" && customCategory.trim()) {
        formData.append("CustomCategory", customCategory);
      }
      formData.append("Priority", priority ?? "");
      formData.append("Location", location);
      formData.append("NearestPopularPlace", nearestPopularPlace);
      formData.append("Scope", scope ?? "");
      formData.append("TaggedPersons", taggedPersons);
      formData.append("Remarks", remarks);
      formData.append("IsAnonymous", String(isAnonymous));
      formData.append("AssignedDepartment", assignedDepartment ?? "");
      if (assignedDepartment === "Other" && customDepartment.trim()) {
        formData.append("CustomDepartment", customDepartment);
      }
      if (mediaFiles) {
        for (let i = 0; i < mediaFiles.length; i++) {
          formData.append("MediaFiles", mediaFiles[i]);
        }
      }

      await axios.post("https://localhost:7228/api/Complaints", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert("Complaint submitted successfully!");
      setTitle("");
      setDescription("");
      setCategory("");
      setCustomCategory("");
      setPriority("");
      setLocation("");
      setNearestPopularPlace("");
      setScope("");
      setTaggedPersons("");
      setRemarks("");
      setIsAnonymous(false);
      setAssignedDepartment("");
      setCustomDepartment("");
      setMediaFiles(null);

      onSuccess();
      onClose();
    } catch (err) {
      console.error("Error submitting complaint:", err);
      alert("Failed to submit complaint. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Overlay */}
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
        onClick={onClose}
      ></div>

      {/* Popup */}
      <div className="relative w-full max-w-3xl bg-white/10 backdrop-blur-2xl border border-white/20 rounded-3xl shadow-2xl p-8 text-white animate-fadeIn z-10">
        <button
          onClick={onClose}
          className="absolute top-3 right-4 text-gray-300 hover:text-white text-2xl transition"
          type="button"
        >
          ✕
        </button>

        <h2 className="text-3xl font-semibold text-center mb-6 text-purple-400">
          Submit a Complaint
        </h2>

        <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-6">
          {/* Left */}
          <div className="flex flex-col gap-4">
            <input
              type="text"
              placeholder="Complaint Title"
              className="modern-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />

            <textarea
              placeholder="Describe your complaint..."
              className="modern-input min-h-[90px]"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />

            {/* Category */}
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger
                className="w-full bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-xl px-3 py-2 
               focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-400 
               hover:border-purple-400 hover:shadow-lg hover:shadow-purple-500/20 
               transition-all duration-200 ease-in-out"
              >
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent className="bg-white/10 backdrop-blur-2xl border border-white/20 text-white rounded-xl shadow-xl">
                {categories.map((cat) => (
                  <SelectItem
                    key={cat}
                    value={cat}
                    className="cursor-pointer px-3 py-2 hover:bg-purple-600/40 hover:text-white transition-all rounded-md"
                  >
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {category === "Other" && (
              <input
                type="text"
                placeholder="Custom Category"
                className="modern-input"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
              />
            )}

            {/* Priority */}
            <Select value={priority} onValueChange={setPriority}>
              <SelectTrigger
                className="w-full bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-xl px-3 py-2 
               focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-400 
               hover:border-purple-400 hover:shadow-lg hover:shadow-purple-500/20 
               transition-all duration-200 ease-in-out"
              >
                <SelectValue placeholder="Select Priority" />
              </SelectTrigger>
              <SelectContent className="bg-white/10 backdrop-blur-2xl border border-white/20 text-white rounded-xl shadow-xl">
                {priorities.map((p) => (
                  <SelectItem
                    key={p}
                    value={p}
                    className="cursor-pointer px-3 py-2 hover:bg-purple-600/40 hover:text-white transition-all rounded-md"
                  >
                    {p} Priority
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Scope */}
            <Select value={scope} onValueChange={setScope}>
              <SelectTrigger
                className="w-full bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-xl px-3 py-2 
               focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-400 
               hover:border-purple-400 hover:shadow-lg hover:shadow-purple-500/20 
               transition-all duration-200 ease-in-out"
              >
                <SelectValue placeholder="Select Scope" />
              </SelectTrigger>
              <SelectContent className="bg-white/10 backdrop-blur-2xl border border-white/20 text-white rounded-xl shadow-xl">
                {scopes.map((s) => (
                  <SelectItem
                    key={s}
                    value={s}
                    className="cursor-pointer px-3 py-2 hover:bg-purple-600/40 hover:text-white transition-all rounded-md"
                  >
                    {s}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Right */}
          <div className="flex flex-col gap-4">
            <input
              type="text"
              placeholder="Location"
              className="modern-input"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />

            <input
              type="text"
              placeholder="Nearest Popular Place"
              className="modern-input"
              value={nearestPopularPlace}
              onChange={(e) => setNearestPopularPlace(e.target.value)}
            />

            <input
              type="text"
              placeholder="Tagged Persons (optional)"
              className="modern-input"
              value={taggedPersons}
              onChange={(e) => setTaggedPersons(e.target.value)}
            />

            <textarea
              placeholder="Additional Remarks (optional)"
              className="modern-input min-h-[80px]"
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
            />

            {/* Department */}
            <Select
              value={assignedDepartment}
              onValueChange={setAssignedDepartment}
            >
              <SelectTrigger
                className="w-full bg-white/10 backdrop-blur-xl border border-white/20 text-white rounded-xl px-3 py-2 
               focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-400 
               hover:border-purple-400 hover:shadow-lg hover:shadow-purple-500/20 
               transition-all duration-200 ease-in-out"
              >
                <SelectValue placeholder="Select Department" />
              </SelectTrigger>
              <SelectContent className="bg-white/10 backdrop-blur-2xl border border-white/20 text-white rounded-xl shadow-xl">
                {departments.map((dept) => (
                  <SelectItem
                    key={dept}
                    value={dept}
                    className="cursor-pointer px-3 py-2 hover:bg-purple-600/40 hover:text-white transition-all rounded-md"
                  >
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {assignedDepartment === "Other" && (
              <input
                type="text"
                placeholder="Custom Department"
                className="modern-input"
                value={customDepartment}
                onChange={(e) => setCustomDepartment(e.target.value)}
              />
            )}

            <label className="flex items-center gap-2 text-sm text-gray-300">
              <input
                type="checkbox"
                checked={isAnonymous}
                onChange={(e) => setIsAnonymous(e.target.checked)}
                className="w-4 h-4 accent-purple-500"
              />
              Submit Anonymously
            </label>

            <input
              type="file"
              multiple
              accept="image/*,video/*"
              onChange={handleFileChange}
              className="file"
            />
          </div>

          <div className="col-span-2 flex justify-center mt-6">
            <button
              type="submit"
              disabled={loading}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700 transition-all font-semibold disabled:opacity-60 shadow-lg"
            >
              {loading ? "Submitting..." : "Submit Complaint"}
            </button>
          </div>
        </form>
      </div>

      <style jsx>{`
        .modern-input {
          padding: 0.75rem 1rem;
          border-radius: 0.75rem;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: white;
          outline: none;
          transition: all 0.2s ease-in-out;
        }
        .modern-input:focus {
          border-color: rgba(168, 85, 247, 0.7);
          box-shadow: 0 0 10px rgba(168, 85, 247, 0.3);
        }

        .modern-select {
          width: 100%;
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: white;
          border-radius: 0.75rem;
          padding: 0.5rem 1rem;
          transition: all 0.2s ease-in-out;
        }

        .modern-select-content {
          background: rgba(255, 255, 255, 0.1);
          backdrop-filter: blur(20px);
          border: 1px solid rgba(255, 255, 255, 0.2);
          color: white;
          border-radius: 0.75rem;
          box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
        }

        .modern-option {
          cursor: pointer;
          padding: 0.5rem 1rem;
          transition: all 0.2s ease;
        }

        .modern-option:hover {
          background: rgba(168, 85, 247, 0.4);
          color: white;
        }

        .file {
          font-size: 0.875rem;
          color: #e5e7eb;
        }

        .file::file-selector-button {
          background: linear-gradient(to right, #a855f7, #6366f1);
          color: white;
          padding: 0.5rem 1rem;
          border-radius: 0.5rem;
          border: none;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.2s;
        }

        .file::file-selector-button:hover {
          background: linear-gradient(to right, #9333ea, #4338ca);
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out;
        }
      `}</style>
    </div>
  );
}
