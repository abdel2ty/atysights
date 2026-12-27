"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { opt } from "../lib/db";
export const Arrow = () => <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M7 17 17 7M8 7h9v9" /></svg>;
export const In = ({ children = "Let’s talk", light = false }) => <a href="https://www.linkedin.com/in/abdel2ty" target="_blank" rel="noopener noreferrer" className={"cta" + (light ? " light" : "")}>{children}<i><Arrow /></i></a>;

export function Row({ p }: { p: any }) {
  const v = useRef<HTMLVideoElement>(null);
  const play = (on: boolean) => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (on) v.current?.play().catch(() => {}); else v.current?.pause();
  };
  useEffect(() => {
    if (!v.current || !matchMedia("(hover: none)").matches) return;
    const o = new IntersectionObserver(([e]) => play(e.isIntersecting), { rootMargin: "-40% 0px -40% 0px" });
    o.observe(v.current);
    return () => o.disconnect();
  }, []);
  return (
    <Link href={`/p/${p.slug}`} onMouseEnter={() => play(true)} onMouseLeave={() => play(false)} className="card">
      <div className="shot" style={{ background: p.accent }}>
        {p.preview ? <video ref={v} src={opt(p.preview)} poster={opt(p.cover)} muted loop playsInline preload="none" />
          : p.cover ? <img src={opt(p.cover)} alt="" loading="lazy" /> : <span>{p.name}</span>}
      </div>
      <div className="meta">
        <div><h3>{p.name}</h3><p>{p.problem}</p>{p.type && <small style={{ color: p.accent }}>{p.type}</small>}</div>
        <i style={{ background: p.accent }}><Arrow /></i>
      </div>
    </Link>
  );
}
export function Icon({ l }: { l: any }) {
  const [bad, setBad] = useState(false);
  return (
    <a href={l.url} target="_blank" rel="noopener noreferrer" className="flex flex-col items-center gap-2 text-sm">
      {bad || !l.icon ? <b className="grid size-10 place-items-center border">{l.name[0]}</b>
        : <img src={opt(l.icon)} alt="" onError={() => setBad(true)} className="size-10 object-contain" />}
      {l.name}
    </a>
  );
}
export function Gallery({ items }: { items: { title: string; url: string }[] }) {
  const [i, set] = useState(0);
  return (<div>
    <img src={opt(items[i].url)} alt={items[i].title} className="w-full" />
    <div className="mt-3 flex flex-wrap gap-2">{items.map((s, n) =>
      <button key={n} onClick={() => set(n)} className="chip" aria-pressed={n === i}>{s.title || n + 1}</button>)}</div>
  </div>);
}
