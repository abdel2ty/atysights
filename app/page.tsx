import { db } from "../lib/db";
import { Row, Icon, In } from "./ui";
import { Type, Wave, Motion } from "./live";
export const dynamic = "force-dynamic";
const count = (n: number) => `${n} ${n === 1 ? "project" : "projects"} built`;
export default async function Home() {
  const [p, s, l] = await Promise.all([
    db.from("projects").select("*").eq("published", true).order("position"),
    db.from("settings").select("*").single(),
    db.from("social_links").select("*").eq("visible", true).order("position"),
  ]);
  if (p.error) throw p.error;
  return (<>
    <div className="hero">
      <Motion />
      <header className="wrap nav"><div className="brand"><img src="/logo.png" alt="ATYSIGHTS" /></div><nav><a href="#work">Work</a><a href="#contact">Contact</a></nav><In /></header>
      <div className="giant" aria-hidden>{[..."PORTFOLIO"].map((c, i) => <b key={i} style={{ animationDelay: `${0.5 + i * 0.05}s` }}>{c}</b>)}</div>
      <section className="wrap stage">
        <div className="intro"><Type phrases={s.data?.hero?.includes("|") ? s.data.hero.split("|").map((x: string) => x.trim()).filter(Boolean) : [s.data?.hero || "Tools built for your business", "Less manual work. More clarity.", "Your idea, turned into a working system."]} /><In light>Start a conversation</In></div>
        <img src="/me.webp" alt="3D avatar of the developer" className="me" />
        <p className="note"><strong>From first sketch to daily use.</strong>Software designed around the way your team already works.</p>
      </section>
    </div>
    <div className="reel" aria-hidden><div>{[0, 1].map((n) => <span key={n}>Design <em>Build</em> Launch <em>Improve</em>&nbsp;</span>)}</div></div>
    <p className="wrap say" data-words>{"Scattered files, slow follow ups and repeated work become one clear system your team actually enjoys using.".split(" ").map((w, i) => <span key={i}>{w} </span>)}</p>
    <main id="work" className="sheet">
      <div className="wrap work">
        <aside data-rv>
          <h2>My work</h2>
          <p>{p.data.length > 0 ? count(p.data.length) + ". Open one and try it." : "Fresh projects are on the way."}</p>
          <img src="/point.webp" alt="" />
        </aside>
        <div className="list">{p.data.length ? p.data.map((x) => <div key={x.id} data-rv><Row p={x} /></div>)
          : <div className="empty"><h3>Something is being prepared</h3><p>Until then, tell me what you need.</p><In /></div>}</div>
      </div>
    </main>
    <section className="how"><div className="wrap">
      <h2>How a project goes</h2>
      <ol>{[["Understand the work", "We go through how your team works today and where time gets lost."], ["Design the flow", "You see the screens and agree on them before the build starts."], ["Build and try it", "You use working versions early and say what needs to change."], ["Launch and improve", "The system goes into daily use and keeps getting better."]].map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
    </div></section>
    <footer id="contact" className="wrap pb-8">
      <div className="band hi" data-rv><h2>Let’s build the tool your business is missing</h2><In light>Message me on LinkedIn</In><Wave /><div className="foot"><span>© {new Date().getFullYear()} ATYSIGHTS</span><a href="#" className="totop">Back to top<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden><path d="M12 19V5M5 12l7-7 7 7" /></svg></a></div></div>
      {[["social", "Follow me"], ["freelance", "Hire me"]].map(([g, t]) => {
        const items = l.data?.filter((x) => x.grp === g) ?? [];
        return items.length > 0 && <div key={g} className="links"><h3>{t}</h3><div>{items.map((x) => <Icon key={x.id} l={x} />)}</div></div>;
      })}
      <img src="/logo.png" alt="" className="sign" />
    </footer>
  </>);
}
