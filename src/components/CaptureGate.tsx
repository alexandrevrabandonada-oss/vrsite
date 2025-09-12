"use client";
import React from "react";
import CaptureModal from "./CaptureModal";

export default function CaptureGate() {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    try {
      const already = sessionStorage.getItem("va_cap_shown");
      if (!already) {
        const t = setTimeout(() => setOpen(true), 2500);
        return () => clearTimeout(t);
      }
    } catch {}
  }, []);

  React.useEffect(() => {
    if (open === false) {
      try { sessionStorage.setItem("va_cap_shown", "1"); } catch {}
    }
  }, [open]);

  return (
    <>
      <CaptureModal open={open} onClose={() => setOpen(false)} />
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-4 right-4 z-40 rounded-full bg-amber-400 text-black font-semibold px-4 py-2 shadow-lg hover:opacity-90"
        aria-label="Participar / Deixar contato"
      >
        Participar
      </button>
    </>
  );
}