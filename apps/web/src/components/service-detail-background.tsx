"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import styles from "./service-detail-background.module.css";

export function ServiceDetailBackground({ images }: { images: string[] }) {
  const [frame, setFrame] = useState({ current: 0, previous: 0 });

  useEffect(() => {
    if (images.length < 2) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) setFrame(({ current }) => ({ previous: current, current: (current + 1) % images.length }));
    }, 3500);
    return () => window.clearInterval(timer);
  }, [images.length]);

  if (!images.length) return null;

  return <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl" aria-hidden="true">
    {frame.previous !== frame.current && <Image src={images[frame.previous]} alt="" fill unoptimized sizes="(max-width: 1200px) 100vw, 1152px" className="object-cover" />}
    <div key={frame.current} className={`absolute inset-0 ${frame.previous !== frame.current ? styles.slideIn : ""}`}>
      <Image src={images[frame.current]} alt="" fill unoptimized loading="eager" sizes="(max-width: 1200px) 100vw, 1152px" className="object-cover" />
    </div>
    <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-slate-950/80 to-slate-950/65" />
  </div>;
}
