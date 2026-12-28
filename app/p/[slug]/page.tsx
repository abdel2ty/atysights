import Link from "next/link";
import { notFound } from "next/navigation";
import { db, opt, lines } from "../../../lib/db";
import { Gallery, In } from "../../ui";
export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };
const all = async () => (await db.from("projects").select("*").eq("published", true).order("position")).data ?? [];
export async function generateMetadata({ params }: Props) {
  const slug = decodeURIComponent((await params).slug);
  const p = (await all()).find((x) => x.slug === slug);
  return p && { title: p.name, description: p.problem, openGraph: { title: p.name, description: p.problem, images: p.cover ? [p.cover] : [] } };
}
export default async function Page({ params }: Props) {
  const slug = decodeURIComponent((await params).slug);
  const list = await all(), i = list.findIndex((x) => x.slug === slug), p = list[i];
  if (!p) notFound();
  const next = list[(i + 1) % list.length], screens = lines(p.screens), videos = lines(p.videos), pdfs = lines(p.pdfs);
  const features: string[] = (p.features ?? "").split("\n").filter((x: string) => x.trim());
  const facts = [["Client", p.client], ["Type", p.type], ["Year", p.year], ["Duration", p.duration], ["Built with", p.stack]].filter((f) => f[1]);
  const shot: string | undefined = p.cover || screens[0]?.url;
  const extra = [["Live demo", p.live_url ? "Available" : ""], ["Screens", screens.length], ["Videos", videos.length + (p.video ? 1 : 0)], ["Documents", pdfs.length]].filter((f) => f[1]);
  const clips = [...(p.video ? [{ title: "", url: p.video }] : []), ...videos], [first, ...more] = clips;
  const parts = ([["videos", "More videos", more.length], ["overview", "Overview", p.body], ["features", "Features", features.length], ["live", "Live demo", p.live_url], ["gallery", "Gallery", screens.length], ["files", "Files", pdfs.length]] as const).filter((x) => x[2]);
  const block = (id: string, children: React.ReactNode) => parts.some((x) => x[0] === id) &&
    <section id={id} className="part"><h2>{parts.find((x) => x[0] === id)![1]}</h2><div>{children}</div></section>;
  const hex = /^#[0-9a-f]{6}$/i.test(p.accent) ? p.accent : "#0055FF";
  const light = [1, 3, 5].reduce((t, at, n) => t + parseInt(hex.slice(at, at + 2), 16) * [0.299, 0.587, 0.114][n], 0) > 160;
  return (<div className="proj" style={{ "--a": hex, "--on": light ? "#07122b" : "#fff" } as React.CSSProperties}>
    <header className="wrap nav"><Link href="/"><img src="/logo.png" alt="ATYSIGHTS" /></Link><nav><Link href="/#work">All work</Link></nav><In /></header>
    <main className="wrap">
      <div className={"top" + (first ? "" : shot || p.live_url ? " wide" : " solo")}>
        <div><h1 dir="auto">{p.name}</h1><p dir="auto">{p.problem}</p>
          {p.live_url && <a href={p.live_url} target="_blank" rel="noopener noreferrer" className="go">Open the live project</a>}</div>
        {first ? <video src={opt(first.url)} autoPlay muted loop controls playsInline preload="metadata" className="reelv" />
          : (shot || p.live_url) && <div className="screen">{shot ? <img src={opt(shot)} alt={p.name} /> : <div className="mini-live" aria-hidden><iframe src={p.live_url} title="" tabIndex={-1} /></div>}</div>}
      </div>
      <dl className="strip">{[...facts, ...extra].map(([k, v]) => <div key={k}><dt>{k}</dt><dd dir="auto">{v}</dd></div>)}</dl>
      {parts.length > 1 && <nav className="jump">{parts.map(([id, t]) => <a key={id} href={`#${id}`}>{t}</a>)}</nav>}
      {block("videos", <div className="gal">{more.map((v) => <figure key={v.url}><video src={opt(v.url)} controls playsInline preload="metadata" className="reelv" />{v.title && <figcaption>{v.title}</figcaption>}</figure>)}</div>)}
      {block("overview", <p className="story" dir="auto">{p.body}</p>)}
      {block("features", <ul className="feat">{features.map((f) => <li key={f} dir="auto">{f}</li>)}</ul>)}
      {block("live", <iframe src={p.live_url} title={p.name} loading="lazy" className="frame h-[70vh]" />)}
      {block("gallery", <Gallery items={screens} />)}
      {block("files", pdfs.map((d) => <details key={d.url} className="file"><summary>{d.title || "PDF"}</summary>
        <iframe src={d.url} loading="lazy" className="h-[70vh] w-full" />
        <a href={d.url.replace("/upload/", "/upload/fl_attachment/")}>Download</a></details>))}
      <div className="band"><h2>Want one for your business?</h2><In light>Message me on LinkedIn</In></div>
      {next.id !== p.id && <Link href={`/p/${next.slug}`} className="next">Next project: {next.name}</Link>}
    </main>
  </div>);
}
