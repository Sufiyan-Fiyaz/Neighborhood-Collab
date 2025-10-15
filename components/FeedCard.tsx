"use client";
import { useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import { Send, Heart, MessageCircle, Share2 } from "lucide-react";

export default function FeedCard({ post }: { post: any }) {
  const [liked, setLiked] = useState(false);
  const [comment, setComment] = useState("");
  const [showCommentBox, setShowCommentBox] = useState(false);

  const handleLike = () => setLiked(!liked);

  const handleComment = () => {
    if (comment.trim() !== "") {
      alert(`You commented: ${comment}`);
      setComment("");
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.005 }}
      transition={{ duration: 0.2 }}
      className="bg-gray-900 border border-gray-800 rounded-xl p-4 shadow-sm mb-4"
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <Image
          src={`https://api.dicebear.com/7.x/thumbs/svg?seed=${post.author}`}
          alt={post.author}
          width={40}
          height={40}
          className="rounded-full border border-gray-700"
        />
        <div>
          <p className="font-semibold text-white text-sm">{post.author}</p>
          <p className="text-gray-400 text-xs">{post.time}</p>
        </div>
      </div>

      {/* Content */}
      <p className="text-gray-200 mb-3 text-sm leading-relaxed">
        {post.content}
      </p>

      {/* Image */}
      {post.image && (
        <motion.img
          src={post.image}
          alt="Post image"
          className="w-full rounded-md mt-2 object-cover max-h-[400px] border border-gray-800"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />
      )}

      {/* Actions */}
      <div className="flex justify-around mt-3 text-gray-400 text-sm border-t border-gray-700 pt-2">
        <button
          onClick={handleLike}
          className={`flex items-center gap-1 transition ${
            liked ? "text-blue-500" : "hover:text-blue-400"
          }`}
        >
          <Heart
            size={17}
            className={`${liked ? "fill-blue-500" : "fill-none"}`}
          />
          <span>{liked ? "Liked" : "Like"}</span>
        </button>

        <button
          onClick={() => setShowCommentBox(!showCommentBox)}
          className="flex items-center gap-1 hover:text-blue-400 transition"
        >
          <MessageCircle size={17} />
          <span>Comment</span>
        </button>

        <button className="flex items-center gap-1 hover:text-blue-400 transition">
          <Share2 size={17} />
          <span>Share</span>
        </button>
      </div>

      {/* Comment Box */}
      {showCommentBox && (
        <div className="mt-3 border-t border-gray-800 pt-3">
          <div className="flex items-center gap-2">
            <Image
              src={`https://api.dicebear.com/7.x/avataaars/svg?seed=user`}
              alt="user"
              width={30}
              height={30}
              className="rounded-full border border-gray-700"
            />
            <input
              type="text"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write a comment..."
              className="w-full bg-gray-800 text-gray-200 px-3 py-2 rounded-full outline-none focus:ring-1 focus:ring-blue-500 text-sm"
            />
            <button
              onClick={handleComment}
              className="p-2 rounded-full bg-blue-600 hover:bg-blue-700 transition"
            >
              <Send size={15} className="text-white" />
            </button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
