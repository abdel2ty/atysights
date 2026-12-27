"use client";
import { useEffect, useState } from "react";
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
export function Type({ phrases }: { phrases: string[] }) {
  const [[i, n, back], set] = useState<[number, number, boolean]>([0, 0, false]);
  const text = phrases[i % phrases.length];
  useEffect(() => {
    if (still()) { set([0, phrases[0].length, false]); return; }
    const full = n === text.length;
    const t = setTimeout(() => {
      if (!back) set(full ? [i, n, true] : [i, n + 1, false]);
      else set(n ? [i, n - 1, true] : [i + 1, 0, false]);
    }, !back && full ? 2200 : back ? 25 : 55);
    return () => clearTimeout(t);
  }, [i, n, back]);
  return (<h1 className="type" aria-label={phrases[0]}>
    {phrases.map((p) => <span key={p} aria-hidden className="ghosted">{p}</span>)}
    <span aria-hidden>{text.slice(0, n)}<i /><span className="ghosted">{text.slice(n)}</span></span>
  </h1>);
}
export function Wave({ small = false }) {
  const [f, set] = useState(0);
  useEffect(() => {
    if (still()) return;
    const t = setInterval(() => set((x) => (x + 1) % 36), 75);
    return () => clearInterval(t);
  }, []);
  return <div className={"wave" + (small ? " mini" : "")} aria-hidden style={{ backgroundPositionX: `${(f * 100) / 35}%` }} />;
}
export function Motion() {
  useEffect(() => {
    if (still()) return;
    const root = document.documentElement; root.classList.add("motion");
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && e.target.classList.add("in")), { threshold: 0.15 });
    document.querySelectorAll("[data-rv]").forEach((el) => io.observe(el));
    const scroll = () => {
      root.style.setProperty("--s", String(Math.min(scrollY, 900)));
      const box = document.querySelector("[data-words]");
      if (!box) return;
      const r = box.getBoundingClientRect(), done = (innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.3);
      const w = box.querySelectorAll("span");
      w.forEach((el, i) => el.classList.toggle("lit", i / w.length < done));
    };
    const move = (e: PointerEvent) => { root.style.setProperty("--mx", String(e.clientX / innerWidth - 0.5)); root.style.setProperty("--my", String(e.clientY / innerHeight - 0.5)); };
    addEventListener("scroll", scroll, { passive: true }); addEventListener("pointermove", move); scroll();
    return () => { io.disconnect(); removeEventListener("scroll", scroll); removeEventListener("pointermove", move); root.classList.remove("motion"); };
  }, []);
  return <div className="curtain" aria-hidden />;
}
