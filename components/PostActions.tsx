"use client";
import { useState } from "react";
import { ThumbsUp, MessageCircle, Share2 } from "lucide-react";

export default function PostActions() {
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);
  const [comments, setComments] = useState(0);
  const [shares, setShares] = useState(0);

  const handleLike = () => {
    if (liked) {
      setLikes(likes - 1);
    } else {
      setLikes(likes + 1);
    }
    setLiked(!liked);
  };

  const handleComment = () => {
    setComments(comments + 1);
  };

  const handleShare = () => {
    setShares(shares + 1);
  };

  return (
    <div className="border-t border-gray-700 mt-3 pt-2 flex justify-around text-gray-400">
      {/* Like */}
      <button
        onClick={handleLike}
        className={`flex items-center gap-2 py-2 px-3 rounded-lg transition ${
          liked ? "text-blue-500" : "hover:bg-gray-800"
        }`}
      >
        <ThumbsUp size={18} /> <span>Like</span>
        {likes > 0 && <span className="text-sm text-gray-500 ml-1">{likes}</span>}
      </button>

      {/* Comment */}
      <button
        onClick={handleComment}
        className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-gray-800 transition"
      >
        <MessageCircle size={18} /> <span>Comment</span>
        {comments > 0 && <span className="text-sm text-gray-500 ml-1">{comments}</span>}
      </button>

      {/* Share */}
      <button
        onClick={handleShare}
        className="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-gray-800 transition"
      >
        <Share2 size={18} /> <span>Share</span>
        {shares > 0 && <span className="text-sm text-gray-500 ml-1">{shares}</span>}
      </button>
    </div>
  );
}
