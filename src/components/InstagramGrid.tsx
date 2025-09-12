"use client";
import React from "react";

export default function InstagramGrid({ posts, onSelect }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
      {posts.map((post, idx) => (
        <div
          key={post.id}
          className="relative cursor-pointer"
          onClick={() => onSelect(idx)}
        >
          {post.media_type === "VIDEO" ? (
            <video
              src={post.media_url}
              className="w-full h-full object-cover rounded"
              muted
            />
          ) : (
            <img
              src={post.media_url}
              alt="post"
              className="w-full h-full object-cover rounded"
            />
          )}
        </div>
      ))}
    </div>
  );
}
