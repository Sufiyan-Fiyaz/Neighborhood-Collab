"use client";
import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import Image from "next/image";
import axios from "axios";

interface Props {
  postId: number;
  onCommentAdded?: () => void; // callback to notify PostCard
  user?: User | null;          // optional user prop
}

interface User {
  id: number;
  name: string;
  profileImage: string | null;
}

// Helper for safe image URLs
const getImageSrc = (img?: string | null) => {
  if (!img) return "/profile-placeholder.png";
  if (/^https?:\/\//i.test(img)) return img;
  if (img.startsWith("/")) return `https://localhost:7228${img}`;
  return `https://localhost:7228/${img}`;
};
export default function InlineCommentInput({ postId, onCommentAdded, user }: Props) {
  // fallback to logged-in user if no user is passed
  const { user: authUser } = useAuth();
  const currentUser = user ?? authUser;

  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [profileImg, setProfileImg] = useState("/profile-placeholder.png");

  // Update profile image
  useEffect(() => {
    if (currentUser) {
      setProfileImg(getImageSrc(currentUser.profileImage));
    }
  }, [currentUser]);

  // Function to post comment
  const postComment = async (postId: number, userId: number, content: string) => {
    if (!content.trim()) return;
    await axios.post("https://localhost:7228/api/Comments", {
      postId,
      userId,
      content,
    });
  };

  const handlePost = async () => {
    if (!currentUser || !newComment.trim()) return;
    setLoading(true);
    try {
      await postComment(postId, currentUser.id, newComment);
      setNewComment("");
      onCommentAdded?.(); // notify parent
    } catch (error) {
      console.error("Error posting comment:", error);
    } finally {
      setLoading(false);
    }
  };

  const isDisabled = !newComment.trim() || loading;
  const svgColor = isDisabled ? "#9CA3AF" : "#A855F7";

  return (
    <div className="border-t border-[#3A3B3C] flex items-start gap-2 px-4 py-3">
      {/* User Image */}
      <div className="flex-shrink-0">
        <Image
          src={profileImg}
          alt={currentUser?.name || "User"}
          width={35}
          height={35}
          unoptimized
          className="rounded-full border border-[#3A3B3C] object-cover"
          onError={(e: any) => (e.currentTarget.src = "/profile-placeholder.png")}
        />
      </div>

      {/* Input + Send Button */}
      <div className="relative flex-1">
        <input
          type="text"
          placeholder="Write a comment..."
          value={newComment}
          onChange={(e) => setNewComment(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !isDisabled) handlePost();
          }}
          className="w-full bg-[#3A3B3C] text-gray-200 rounded-full px-4 py-2 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-[#0866ff]"
        />

        <button
          onClick={handlePost}
          disabled={isDisabled}
          className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-1 hover:opacity-80 ${
            isDisabled ? "cursor-not-allowed" : "cursor-pointer"
          }`}
        >
          {loading ? (
            <span className="text-gray-400 text-sm">...</span>
          ) : (
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 512 512">
              <path
                fill={svgColor}
                d="M256 277.333v-42.666H122.027L64 42.667L469.333 256L64 469.333l57.6-192z"
              />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
