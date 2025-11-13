"use client";

import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import Image from "next/image";
import { useAuth } from "@/context/AuthContext";
import { MoreVertical } from "lucide-react";

type User = {
  id: number | string;
  name?: string;
  profileImage?: string | null;
  // allow other common fields in runtime objects
  avatarUrl?: string | null;
  image?: string | null;
  photoUrl?: string | null;
};

type Remark = {
  id?: number | string;
  content: string;
  submittedAt?: string | null;
  complaintId: number | string;
  user?: User | null;
  _key?: string;
};

interface RemarksPopupProps {
  complaint: { complaintId: number | string };
  open: boolean;
  onClose: () => void;
  onRemarkChange?: (count: number) => void;
  user?: User | null | undefined;
}

export default function RemarksPopup({
  complaint,
  open,
  onClose,
  onRemarkChange,
  user,
}: RemarksPopupProps) {
  const { user: authUser } = useAuth();
  const currentUser = user ?? authUser;

  const [remarks, setRemarks] = useState<Remark[]>([]);
  const [newRemark, setNewRemark] = useState("");
  const [loading, setLoading] = useState(false);
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [avatarSrc, setAvatarSrc] = useState<string>(
    "/profile-placeholder.png"
  );

  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [editingContent, setEditingContent] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) fetchRemarks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!(event.target as HTMLElement).closest(".remark-menu")) {
        setMenuOpenId(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const normalizeRemark = (r: any, idx: number): Remark => {
    const rawId =
      r.id ??
      r.remarkId ??
      r.RemarkId ??
      r.Id ??
      r.commentId ??
      r.comment_id ??
      r._id ??
      r._id?.$oid ??
      undefined;

    const userObj: User | null =
      r.user && typeof r.user === "object"
        ? {
            id: r.user.id ?? r.user.userId ?? r.user._id ?? 0,
            name:
              r.user.name ?? r.user.userName ?? r.user.fullName ?? undefined,
            profileImage:
              r.user.profileImage ??
              r.user.profile_image ??
              r.user.avatarUrl ??
              r.user.profileImageUrl ??
              r.user.image ??
              r.user.photoUrl ??
              null,
          }
        : r.userId || r.userName || r.userProfileImage
        ? {
            id: r.userId ?? 0,
            name: r.userName ?? undefined,
            profileImage: r.userProfileImage ?? null,
          }
        : null;

    const submittedAt =
      r.submittedAt ??
      r.submitted_at ??
      r.createdAt ??
      r.created_at ??
      r.created_on ??
      r.timestamp ??
      null;

    return {
      id: rawId,
      content: r.content ?? r.text ?? r.body ?? "",
      submittedAt: submittedAt ? String(submittedAt) : null,
      complaintId: r.complaintId ?? r.complaint_id ?? complaint.complaintId,
      user: userObj,
      _key: `${String(complaint.complaintId)}-${idx}`,
    };
  };

  const fetchRemarks = async () => {
    try {
      const res = await axios.get(
        `https://localhost:7228/api/ComplaintRemarks/complaint/${complaint.complaintId}`
      );
      const data = Array.isArray(res.data) ? res.data : [];
      const normalized = data.map((r: any, idx: number) =>
        normalizeRemark(r, idx)
      );
      setRemarks(normalized);
      onRemarkChange?.(normalized.length);
    } catch (error) {
      console.error("Error fetching remarks:", error);
    }
  };

  const handleAddRemark = async () => {
    if (!newRemark.trim()) return;
    if (!currentUser?.id) {
      alert("You must be signed in to add a remark.");
      return;
    }

    setLoading(true);
    try {
      await axios.post("https://localhost:7228/api/ComplaintRemarks", {
        complaintId: complaint.complaintId,
        content: newRemark,
        userId: currentUser.id,
      });
      setNewRemark("");
      await fetchRemarks();
    } catch (error) {
      console.error("Error adding remark:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRemark = async (id?: number | string) => {
    if (id == null) {
      alert("Cannot delete this remark: no id provided by API.");
      setMenuOpenId(null);
      return;
    }

    if (!currentUser?.id) {
      alert("You must be signed in to delete a remark.");
      return;
    }

    if (!confirm("Are you sure you want to delete this remark?")) return;

    try {
      await axios.delete(
        `https://localhost:7228/api/ComplaintRemarks/${id}?userId=${currentUser.id}`
      );
      const updated = remarks.filter((r) => String(r.id) !== String(id));
      setRemarks(updated);
      onRemarkChange?.(updated.length);
      setMenuOpenId(null);
    } catch (error) {
      console.error("Error deleting remark:", error);
      alert("Failed to delete remark");
    }
  };

  const handleUpdateRemark = async () => {
    if (editingId == null) return;
    if (!editingContent.trim()) {
      alert("Remark cannot be empty.");
      return;
    }
    if (!currentUser?.id) {
      alert("You must be signed in to edit a remark.");
      return;
    }

    setLoading(true);
    try {
      await axios.put(
        `https://localhost:7228/api/ComplaintRemarks/${editingId}`,
        {
          remarkId: editingId,
          content: editingContent,
        }
      );
      setRemarks((prev) =>
        prev.map((r) =>
          String(r.id) === String(editingId)
            ? {
                ...r,
                content: editingContent,
                submittedAt: new Date().toISOString(),
              }
            : r
        )
      );
      setEditingId(null);
      setEditingContent("");
      setMenuOpenId(null);
    } catch (error) {
      console.error("Error updating remark:", error);
      alert("Failed to update remark");
    } finally {
      setLoading(false);
    }
  };

  const getImageSrc = (img?: string | null) => {
    if (!img) return "/profile-placeholder.png";
    const s = String(img);
    if (/^https?:\/\//i.test(s)) return s;
    if (s.startsWith("/")) return `https://localhost:7228${s}`;
    return `https://localhost:7228/${s}`;
  };

  // Resolve many common image fields from auth/current user object
  const resolveUserImage = (u?: any): string | null => {
    if (!u) return null;
    return (
      u.profileImage ??
      u.avatarUrl ??
      u.avatar ??
      u.image ??
      u.photoUrl ??
      u.picture ??
      u.pictureUrl ??
      u.userProfileImage ??
      null
    );
  };

  // Set avatar as soon as currentUser is available (don't wait for remarks)
  useEffect(() => {
    const imgFromAuth = resolveUserImage(currentUser);
    if (imgFromAuth) {
      setAvatarSrc(getImageSrc(imgFromAuth));
      return;
    }

    // fallback to any remark by this user that has an image
    const byUser = remarks.find(
      (r) =>
        r.user &&
        currentUser &&
        String(r.user.id) === String(currentUser.id) &&
        (r.user.profileImage ?? null)
    );
    if (byUser && byUser.user?.profileImage) {
      setAvatarSrc(getImageSrc(byUser.user.profileImage));
      return;
    }

    setAvatarSrc("/profile-placeholder.png");
  }, [currentUser, remarks]);

  // Draggable dialog state for remarks popup
  const D_W = 500;
  const D_H = 600;
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  const draggingRef = useRef(false);
  const dragStartRef = useRef({ startX: 0, startY: 0, left: 0, top: 0 });

  useEffect(() => {
    if (!open) return;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const left = Math.max(8, Math.round((vw - D_W) / 2));
    const top = Math.max(8, Math.round((vh - D_H) / 2));
    setPos({ left, top });

    const onResize = () => {
      const vw2 = window.innerWidth;
      const vh2 = window.innerHeight;
      const left2 = Math.max(8, Math.round((vw2 - D_W) / 2));
      const top2 = Math.max(8, Math.round((vh2 - D_H) / 2));
      setPos({ left: left2, top: Math.max(8, Math.min(top2, vh2 - D_H - 8)) });
    };

    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [open]);

  const onHeaderPointerDown = (e: any) => {
    e.stopPropagation();
    draggingRef.current = true;
    dragStartRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      left: pos?.left ?? 0,
      top: pos?.top ?? 0,
    };

    const onPointerMove = (ev: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = ev.clientX - dragStartRef.current.startX;
      const dy = ev.clientY - dragStartRef.current.startY;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const elW = dialogRef.current?.offsetWidth ?? D_W;
      const elH = dialogRef.current?.offsetHeight ?? D_H;
      let newLeft = dragStartRef.current.left + dx;
      let newTop = dragStartRef.current.top + dy;
      newLeft = Math.min(Math.max(8, newLeft), vw - elW - 8);
      newTop = Math.min(Math.max(8, newTop), vh - elH - 8);
      setPos({ left: newLeft, top: newTop });
    };

    const onPointerUp = () => {
      draggingRef.current = false;
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };

    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
  };

  if (!open) return null;
  return (
    <div className="fixed inset-0 bg-black/70 z-[9999]" onClick={onClose}>
      <div
        ref={dialogRef}
        style={{
          position: "fixed",
          left: pos ? pos.left : undefined,
          top: pos ? pos.top : undefined,
          width: D_W,
          height: D_H,
          maxHeight: "90vh",
        }}
        className="bg-[#242526] rounded-xl p-5 text-white relative flex flex-col z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          onPointerDown={onHeaderPointerDown}
          className="flex justify-between items-center mb-4 border-b border-gray-700 pb-2 cursor-move"
        >
          <h2 className="text-xl font-semibold text-purple-400">Complaint Remarks</h2>
          <button onClick={onClose} className="text-lg text-gray-400 hover:text-purple-400">
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pr-2 space-y-3 relative">
          <style jsx>{`
            div::-webkit-scrollbar {
              width: 6px;
            }
            div::-webkit-scrollbar-track {
              background: #3a3b3c;
              border-radius: 3px;
            }
            div::-webkit-scrollbar-thumb {
              background-color: #6b21a8;
              border-radius: 3px;
              border: 1px solid #242526;
            }
            div::-webkit-scrollbar-thumb:hover {
              background-color: #a855f7;
            }
          `}</style>

          {remarks.length === 0 ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-center text-gray-300 px-6">
              <svg
                className="w-24 h-24"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden
                focusable="false"
              >
                <path
                  d="M4 6a3 3 0 013-3h10a3 3 0 013 3v8a3 3 0 01-3 3H8l-4 3V6z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M8 9h8M8 12h6M8 15h4"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M15.5 7.5l2.2 2.2M17 6l1.5 1.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <h3 className="text-lg font-semibold text-white mb-1">
                No remarks yet
              </h3>
              <p className="text-sm text-gray-400 mb-4">
                Looks quiet here — start the conversation. Share details, ask
                questions, or give feedback.
              </p>
              <button
                onClick={() => setTimeout(() => inputRef.current?.focus(), 50)}
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-full text-white text-sm shadow"
              >
                Write a remark
              </button>
            </div>
          ) : (
            remarks.map((r) => {
              const userName = r.user?.name ?? "User";
              const userImg = r.user?.profileImage ?? null;
              const mapKey =
                r.id != null ? String(r.id) : r._key ?? `${Math.random()}`;
              const date = r.submittedAt ? new Date(r.submittedAt) : null;
              const dateString =
                date && !isNaN(date.getTime())
                  ? date.toLocaleString([], {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })
                  : "Unknown date";

              return (
                <div
                  key={mapKey}
                  className="relative group flex items-start gap-3 p-3 rounded-xl hover:bg-[#3A3B3C]/50 transition"
                >
                  <Image
                    src={
                      userImg
                        ? getImageSrc(userImg)
                        : "/profile-placeholder.png"
                    }
                    alt={userName}
                    width={36}
                    height={36}
                    className="rounded-full border border-[#3A3B3C] object-cover"
                    unoptimized
                  />

                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold text-sm text-white">
                        {userName}
                      </p>
                      <p className="text-xs text-gray-400 mr-5">{dateString}</p>
                    </div>
                    <div className="mt-1 bg-[#3A3B3C]/70 p-2 rounded-xl text-gray-200 text-sm shadow-sm break-words">
                      {r.content}
                    </div>
                  </div>

                  <div className="absolute right-2 top-2 remark-menu">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setMenuOpenId((prev) =>
                          prev === mapKey ? null : mapKey
                        );
                      }}
                      className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-gray-200 transition"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>

                    {menuOpenId === mapKey && (
                      <div className="absolute right-6 top-6 bg-[#3A3B3C] border border-gray-600 rounded-md shadow-md text-sm z-50">
                        {currentUser &&
                          String(currentUser.id) === String(r.user?.id) && (
                            <>
                              <button
                                onClick={() => {
                                  setEditingId(r.id ?? null);
                                  setEditingContent(r.content);
                                  setMenuOpenId(null);
                                  setTimeout(
                                    () => inputRef.current?.focus(),
                                    50
                                  );
                                }}
                                className="block w-full text-left px-4 py-2 hover:bg-gray-600"
                              >
                                Edit
                              </button>

                              <button
                                onClick={() => handleDeleteRemark(r.id)}
                                className="block w-full text-left px-4 py-2 hover:bg-gray-600 text-red-400"
                              >
                                Delete
                              </button>
                            </>
                          )}

                        <button className="block w-full text-left px-4 py-2 hover:bg-gray-600">
                          Report Remark
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-3 relative flex items-start border-t border-gray-700 pt-3">
          {/* <Image
            src={getImageSrc(currentUser?.profileImage)}
            alt={currentUser?.name || "User"}
            width={35}
            height={35}
            className="rounded-full border border-[#3A3B3C] object-cover mt-1"
            unoptimized
          /> */}

          <div className="flex-1 relative ml-2">
            <input
              ref={inputRef}
              type="text"
              placeholder={editingId ? "Edit remark..." : "Write a remark..."}
              value={editingId ? editingContent : newRemark}
              onChange={(e) =>
                editingId
                  ? setEditingContent(e.target.value)
                  : setNewRemark(e.target.value)
              }
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  if (editingId) handleUpdateRemark();
                  else handleAddRemark();
                }
              }}
              className="w-full bg-[#3A3B3C] text-gray-200 rounded-full px-4 py-2 pr-28 text-sm focus:outline-none focus:ring-1 focus:ring-purple-500"
            />

            <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
              {editingId && (
                <button
                  onClick={() => {
                    setEditingId(null);
                    setEditingContent("");
                  }}
                  className="text-sm text-gray-300 px-2 py-1 hover:text-white"
                >
                  Cancel
                </button>
              )}

              <button
                onClick={() => {
                  if (editingId) handleUpdateRemark();
                  else handleAddRemark();
                }}
                disabled={
                  (editingId ? !editingContent.trim() : !newRemark.trim()) ||
                  loading
                }
                className={`p-1 transition-opacity ${
                  (editingId ? editingContent.trim() : newRemark.trim())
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
                      (editingId ? editingContent.trim() : newRemark.trim())
                        ? "fill-[#A855F7]"
                        : "fill-[#9CA3AF]"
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
    </div>
  );
}
