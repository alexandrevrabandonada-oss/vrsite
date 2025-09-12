"use client";

import * as React from "react";

export default function PdfViewer({ url }: { url: string }) {
  if (!url) return <p className="text-red-600">PDF não encontrado.</p>;
  return (
    <iframe
      src={url}
      title="PDF"
      className="w-full h-[80vh] border rounded"
    />
  );
}
