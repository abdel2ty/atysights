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
  const next = list[(i + 1) % list.length], screens = lines(p.screens);
  return (<>
    <header className="wrap nav dark"><Link href="/"><img src="/logo.png" alt="ATYSIGHTS" /></Link><nav><Link href="/#work">All work</Link></nav><In /></header>
    <main className="wrap detail">
      <div className="phead" style={{ background: p.accent }}><small>{p.type}</small><h1>{p.name}</h1><p>{p.problem}</p></div>
      {p.video && <video src={opt(p.video)} poster={opt(p.cover)} controls preload="none" className="frame" />}
      {p.body && <section><h2>About the project</h2><p className="max-w-2xl whitespace-pre-line text-lg">{p.body}</p></section>}
      {(p.live_url || screens.length > 0) && <section><h2>Try it</h2>
        {p.live_url && <><iframe src={p.live_url} title={p.name} loading="lazy" className="frame h-[70vh]" />
          <a href={p.live_url} target="_blank" rel="noopener noreferrer" className="chip mt-3 inline-block">Open in a new tab</a></>}
        {screens.length > 0 && <Gallery items={screens} />}</section>}
      {lines(p.videos).map((v) => <section key={v.url}><h2>{v.title || "Video"}</h2><video src={opt(v.url)} controls preload="metadata" className="frame" /></section>)}
      {lines(p.pdfs).map((d) => <details key={d.url} className="doc"><summary>{d.title || "PDF"}</summary>
        <iframe src={d.url} loading="lazy" className="h-[70vh] w-full" />
        <a href={d.url.replace("/upload/", "/upload/fl_attachment/")} className="chip">Download</a></details>)}
      <div className="band"><h2>Want one for your business?</h2><In light>Message me on LinkedIn</In></div>
      {next.id !== p.id && <Link href={`/p/${next.slug}`} className="doc block text-2xl">Next project: {next.name}</Link>}
    </main>
  </>);
}
