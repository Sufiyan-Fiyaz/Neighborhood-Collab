"use client";

import { useState } from "react";
import Image from "next/image";
import { MoreHorizontal } from "lucide-react";
import CommentPopup from "@/interactions/Comment";
import PostStats from "@/interactions/PostStats";
import LikeButton from "@/interactions/LikeButton";
import InlineCommentInput from "@/interactions/InlineCommentInput";

interface Media {
  mediaUrl: string;
  mediaType: string;
}

interface Post {
  postId: number;
  userId: number;
  content: string | null;
  subText?: string;
  icon?: string;
  createdAt: string;
  media: Media[];
  feeling?: string;
  activity?: string;
  audience?: string;
  likeCount: number;
  commentCount: number;
  shareCount?: number;
}

interface User {
  id: number;
  name: string;
  profileImage: string | null;
}

// ✅ Helper for safe image URLs
const getImageSrc = (img?: string | null) => {
  if (!img) return "/profile-placeholder.png";
  if (/^https?:\/\//i.test(img)) return img;
  if (img.startsWith("/")) return `https://localhost:7228${img}`;
  return `https://localhost:7228/${img}`;
};

export default function PostCard({
  post,
  user,
}: {
  post: Post;
  user: User | null;
}) {
  const isSingleImage = post.media?.length === 1;
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [showComments, setShowComments] = useState(false);
  const [likeCount, setLikeCount] = useState(post.likeCount);
  const [commentCount, setCommentCount] = useState(post.commentCount);

  const handleLikeUpdate = (newCount: number) => {
    setLikeCount(newCount);
  };

  const handleCommentUpdate = (newCount: number) => {
    setCommentCount(newCount);
  };

  return (
    <div className="bg-[#242526] text-white rounded-2xl shadow-lg border border-[#3A3B3C] mb-6 max-w-xl mx-auto overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <Image
            src={getImageSrc(user?.profileImage)}
            alt={user?.name || "User"}
            width={45}
            height={45}
            unoptimized
            onError={(e: any) =>
              (e.currentTarget.src = "/profile-placeholder.png")
            }
            className="rounded-full border border-[#3A3B3C] object-cover"
          />
          <div>
            <p className="font-semibold text-sm">
              {user?.name || "Unknown User"}
            </p>
            <p className="text-xs text-gray-400">
              {new Date(post.createdAt).toLocaleString()} ·{" "}
              {post.audience || "Friends"}
            </p>
          </div>
        </div>
        <button className="p-2 hover:bg-[#3A3B3C] rounded-full">
          <MoreHorizontal className="w-5 h-5 text-gray-400" />
        </button>
      </div>

      {/* Content */}
      <div className="px-4 py-2 text-left">
        {post.icon && (
          <div className="flex justify-start mb-2">
            <Image
              src={getImageSrc(post.icon)}
              alt="Feeling Icon"
              width={40}
              height={40}
              unoptimized
              className="object-contain"
            />
          </div>
        )}
        {post.content && (
          <p className="font-medium text-base text-gray-100 whitespace-pre-line">
            {post.content}
          </p>
        )}
        {post.subText && (
          <p className="text-gray-400 text-sm mt-1">{post.subText}</p>
        )}
        {(post.feeling || post.activity) && (
          <p className="text-gray-400 text-sm mt-1">
            {post.feeling && `Feeling: ${post.feeling}`}{" "}
            {post.activity && `Activity: ${post.activity}`}
          </p>
        )}
      </div>

      {/* Media Section */}
      {post.media?.length > 0 && (
        <div className="mt-2 w-full overflow-hidden rounded-lg bg-black/5">
          {/* Dynamic Grid Layout */}
          <div
            className="grid gap-[2px] overflow-hidden rounded-lg"
            style={{
              height:
                post.media.length === 1
                  ? "auto"
                  : post.media.length <= 3
                  ? "400px"
                  : post.media.length <= 6
                  ? "500px"
                  : "550px",
              gridTemplateColumns:
                post.media.length === 1
                  ? "1fr"
                  : post.media.length === 2
                  ? "1fr 1fr"
                  : post.media.length === 3
                  ? "2fr 1fr"
                  : post.media.length === 4
                  ? "1fr 1fr"
                  : "1fr 1fr 1fr",
              gridTemplateRows:
                post.media.length === 1
                  ? "auto"
                  : post.media.length === 4
                  ? "1fr 1fr"
                  : post.media.length <= 3
                  ? "1fr 1fr"
                  : post.media.length <= 6
                  ? "1fr 1fr"
                  : "1fr 1fr 1fr",
            }}
          >
            {post.media.slice(0, 9).map((m, idx) => {
              const extraStyle: React.CSSProperties = {};

              // Facebook-style special layout tweaks
              if (post.media.length === 3 && idx === 0) {
                extraStyle.gridRow = "1 / span 2"; // large left
              } else if (post.media.length === 5 && idx === 0) {
                extraStyle.gridColumn = "1 / span 2";
              } else if (post.media.length === 7 && idx === 0) {
                extraStyle.gridColumn = "1 / span 3";
                extraStyle.height = "230px";
              } else if (post.media.length === 8 && idx === 0) {
                extraStyle.gridColumn = "1 / span 2";
              }

              return (
                <div
                  key={idx}
                  className="relative w-full overflow-hidden bg-black"
                  style={extraStyle}
                >
                  {post.media.length === 1 ? (
                    // ✅ single image fix: responsive layout
                    <Image
                      src={getImageSrc(m.mediaUrl)}
                      alt={`Post Media ${idx}`}
                      width={800}
                      height={600}
                      unoptimized
                      className="w-full h-auto object-cover"
                    />
                  ) : (
                    // other images (grid)
                    <Image
                      src={getImageSrc(m.mediaUrl)}
                      alt={`Post Media ${idx}`}
                      fill
                      unoptimized
                      className="object-cover cursor-pointer hover:opacity-90 transition"
                      onClick={() => setPreviewIndex(idx)}
                    />
                  )}

                  {/* +count overlay */}
                  {idx === 8 && post.media.length > 9 && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-3xl font-bold">
                      +{post.media.length - 9}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {previewIndex !== null && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewIndex(null)}
        >
          {/* Image Container */}
          <div
            className="relative max-w-5xl w-auto max-h-[85vh] rounded-2xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            
            {/* Previewed Image */}
            <Image
              src={getImageSrc(post.media[previewIndex].mediaUrl)}
              alt="Preview"
              width={1200}
              height={800}
              unoptimized
              className="object-contain w-full h-full bg-black"
            />

            {/* Close Button */}
            <button
              onClick={() => setPreviewIndex(null)}
              className="absolute top-3 right-3 text-2xl font-semibold text-purple-400 hover:text-purple-500 hover:scale-110 transition-transform duration-200"
              title="Close"
            >
              ✕
            </button>

            {/* Navigation Buttons */}
            {previewIndex > 0 && (
              <button
                onClick={() => setPreviewIndex(previewIndex - 1)}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-5xl font-semibold text-purple-400 hover:text-purple-500 hover:scale-125 transition-transform duration-200"
                title="Previous"
              >
                ‹
              </button>
            )}
            {previewIndex < post.media.length - 1 && (
              <button
                onClick={() => setPreviewIndex(previewIndex + 1)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-5xl font-semibold text-purple-400 hover:text-purple-500 hover:scale-125 transition-transform duration-200"
                title="Next"
              >
                ›
              </button>
            )}
          </div>
        </div>
      )}
      {/* Post Stats Section (below content, like Facebook) */}
      <PostStats
        likeCount={likeCount} // updated state
        commentCount={commentCount} // updated state
        shareCount={post.shareCount}
      />

      {/* Action Buttons */}
      <div className="border-t border-[#3A3B3C] my-2"></div>

      <div className="flex justify-around text-gray-400 text-sm font-medium py-2">
        {/* Like Button */}
        <div className="post-card">
          <LikeButton
            postId={post.postId}
            initialLikeCount={likeCount}
            onLikeChange={(newCount) => setLikeCount(newCount)}
          />
        </div>

        {/* Comment Button */}
        <button
          onClick={() => setShowComments(true)}
          className="flex items-center gap-1 hover:bg-[#3A3B3C] px-4 py-2 rounded-lg transition"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
          >
            <path
              fill="none"
              stroke="#9CA3AF"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1"
              d="M12 21a9 9 0 1 0-9-9c0 1.488.36 2.89 1 4.127L3 21l4.873-1c1.236.639 2.64 1 4.127 1"
            />
          </svg>
          <span>Comment</span>
        </button>

        {/* Share Button */}
        <button className="flex items-center gap-1 hover:bg-[#3A3B3C] px-4 py-2 rounded-lg transition">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="30"
            height="30"
            viewBox="0 0 30 30"
          >
            <path
              fill="#9CA3AF"
              d="M19.59 12L15 7.41v2.46l-.86.13c-4.31.61-7.23 2.87-8.9 6.33c2.32-1.64 5.2-2.43 8.76-2.43h1v2.69m-2-1.69v.02c-4.47.21-7.67 1.82-10 5.08c1-5 4-10 11-11V5l7 7l-7 7v-4.1c-.33 0-.66.01-1 .02Z"
            />
          </svg>
          <span>Share</span>
        </button>
      </div>

      <div className="mt-2">
        <InlineCommentInput
          postId={post.postId}
          user={user} 
          onCommentAdded={() => setCommentCount((prev) => prev + 1)}
        />
      </div>

      {/* Popup (controlled) */}
      <CommentPopup
        post={post}
        user={user}
        open={showComments}
        onClose={() => setShowComments(false)}
        onCommentChange={handleCommentUpdate}
      />
    </div>
  );
}
