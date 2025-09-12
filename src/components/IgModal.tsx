"use client";
import React, { useEffect } from "react";

export default function IgModal({ post, onClose, onPrev, onNext, hasPrev, hasNext }) {
  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && hasPrev) onPrev();
      if (e.key === "ArrowRight" && hasNext) onNext();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose, onPrev, onNext, hasPrev, hasNext]);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50">
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-white text-2xl"
      >
        ✕
      </button>
      <div className="max-w-3xl w-full flex flex-col items-center">
        {post.media_type === "VIDEO" ? (
          <video
            src={post.media_url}
            controls
            autoPlay
            className="w-full max-h-[80vh] rounded"
          />
        ) : (
          <img
            src={post.media_url}
            alt="post"
            className="w-full max-h-[80vh] object-contain rounded"
          />
        )}
        <a
          href={post.permalink}
          target="_blank"
          className="mt-2 text-blue-400 underline"
        >
          Abrir no Instagram
        </a>
      </div>
      {hasPrev && (
        <button
          className="absolute left-4 text-white text-3xl"
          onClick={onPrev}
        >
          ‹
        </button>
      )}
      {hasNext && (
        <button
          className="absolute right-4 text-white text-3xl"
          onClick={onNext}
        >
          ›
        </button>
      )}
    </div>
  );
}
