"use client";
import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { MoreVertical } from "lucide-react";

interface User {
  id: number;
  name: string;
  profileImage: string | null;
}

interface Comment {
  id: number;
  content: string;
  createdAt: string;
  postId: number;
  user: User;
}

interface CommentPopupProps {
  post: { postId: number };
  open: boolean;
  onClose: () => void;
  onCommentChange?: (count: number) => void;
  user?: User | null; // optional user prop
}

export default function CommentPopup({
  post,
  open,
  onClose,
  onCommentChange,
  user,
}: CommentPopupProps) {
  const { user: authUser } = useAuth();
  const currentUser = user ?? authUser;

  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [menuOpenId, setMenuOpenId] = useState<number | null>(null);

  const menuRef = useRef<HTMLDivElement | null>(null);

  // Fetch comments whenever popup opens
  useEffect(() => {
    if (open) fetchComments();
  }, [open]);

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!(event.target as HTMLElement).closest(".comment-menu")) {
        setMenuOpenId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Fetch comments from API
  const fetchComments = async () => {
    try {
      const res = await axios.get(
        `https://localhost:7228/api/Comments/post/${post.postId}`
      );
      setComments(res.data || []);
      onCommentChange?.(res.data.length);
    } catch (error) {
      console.error("Error fetching comments:", error);
    }
  };

  // Add new comment
  const handleAddComment = async () => {
    if (!newComment.trim() || !currentUser) return;
    setLoading(true);
    try {
      await axios.post("https://localhost:7228/api/Comments", {
        postId: post.postId,
        content: newComment,
        userId: currentUser.id,
      });
      setNewComment("");
      fetchComments(); // refresh comments
    } catch (error) {
      console.error("Error adding comment:", error);
    } finally {
      setLoading(false);
    }
  };

  // Delete comment
  const handleDeleteComment = async (id: number) => {
    if (!confirm("Are you sure you want to delete this comment?")) return;
    try {
      await axios.delete(`https://localhost:7228/api/Comments/${id}`);
      const updatedComments = comments.filter((c) => c.id !== id);
      setComments(updatedComments);
      onCommentChange?.(updatedComments.length);
      setMenuOpenId(null);
    } catch (error) {
      console.error("Error deleting comment:", error);
      alert("Failed to delete comment");
    }
  };

  // Safe image URL
  const getImageSrc = (img?: string | null) => {
    if (!img) return "/profile-placeholder.png";
    if (/^https?:\/\//i.test(img)) return img;
    if (img.startsWith("/")) return `https://localhost:7228${img}`;
    return `https://localhost:7228/${img}`;
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-[9999]"
      onClick={onClose}
    >
      <div
        className="bg-[#242526] rounded-xl p-5 w-[500px] h-[600px] text-white relative flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2">
          <h2 className="text-xl font-semibold text-purple-400">Comments</h2>
          <button
            onClick={onClose}
            className="text-lg text-gray-400 hover:text-purple-400"
          >
            ✕
          </button>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto pr-2 space-y-3 relative">
      <style jsx>{`
    div::-webkit-scrollbar {
      width: 6px;
    }
    div::-webkit-scrollbar-track {
      background: #3A3B3C;
      border-radius: 3px;
    }
    div::-webkit-scrollbar-thumb {
      background-color: #6B21A8; /* purple-ish */
      border-radius: 3px;
      border: 1px solid #242526; /* popup background */
    }
    div::-webkit-scrollbar-thumb:hover {
      background-color: #A855F7;
    }
  `}</style>
          {comments.map((c) => (
            <div
              key={c.id}
              className="relative group flex items-start gap-3 p-3 rounded-xl hover:bg-[#3A3B3C]/50 transition"
            >
              <Image
                src={getImageSrc(c.user.profileImage)}
                alt={c.user.name}
                width={36}
                height={36}
                className="rounded-full border border-[#3A3B3C] object-cover"
                unoptimized
              />

              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-sm text-white">
                    {c.user.name}
                  </p>
                  <p className="text-xs text-gray-400">
                    {/*{new Date(c.createdAt).toLocaleString([], { hour: '2-digit', minute: '2-digit' })} */}
                    {new Date(c.createdAt).toLocaleString([], {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })}

                    {/* {new Date(c.createdAt).toLocaleString()} */}
                  </p>
                </div>
                <div className="mt-1 bg-[#3A3B3C]/70 p-2 rounded-xl text-gray-200 text-sm shadow-sm">
                  {c.content}
                </div>
              </div>

              {/* Menu */}
              <div className="relative comment-menu">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setMenuOpenId(menuOpenId === c.id ? null : c.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-200 transition"
                >
                  <MoreVertical className="w-5 h-5" />
                </button>
                {menuOpenId === c.id && (
                  <div className="absolute right-6 top-6 bg-[#3A3B3C] border border-gray-600 rounded-md shadow-md text-sm z-50">
                    <button
                      onClick={() => handleDeleteComment(c.id)}
                      className="block w-full text-left px-4 py-2 hover:bg-gray-600"
                    >
                      Delete
                    </button>
                    <button className="block w-full text-left px-4 py-2 hover:bg-gray-600">
                      Hide Comment
                    </button>
                    <button className="block w-full text-left px-4 py-2 hover:bg-gray-600">
                      Report Comment
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Add Comment */}
        <div className="mt-3 relative flex items-start border-t border-gray-700 pt-3">
          <Image
            src={getImageSrc(currentUser?.profileImage)}
            alt={currentUser?.name || "User"}
            width={35}
            height={35}
            className="rounded-full border border-[#3A3B3C] object-cover mt-1"
            unoptimized
          />

          <div className="flex-1 relative ml-2">
            <input
              type="text"
              placeholder="Write a comment..."
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleAddComment();
              }}
              className="w-full bg-[#3A3B3C] text-gray-200 rounded-full px-4 py-2 pr-10 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
            />

            <button
              onClick={handleAddComment}
              disabled={!newComment.trim() || loading}
              className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-1 transition-opacity ${
                newComment.trim()
                  ? "opacity-100 hover:opacity-80"
                  : "opacity-50 cursor-not-allowed"
              }`}
            >
              {loading ? (
                <span className="text-gray-400 text-sm">...</span>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 512 512"
                  className={
                    newComment.trim() ? "fill-[#A855F7]" : "fill-[#9CA3AF]"
                  }
                >
                  <path d="M256 277.333v-42.666H122.027L64 42.667L469.333 256L64 469.333l57.6-192z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
