"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { User } from "@/types/profile_interface";
import axios from "axios";

export default function FeedForm() {
  const [showModal, setShowModal] = useState(false);
  const [postText, setPostText] = useState("");
  const [showOptionsPopup, setShowOptionsPopup] = useState(false);
  const [wasModalOpenBeforeOptions, setWasModalOpenBeforeOptions] =
    useState(false);
  const router = useRouter();
  // get auth user from context (like your profile file)
  const { user: authUser } = useAuth();
  const [user, setUser] = useState<User | null>(authUser);
  const [loadingUser, setLoadingUser] = useState(false);
  const [showAudiencePopup, setShowAudiencePopup] = useState(false);
  const [selectedAudience, setSelectedAudience] = useState("Friends");
  const [wasModalOpenBeforeAudience, setWasModalOpenBeforeAudience] =
    useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [filePreviews, setFilePreviews] = useState<string[]>([]);
  const [content, setContent] = useState("");
  const [feeling, setFeeling] = useState("");
  const [activity, setActivity] = useState("");
  const [showPopup, setShowPopup] = useState(false);
  const [loading, setLoading] = useState(false);

  //  Helper to handle any image path safely
  const getImageSrc = (img?: string | null) => {
    if (!img) return "/profile-placeholder.png";
    if (/^https?:\/\//i.test(img)) return img;
    if (img.startsWith("/")) return `https://localhost:7228${img}`;
    return `https://localhost:7228/${img}`;
  };

  // Fetch user details from backend (same as profile)
  useEffect(() => {
    const userId = localStorage.getItem("userId");
    if (!userId) return;

    const fetchUser = async () => {
      setLoadingUser(true);
      try {
        const res = await fetch(`https://localhost:7228/api/User/${userId}`);
        if (!res.ok) throw new Error("Failed to fetch user");
        const data: User = await res.json();
        setUser(data);
      } catch (err) {
        console.error("FeedForm: failed to fetch user", err);
      } finally {
        setLoadingUser(false);
      }
    };

    fetchUser();
  }, []);

  const handleSubmit = async () => {
    // Basic validation
    if (postText.trim() === "" && selectedFiles.length === 0 && !feeling && !activity) {
      alert("Write something or add media before posting!");
      return;
    }

    //Get logged-in user ID from local storage
    const userId = localStorage.getItem("userId");
    if (!userId) {
      alert("User not logged in!");
      return;
    }

    // Build FormData
    const formData = new FormData();
    formData.append("UserId", userId); // must match backend DTO casing
    formData.append("Content", postText);
    formData.append("Audience", selectedAudience || "Public");

    // (optional fields)
    if (feeling) formData.append("Feeling", feeling);
    if (activity) formData.append("Activity", activity);

    // Match backend field name: MediaFiles
    selectedFiles.forEach((file) => formData.append("MediaFiles", file));

    // Debugging — log all FormData entries to ensure everything is being sent
    for (let pair of formData.entries()) {
      console.log(`${pair[0]}:`, pair[1]);
    }

    try {
      setLoading(true);

      // Send request to backend API
      const response = await axios.post(
        "https://localhost:7228/api/Posts/create",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log("API Response:", response.data);
      alert("Post created successfully!");

      // Reset form after successful post
      setPostText("");
      setContent("");
      setSelectedFiles([]);
      setFilePreviews([]);
      setFeeling("");
      setActivity("");
    } catch (err) {
      console.error("Error creating post:", err);
      alert("Error creating post");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseModal = () => {
    // Close the modal
    setShowModal(false);

    // Reset all states
    setPostText("");
    setContent("");
    setSelectedFiles([]);
    setFilePreviews([]);
    setFeeling("");
    setActivity("");
    setSelectedAudience("Friends");
  };

  // This function handles selecting MULTIPLE files and showing their previews
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const selected = Array.from(files);
    setSelectedFiles((prev) => [...prev, ...selected]);
    const previews = selected.map((file) => URL.createObjectURL(file));
    setFilePreviews((prev) => [...prev, ...previews]);
    setShowOptionsPopup(false);
    setShowModal(true);
    e.target.value = "";
  };

  // NEW: handlers to coordinate the two popups
  const openOptionsPopup = () => {
    setWasModalOpenBeforeOptions(showModal);
    setShowModal(false);
    setShowOptionsPopup(true);
  };

  const closeOptionsPopup = () => {
    setShowOptionsPopup(false);
    if (wasModalOpenBeforeOptions) {
      setShowModal(true);
    }
    setWasModalOpenBeforeOptions(false);
  };

  const openAudiencePopup = () => {
    setWasModalOpenBeforeAudience(showModal);
    setShowModal(false);
    setShowAudiencePopup(true);
  };

  const closeAudiencePopup = () => {
    setShowAudiencePopup(false);
    if (wasModalOpenBeforeAudience) {
      setShowModal(true);
    }
    setWasModalOpenBeforeAudience(false);
  };

  const handleAudienceSelect = (audience: string) => {
    setSelectedAudience(audience);
    closeAudiencePopup();
  };

  // Audience options with icons
  const audienceOptions = [
    {
      value: "Public",
      label: "Public",
      icon: "🌍",
      description: "Anyone on or off Facebook",
    },
    {
      value: "Friends",
      label: "Friends",
      icon: "👥",
      description: "Your friends on Facebook",
    },
    {
      value: "Friends except",
      label: "Friends except...",
      icon: "🚫",
      description: "Friends; except...",
    },
    { value: "Only me", label: "Only me", icon: "🔒", description: "Only me" },
    {
      value: "Custom",
      label: "Custom",
      icon: "⚙️",
      description: "Specific friends or lists",
    },
  ];

  return (
    <>
      <div className="w-full bg-gray-900 border border-gray-800 rounded-2xl p-4 shadow-md">
        <div className="flex items-center gap-3">
          {/* Profile image (click redirects to profile) */}
          <div
            onClick={() => router.push("/profile")}
            className="cursor-pointer transition-transform hover:scale-105"
          >
            <Image
              src={getImageSrc(user?.profileImage)}
              alt={user?.name || "Profile"}
              width={45}
              height={45}
              unoptimized
              onError={(e: any) =>
                (e.currentTarget.src = "/profile-placeholder.png")
              }
              className="rounded-full border border-gray-700 object-cover"
            />
          </div>

          {/* Placeholder text (opens modal on click) */}
          <div
            onClick={() => setShowModal(true)}
            className="flex-1 bg-gray-800/70 hover:bg-gray-800 text-gray-400 px-5 py-3 rounded-full transition cursor-pointer"
          >
            {loadingUser
              ? "Loading..."
              : `What's on your mind, ${user?.name?.split(" ")[0] ?? "there"}?`}
          </div>
        </div>

        <div className="flex justify-around mt-4 border-t border-gray-800 pt-3 text-sm text-gray-400">
          {/* Hidden input */}
          <input
            type="file"
            accept="image/*,video/*"
            multiple
            className="hidden"
            id="fileInput"
            onChange={handleFileChange}
          />

          {/* Button that triggers input */}
          <button
            className="flex items-center gap-2 hover:text-green-400 transition"
            onClick={() => document.getElementById("fileInput")?.click()}
          >
            <Image
              src="https://static.xx.fbcdn.net/rsrc.php/v4/y7/r/Ivw7nhRtXyo.png?_nc_eui2=AeFLjyud_jmADssb7VQ8fpWckBVQC4m7dx6QFVALibt3HjVJYh_BkWMtIdIurhkwU5PtxrEBtgq-1htJgoGix3gM"
              alt="Photo/video"
              width={20}
              height={20}
              unoptimized
              className="object-contain"
            />{" "}
            <span>Photo/video</span>
          </button>

          <button className="flex items-center gap-2 hover:text-yellow-400 transition">
            <Image
              src="https://static.xx.fbcdn.net/rsrc.php/v4/yd/r/Y4mYLVOhTwq.png?_nc_eui2=AeGMJYnK-gRgJysSIhCTH-xUfPQ6N5_OUfV89Do3n85R9eKQpyRcFjQQXesrR-L3nTUeURz7lkD_07BHGhN_L9kK"
              alt="Feeling/activity"
              width={20}
              height={20}
              unoptimized
              className="object-contain"
            />{" "}
            <span>Feeling/activity</span>
          </button>
          <button className="flex items-center gap-2 hover:text-red-400 transition">
            <Image
              src="https://static.xx.fbcdn.net/rsrc.php/v4/y1/r/8zlaieBcZ72.png?_nc_eui2=AeFRrQtouw-PY8WOa7KzuoKBu7QmHo__KE27tCYej_8oTZeYJN2eE7G0XPYE-kL2NrCDqShmnQ28bLlSY1a-Yb_a"
              alt="Check in"
              width={20}
              height={20}
              unoptimized
              className="object-contain"
            />{" "}
            <span>Check in</span>
          </button>
        </div>
      </div>

      {/* --- Post Creation Modal --- */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-gray-900 text-white w-[95%] max-w-lg rounded-2xl shadow-2xl p-6 relative"
            >
              <button
                onClick={handleCloseModal}
                className="absolute top-3 right-3 text-gray-400 hover:text-white"
              >
                ✕
              </button>

              <h2 className="text-xl font-semibold mb-4 text-center bg-gradient-to-r from-purple-400 to-blue-500 bg-clip-text text-transparent">
                Create Post
              </h2>

              {/* Profile info */}
              <div className="flex items-center gap-3 mb-4">
                <Image
                  src={getImageSrc(user?.profileImage)}
                  alt={user?.name || "Profile"}
                  width={56}
                  height={56}
                  unoptimized
                  onError={(e: any) =>
                    (e.currentTarget.src = "/profile-placeholder.png")
                  }
                  className="rounded-full border border-gray-700 object-cover shadow-md"
                />
                <div>
                  <h3 className="font-medium text-gray-200">
                    {user?.name || "Neighborhood User"}
                  </h3>
                  <span
                    onClick={openAudiencePopup}
                    className="text-sm text-gray-400 bg-gray-800 px-3 py-1 rounded-md cursor-pointer hover:bg-gray-700 transition inline-block"
                  >
                    {selectedAudience} ▾
                  </span>
                </div>
              </div>

              {/* Textarea */}
              <textarea
                rows={4}
                placeholder="What's on your mind?"
                value={postText}
                onChange={(e) => setPostText(e.target.value)}
                className="w-full bg-gray-800/50 text-gray-200 p-3 rounded-lg resize-none focus:ring-2 focus:ring-purple-600 outline-none"
              />
              {filePreviews.length > 0 && (
                <div
                  className="
                  mt-3 
                  grid grid-cols-3 sm:grid-cols-4 gap-2 
                  max-h-44 overflow-y-auto rounded-lg 
                bg-gray-800/50 border border-gray-700 
                  p-2 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-gray-900
                  "
                  style={{
                    scrollbarColor: "#374151 #111827", // gray-700 thumb on gray-900 track
                    scrollbarWidth: "thin",
                  }}
                >
                  {filePreviews.map((preview, index) => (
                    <div
                      key={index}
                      className="
          relative w-full rounded-lg overflow-hidden 
          border border-gray-700 h-24 sm:h-28
          hover:border-purple-600/40 transition-all duration-150
        "
                    >
                      {selectedFiles[index].type.startsWith("video") ? (
                        <video
                          src={preview}
                          controls
                          className="w-full h-full object-cover rounded-lg"
                        />
                      ) : (
                        <Image
                          src={preview}
                          alt={`preview-${index}`}
                          fill
                          unoptimized
                          className="object-cover"
                        />
                      )}

                      {/* Remove Button */}
                      <button
                        onClick={() => {
                          setSelectedFiles((prev) =>
                            prev.filter((_, i) => i !== index)
                          );
                          setFilePreviews((prev) =>
                            prev.filter((_, i) => i !== index)
                          );
                        }}
                        className="
            absolute top-1 right-1 bg-black/70 text-xs px-2 py-1 
            rounded-full hover:bg-purple-600/60 transition
          "
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add Media / Icons */}
              <div className="flex items-center justify-between mt-4 p-3 border border-gray-700/70 rounded-xl bg-gray-900/40 backdrop-blur-sm relative transition-all duration-300 hover:border-gray-600">
                {/* Left Text */}
                <span
                  className="text-gray-300 text-sm font-medium cursor-pointer hover:text-gray-100 transition"
                  onClick={openOptionsPopup}
                >
                  Add to your post
                </span>

                {/* Icon Row */}
                <div className="flex gap-5 text-xl relative">
                  {/* Utility Class for Tooltip */}
                  {[
                    {
                      src: "https://static.xx.fbcdn.net/rsrc.php/v4/y7/r/Ivw7nhRtXyo.png",
                      color: "text-green-400",
                      label: "Photo/Video",
                      onClick: () =>
                        document.getElementById("fileInput")?.click(),
                    },
                    {
                      src: "https://static.xx.fbcdn.net/rsrc.php/v4/yq/r/b37mHA1PjfK.png",
                      color: "text-blue-400",
                      label: "TagFriends",
                    },
                    {
                      src: "https://static.xx.fbcdn.net/rsrc.php/v4/y1/r/8zlaieBcZ72.png",
                      color: "text-blue-400",
                      label: "CheckIn",
                    },
                    {
                      src: "https://static.xx.fbcdn.net/rsrc.php/v4/yd/r/Y4mYLVOhTwq.png",
                      color: "text-yellow-400",
                      label: "Feeling/Activity",
                    },
                    {
                      src: "https://static.xx.fbcdn.net/rsrc.php/v4/yT/r/q7MiRkL7MLC.png",
                      color: "text-pink-400",
                      label: "GIF",
                    },
                  ].map((item, index) => (
                    <div key={index} className="relative group">
                      <span
                        className={`${item.color} cursor-pointer hover:scale-110 transition-transform duration-200`}
                        onClick={item.onClick}
                      >
                        <Image
                          src={item.src}
                          alt={item.label}
                          width={22}
                          height={22}
                          unoptimized
                          className="object-contain"
                        />
                      </span>

                      {/* ✨ Tooltip */}
                      <div className="absolute bottom-9 left-1/2 -translate-x-1/2 bg-gray-800/95 backdrop-blur-sm text-white text-xs font-medium px-3 py-1.5 rounded-lg shadow-lg border border-gray-700 opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 group-hover:-translate-y-1 transition-all duration-200 ease-out">
                        {item.label}
                        <div className="absolute left-1/2 bottom-[-4px] -translate-x-1/2 w-2 h-2 bg-gray-800 rotate-45 border-b border-r border-gray-700"></div>
                      </div>
                    </div>
                  ))}

                  {/* ⋯ More */}
                  <div className="relative group">
                    <span
                      onClick={openOptionsPopup}
                      className="text-gray-400 cursor-pointer text-lg hover:text-gray-200 transition"
                    >
                      ⋯
                    </span>

                    <div className="absolute bottom-9 left-1/2 -translate-x-1/2 bg-gray-800/95 backdrop-blur-sm text-white text-xs font-medium px-3 py-1.5 rounded-lg shadow-lg border border-gray-700 opacity-0 scale-90 group-hover:opacity-100 group-hover:scale-100 group-hover:-translate-y-1 transition-all duration-200 ease-out">
                      More
                      <div className="absolute left-1/2 bottom-[-4px] -translate-x-1/2 w-2 h-2 bg-gray-800 rotate-45 border-b border-r border-gray-700"></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Post Button */}
              <button
                onClick={handleSubmit}
                disabled={
                  loading ||
                  (postText.trim() === "" &&
                    selectedFiles.length === 0 &&
                    !feeling &&
                    !activity)
                }
                className={`mt-4 w-full py-3 rounded-lg text-white font-medium transition
   ${
     loading
       ? "bg-gray-600 cursor-wait"
       : postText.trim() !== "" ||
         selectedFiles.length > 0 ||
         feeling ||
         activity
       ? "bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500"
       : "bg-gray-700 cursor-not-allowed"
   }`}
              >
                {loading ? "Posting..." : "Post"}
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* --- Secondary Popup Overlay (covers main modal) --- */}
      <AnimatePresence>
        {showOptionsPopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="bg-gray-900 text-white w-[95%] max-w-lg rounded-2xl shadow-2xl p-6 relative"
            >
              {/* Close Button - uses handler to restore create-post modal if needed */}
              <button
                onClick={closeOptionsPopup} // <- use handler
                className="absolute top-3 right-3 text-gray-400 hover:text-white"
              >
                ✕
              </button>

              {/* Title */}
              <h2 className="text-xl font-semibold mb-4 text-center bg-gradient-to-r from-purple-400 to-blue-500 bg-clip-text text-transparent">
                Add to your post
              </h2>

              {/* Grid Options (identical layout spacing) */}
              <div className="grid grid-cols-2 gap-4 mt-4">
                <button className="flex items-center gap-3 text-left hover:bg-gray-800/70 p-3 rounded-lg transition">
                  <span className="text-2xl">
                    <Image
                      src="https://static.xx.fbcdn.net/rsrc.php/v4/yr/r/c0dWho49-X3.png?_nc_eui2=AeFUW4W59paGPTrdExO0V5EvueRic5Ym8Wm55GJzlibxaWA6ZzF9YUizK01DM_1RMjjKf6Zymf31MV_DLJ2iQjf4"
                      alt="Live Video"
                      width={20}
                      height={20}
                      unoptimized
                      className="object-contain"
                    />
                  </span>
                  <span className="text-sm text-white">Live video</span>
                </button>

                <button className="flex items-center gap-3 text-left hover:bg-gray-800/70 p-3 rounded-lg transition">
                  <span className="text-2xl">
                    <Image
                      src="https://static.xx.fbcdn.net/rsrc.php/v4/yq/r/b37mHA1PjfK.png?_nc_eui2=AeH4JsRF8rJ-OcMKDn7GNyVmc9ExYuivsM1z0TFi6K-wzWcRUJC8F56WDT4KkSBrtt0pRZ0I52UugEmMSk_V6ND6"
                      alt="Tag People"
                      width={20}
                      height={20}
                      unoptimized
                      className="object-contain"
                    />
                  </span>
                  <span className="text-sm text-white">Tag people</span>
                </button>

                <button className="flex items-center gap-3 text-left hover:bg-gray-800/70 p-3 rounded-lg transition">
                  <span className="text-2xl">
                    <Image
                      src="https://static.xx.fbcdn.net/rsrc.php/v4/y1/r/8zlaieBcZ72.png?_nc_eui2=AeFRrQtouw-PY8WOa7KzuoKBu7QmHo__KE27tCYej_8oTZeYJN2eE7G0XPYE-kL2NrCDqShmnQ28bLlSY1a-Yb_a"
                      alt="Check In"
                      width={20}
                      height={20}
                      unoptimized
                      className="object-contain"
                    />
                  </span>
                  <span className="text-sm text-white">Check in</span>
                </button>

                <button className="flex items-center gap-3 text-left hover:bg-gray-800/70 p-3 rounded-lg transition">
                  <span className="text-2xl">
                    <Image
                      src="https://static.xx.fbcdn.net/rsrc.php/v4/yd/r/Y4mYLVOhTwq.png"
                      alt="Feeling/activity"
                      width={20}
                      height={20}
                      unoptimized
                      className="object-contain"
                    />
                  </span>
                  <span className="text-sm text-white">Feeling/activity</span>
                </button>

                <button
                  className="flex items-center gap-3 text-left hover:bg-gray-800/70 p-3 rounded-lg transition"
                  onClick={() => document.getElementById("fileInput")?.click()}
                >
                  <span className="text-2xl">
                    <Image
                      src="https://static.xx.fbcdn.net/rsrc.php/v4/y7/r/Ivw7nhRtXyo.png"
                      alt="Photo"
                      width={20}
                      height={20}
                      unoptimized
                      className="object-contain"
                    />
                  </span>
                  <span className="text-sm text-white">Photo/video</span>
                </button>

                <button className="flex items-center gap-3 text-left hover:bg-gray-800/70 p-3 rounded-lg transition">
                  <span className="text-2xl">
                    <Image
                      src="https://static.xx.fbcdn.net/rsrc.php/v4/yd/r/pkbalDbTOVI.png?_nc_eui2=AeGTHNf4I5DPsLyi-_ZQXMQJxUvOOua_OjbFS8465r86NoiJXW5c319TUebSwzic--iMdz78I3kt_WOxxrdsTMNG"
                      alt="Photo"
                      width={20}
                      height={20}
                      unoptimized
                      className="object-contain"
                    />
                  </span>
                  <span className="text-sm text-white">Life event</span>
                </button>
                <button className="flex items-center gap-3 text-left hover:bg-gray-800/70 p-3 rounded-lg transition">
                  <span className="text-2xl">
                    <Image
                      src="https://static.xx.fbcdn.net/rsrc.php/v4/yT/r/q7MiRkL7MLC.png?_nc_eui2=AeFmKxWaEJ2BQdCqQWZPU7QVP2l9fgE6icQ_aX1-ATqJxNVg6QauqfxFBJlQpfuBlnSc_FUB-ktfL7KvG07UtORD"
                      alt="GIF"
                      width={20}
                      height={20}
                      unoptimized
                      className="object-contain"
                    />
                  </span>
                  <span className="text-sm text-white">GIF</span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      {/* --- Audience Selector Popup --- */}
      <AnimatePresence>
        {showAudiencePopup && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="bg-gray-900 text-white w-[95%] max-w-md rounded-2xl shadow-2xl p-6 relative"
            >
              <button
                onClick={closeAudiencePopup}
                className="absolute top-3 right-3 text-gray-400 hover:text-white text-2xl leading-none"
              >
                ✕
              </button>

              <h2 className="text-xl font-semibold mb-6 text-center bg-gradient-to-r from-purple-400 to-blue-500 bg-clip-text text-transparent">
                Select Audience
              </h2>

              <div className="space-y-2">
                {audienceOptions.map((option) => (
                  <button
                    key={option.value}
                    onClick={() => handleAudienceSelect(option.value)}
                    className={`w-full flex items-center gap-4 p-4 rounded-lg transition ${
                      selectedAudience === option.value
                        ? "bg-blue-600/20 border border-blue-500"
                        : "bg-gray-800/50 hover:bg-gray-800 border border-transparent"
                    }`}
                  >
                    <span className="text-3xl">{option.icon}</span>
                    <div className="flex-1 text-left">
                      <div className="font-medium text-gray-200">
                        {option.label}
                      </div>
                      <div className="text-xs text-gray-400">
                        {option.description}
                      </div>
                    </div>
                    {/* {selectedAudience === option.value && (
                      <span className="text-blue-500 text-xl">✓</span>
                    )} */}
                  </button>
                ))}
              </div>

              {/* <button
                onClick={closeAudiencePopup}
                className="mt-6 w-full py-3 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white font-medium transition"
              >
                Done
              </button> */}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
