"use client";

import Image from "next/image";
import { MoreHorizontal } from "lucide-react";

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

export default function PostCard({ post, user }: { post: Post; user: User | null }) {
  const isSingleImage = post.media?.length === 1;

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
            onError={(e: any) => (e.currentTarget.src = "/profile-placeholder.png")}
            className="rounded-full border border-[#3A3B3C] object-cover"
          />
          <div>
            <p className="font-semibold text-sm">{user?.name || "Unknown User"}</p>
            <p className="text-xs text-gray-400">
              {new Date(post.createdAt).toLocaleString()} · {post.audience || "Friends"}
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
        {post.content && <p className="font-medium text-base text-gray-100 whitespace-pre-line">{post.content}</p>}
        {post.subText && <p className="text-gray-400 text-sm mt-1">{post.subText}</p>}
        {(post.feeling || post.activity) && (
          <p className="text-gray-400 text-sm mt-1">
            {post.feeling && `Feeling: ${post.feeling}`} {post.activity && `Activity: ${post.activity}`}
          </p>
        )}
      </div>

      {/* Media Section */}
      {post.media?.length > 0 && (
        <div className="mt-2">
          {isSingleImage ? (
            <div className="relative w-full overflow-hidden">
              {post.media[0].mediaType === "video" ? (
                <video
                  src={getImageSrc(post.media[0].mediaUrl)}
                  controls
                  className="w-full h-auto max-h-[600px] object-contain bg-black"
                />
              ) : (
                <Image
                  src={getImageSrc(post.media[0].mediaUrl)}
                  alt="Post Media"
                  width={800}
                  height={600}
                  unoptimized
                  className="w-full h-auto max-h-[600px] object-contain bg-black"
                />
              )}
            </div>
          ) : (
            <div
              className={`grid ${
                post.media.length === 2 ? "grid-cols-2" : post.media.length === 3 ? "grid-cols-2" : "grid-cols-3"
              } gap-1`}
            >
              {post.media.map((m, idx) => (
                <div key={idx} className="relative w-full overflow-hidden">
                  {m.mediaType === "video" ? (
                    <video
                      src={getImageSrc(m.mediaUrl)}
                      controls
                      className="w-full h-auto max-h-[300px] object-contain bg-black"
                    />
                  ) : (
                    <Image
                      src={getImageSrc(m.mediaUrl)}
                      alt={`Post Media ${idx}`}
                      width={400}
                      height={300}
                      unoptimized
                      className="w-full h-auto max-h-[300px] object-contain bg-black"
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="border-t border-[#3A3B3C] my-2"></div>
      <div className="flex justify-around text-gray-400 text-sm font-medium py-2">
        <ActionButton label="Like" icon="like" />
        <ActionButton label="Comment" icon="comment" />
        <ActionButton label="Share" icon="share" />
      </div>

      {/* Comment Box */}
      <div className="border-t border-[#3A3B3C]"></div>
      <div className="flex items-center gap-2 px-4 py-3">
        <Image
          src={getImageSrc(user?.profileImage)}
          alt="User"
          width={35}
          height={35}
          unoptimized
          onError={(e: any) => (e.currentTarget.src = "/profile-placeholder.png")}
          className="rounded-full border border-[#3A3B3C] object-cover"
        />
        <input
          type="text"
          placeholder="Write a comment..."
          className="flex-1 bg-[#3A3B3C] text-gray-200 rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-[#0866ff]"
        />
      </div>
    </div>
  );
}

// ✅ Reusable Button
function ActionButton({ label, icon }: { label: string; icon: "like" | "comment" | "share" }) {
  const icons = {
    like: (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 50 50">
        <path
          fill="#9CA3AF"
          d="M40 23.2c0-2.1-1.7-3.2-4-3.2h-6.7c.5-1.8.7-3.5.7-5c0-5.8-1.6-7-3-7c-.9 0-1.6.1-2.5.6l-1 5.4c-1.1 2.8-3.8 5.3-6 7V36c.8 0 1.6.4 2.6.9c1.1.5 2.2 1.1 3.4 1.1h9.5c2 0 3.5-1.6 3.5-3c0-.3 0-.5-.1-.7c1.2-.5 2.1-1.5 2.1-2.8c0-.6-.1-1.1-.3-1.6c.8-.5 1.5-1.4 1.5-2.4Z"
        />
      </svg>
    ),
    comment: (
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24">
        <path
          fill="none"
          stroke="#9CA3AF"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1"
          d="M12 21a9 9 0 1 0-9-9c0 1.5.36 2.89 1 4.13L3 21l4.87-1A8.99 8.99 0 0 0 12 21Z"
        />
      </svg>
    ),
    share: (
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 30 30">
        <path
          fill="#9CA3AF"
          d="M19.59 12L15 7.41v2.46l-.86.13c-4.31.61-7.23 2.87-8.9 6.33c2.32-1.64 5.2-2.43 8.76-2.43h1v2.69m-2-1.69v.02c-4.47.21-7.67 1.82-10 5.08c1-5 4-10 11-11V5l7 7l-7 7v-4.1c-.33 0-.66.01-1 .02Z"
        />
      </svg>
    ),
  };

  return (
    <button className="flex items-center gap-1 hover:bg-[#3A3B3C] px-4 py-2 rounded-lg transition">
      {icons[icon]}
      <span>{label}</span>
    </button>
  );
}
