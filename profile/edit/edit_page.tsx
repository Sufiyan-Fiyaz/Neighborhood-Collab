"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import LoaderOverlay from "@/Loader/LoaderOverlay";

export default function EditProfilePage() {
  const router = useRouter();
  const { user: loggedInUser } = useAuth();
  const [user, setUser] = useState<any>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    dob: "",
    gender: "",
    bio: "",
    profileImage: "",
    imageFile: null as File | null,
  });
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState<string>("");

  // ✅ Fetch current user profile
  const fetchUser = async () => {
    try {
      const res = await fetch(`https://localhost:7228/api/User/${loggedInUser?.id}`);
      if (!res.ok) throw new Error("Failed to load profile");
      const data = await res.json();
      setUser(data);
      setForm({
        name: data.name || "",
        email: data.email || "",
        phone: data.phone || "",
        dob: data.dob ? data.dob.split("T")[0] : "",
        gender: data.gender || "",
        bio: data.bio || "",
        profileImage: data.profileImage || "",
        imageFile: null,
      });
      setPreview(data.profileImage ? `https://localhost:7228${data.profileImage}` : "/default-avatar.png");
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (loggedInUser) fetchUser();
  }, [loggedInUser]);

  // ✅ Handle update
  const handleUpdate = async () => {
    if (!user?.id) return alert("User not found");
    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("name", form.name);
      formData.append("email", form.email);
      formData.append("phone", form.phone);
      formData.append("dob", form.dob);
      formData.append("gender", form.gender);
      formData.append("bio", form.bio);
      if (form.imageFile) formData.append("image", form.imageFile);

      const res = await fetch(
        `https://localhost:7228/api/User/update-profile-with-image/${user.id}`,
        { method: "PUT", body: formData }
      );

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Update failed");

      // ✅ Fetch latest data after update to avoid old cache
      await fetchUser();

      router.push("/profile");
    } catch (err) {
      console.error(err);
      alert("Profile update failed");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => router.push("/profile");

  // if (!user)
  //   return (
  //     <div className="min-h-screen flex items-center justify-center text-gray-400 bg-black">
  //       Loading profile...
  //     </div>
  //   );

  return (
    <div className="min-h-screen bg-black flex justify-center items-start pt-16 px-4">
  
    {loading && <LoaderOverlay />} {/* ✅ show loader only when loading */}
    
      <div className="bg-gray-900 rounded-3xl p-8 max-w-md w-full shadow-xl">
        <div className="flex flex-col items-center gap-4">
          {/* Profile Image */}
          <div className="relative w-32 h-32">
            <Image
              src={preview || "/default-avatar.png"}
              alt="Profile"
              fill
              className="rounded-full object-cover border-4 border-purple-600"
            />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0] || null;
                setForm({ ...form, imageFile: file });
                if (file) setPreview(URL.createObjectURL(file));
              }}
              className="absolute bottom-0 right-0 w-10 h-10 opacity-90 cursor-pointer rounded-full bg-purple-600 p-1"
            />
          </div>

          {/* Profile Info Form */}
          <div className="w-full flex flex-col gap-4 mt-2">
            <input
              type="text"
              placeholder="Name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="bg-gray-800 px-4 py-3 rounded-xl w-full text-white focus:ring-2 focus:ring-purple-500 outline-none transition"
            />
            <input
              type="email"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="bg-gray-800 px-4 py-3 rounded-xl w-full text-white focus:ring-2 focus:ring-purple-500 outline-none transition"
            />
            <input
              type="text"
              placeholder="Phone"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="bg-gray-800 px-4 py-3 rounded-xl w-full text-white focus:ring-2 focus:ring-purple-500 outline-none transition"
            />
            <input
              type="date"
              value={form.dob}
              onChange={(e) => setForm({ ...form, dob: e.target.value })}
              className="bg-gray-800 px-4 py-3 rounded-xl w-full text-white focus:ring-2 focus:ring-purple-500 outline-none transition"
            />
            <select
              value={form.gender}
              onChange={(e) => setForm({ ...form, gender: e.target.value })}
              className="bg-gray-800 px-4 py-3 rounded-xl w-full text-white focus:ring-2 focus:ring-purple-500 outline-none transition"
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>

            <textarea
              placeholder="Write your bio..."
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className="bg-gray-800 px-4 py-3 rounded-xl w-full text-white resize-none focus:ring-2 focus:ring-purple-500 outline-none transition"
            />

            <div className="flex justify-between gap-4">
              <button
                onClick={handleCancel}
                className="flex-1 px-4 py-2 bg-gray-700 rounded-xl hover:bg-gray-600 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdate}
                disabled={loading}
                className="flex-1 px-4 py-2 bg-purple-600 rounded-xl hover:bg-purple-700 transition"
              >
                {loading ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
