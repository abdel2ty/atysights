"use client";
import { useEffect, useState } from "react";
import { db, opt } from "../../lib/db";
// [column, label, kind]
const T: Record<string, { label: string; f: string[][] }> = {
  projects: { label: "Projects", f: [["name", "Name"], ["slug", "Slug"], ["type", "Type"], ["client", "Client"], ["year", "Year"], ["duration", "Duration"], ["stack", "Built with"], ["features", "Features: one per line", "area"], ["problem", "Problem"], ["body", "Explanation", "area"], ["accent", "Accent color", "color"], ["cover", "Cover image", "link"], ["preview", "Preview video", "link"], ["video", "Main video", "link"], ["live_url", "Live URL"], ["videos", "Videos: one per line, title | https://link", "list"], ["pdfs", "PDFs: one per line, title | https://link", "list"], ["screens", "Screens: one per line, title | https://link", "list"], ["position", "Order", "number"], ["published", "Published", "check"]] },
  social_links: { label: "Links", f: [["name", "Platform"], ["icon", "Icon", "link"], ["url", "Profile URL"], ["grp", "Group", "group"], ["position", "Order", "number"], ["visible", "Visible", "check"]] },
  settings: { label: "Settings", f: [["hero", "Headline"]] },
};
const GROUPS = [["Basics", "name slug problem body"], ["Project info", "client year duration stack features"], ["Media", "cover preview video screens videos pdfs live_url"]];
const SIDE = [["Status", "published visible position"], ["Organization", "type grp"], ["Appearance", "accent"]];
const CHECK: string[][] = [["cover", "Cover image"], ["problem", "Problem"], ["body", "Explanation"], ["features", "Features"], ["screens", "Gallery screens"], ["client", "Client"], ["stack", "Built with"]];
const done = (r: any) => CHECK.filter(([k]) => r[k]).length;
export default function Admin() {
  const [user, setUser] = useState<any>(null), [tab, setTab] = useState("projects");
  const [rows, setRows] = useState<any[]>([]), [row, setRow] = useState<any>(null);
  const [msg, setMsg] = useState(""), [mail, setMail] = useState(""), [pass, setPass] = useState("");
  const load = async () => setRows((await db.from(tab).select("*").order(tab === "settings" ? "id" : "position")).data ?? []);
  useEffect(() => {
    const { data } = db.auth.onAuthStateChange((_, s) => setUser(s?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, []);
  useEffect(() => { setRow(null); if (user) load(); }, [user?.id, tab]);
  const [filter, setFilter] = useState("All"), [q, setQ] = useState("");
  if (!user) return (<div className="adm login"><form className="box" onSubmit={async (e) => { e.preventDefault(); const { error } = await db.auth.signInWithPassword({ email: mail, password: pass }); setMsg(error ? "Wrong email or password" : ""); }}>
    <img src="/logo.png" alt="ATYSIGHTS" /><h1>Log in</h1>
    <label>Email<input type="email" value={mail} onChange={(e) => setMail(e.target.value)} /></label>
    <label>Password<input type="password" value={pass} onChange={(e) => setPass(e.target.value)} /></label>
    <button className="pri">Log in</button><p role="status">{msg}</p></form></div>);
  const put = (k: string, v: any) => setRow((r: any) => ({ ...r, [k]: v }));
  async function save() {
    const clean = Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v === "" && ["cover", "preview", "video", "live_url", "icon"].includes(k) ? null : v]));
    const { error } = await db.from(tab).upsert(clean);
    setMsg(error ? error.message : "Saved");
    if (!error) { setRow(null); load(); }
  }
  const fields = T[tab].f;
  const field = ([k, label, kind]: string[]) => <label key={k} className={kind === "check" ? "check" : ""}>{label}
    {kind === "check" ? <input type="checkbox" checked={!!row[k]} onChange={(e) => put(k, e.target.checked)} />
      : kind === "group" ? <select value={row[k]} onChange={(e) => put(k, e.target.value)}><option value="social">Social</option><option value="freelance">Freelance</option></select>
      : kind === "area" || kind === "list" ? <textarea rows={4} value={row[k] ?? ""} onChange={(e) => put(k, e.target.value)} />
        : <input placeholder={kind === "link" ? "https://" : ""} type={kind === "number" ? "number" : kind === "color" ? "color" : "text"} value={row[k] ?? ""} onChange={(e) => put(k, kind === "number" ? +e.target.value : e.target.value)} />}
    {(k === "cover" || k === "icon") && row[k] && <img src={opt(row[k])} alt="" />}
  </label>;
  const shown = rows.filter((r) => (filter === "All" || (filter === "Live") === r.published) && `${r.name} ${r.type} ${r.client ?? ""}`.toLowerCase().includes(q.toLowerCase()));
  const card = ([title, keys]: string[]) => { const list = keys.split(" ").flatMap((k) => fields.filter((f) => f[0] === k));
    return list.length > 0 && <div key={title} className="box">{tab === "projects" && <h2>{title}</h2>}{list.map(field)}</div>; };
  return (<div className="adm">
    <div className="bar"><b>ATYSIGHTS Admin</b>{msg && <span role="status">{msg}</span>}<a href="/" target="_blank">View site</a></div>
    <nav>{Object.entries(T).map(([k, t]) => <button key={k} aria-current={k === tab} onClick={() => { setTab(k); setMsg(""); setFilter("All"); }}>{t.label}</button>)}
      <button onClick={() => db.auth.signOut()}>Log out</button></nav>
    <section>
      <div className="head"><h1>{row ? (row.id ? row.name ?? "Settings" : "New") : T[tab].label}</h1>
        {row ? <div><button onClick={() => setRow(null)}>Discard</button><button className="pri" onClick={save}>Save</button></div>
          : tab !== "settings" && <button className="pri" onClick={() => setRow(tab === "projects" ? { accent: "#0055FF", published: false, position: rows.length } : { grp: "social", visible: true, position: rows.length })}>{tab === "projects" ? "Add project" : "Add link"}</button>}</div>
      {!row && tab === "projects" && <div className="stats">{[["All projects", rows.length], ["Live", rows.filter((r) => r.published).length], ["Drafts", rows.filter((r) => !r.published).length]].map(([t, n]) => <div key={t} className="box"><span>{t}</span><strong>{n}</strong></div>)}</div>}
      {!row ? <div className="box table">
        {tab === "projects" && <div className="tabs">{["All", "Live", "Draft"].map((x) => <button key={x} aria-pressed={x === filter} onClick={() => setFilter(x)}>{x}</button>)}</div>}
        {tab === "projects" && <input className="search" type="search" placeholder="Search by name, type or client" value={q} onChange={(e) => setQ(e.target.value)} />}
        {!(tab === "projects" ? shown : rows).length && <p className="p-8 text-center">Nothing here yet.</p>}
        {(tab === "projects" ? shown : rows).map((r) => { const on = tab === "projects" ? r.published : r.visible; return <div key={r.id} className="tr">
          <button onClick={() => setRow(r)}>{r.cover || r.icon ? <img src={opt(r.cover || r.icon)} alt="" /> : <em />}<span>{r.name ?? "Homepage headline"}{tab === "projects" && <small>{[r.type, r.client, `/p/${r.slug}`].filter(Boolean).join(", ")}</small>}</span></button>
          {tab === "projects" && <meter min={0} max={CHECK.length} value={done(r)} title={`${done(r)} of ${CHECK.length} details filled`} />}
          {tab !== "settings" && <><span className={on ? "badge on" : "badge"}>{on ? "Active" : "Draft"}</span>
            <button className="del" onClick={async () => { if (confirm("Delete this item?")) { await db.from(tab).delete().eq("id", r.id); load(); } }}>Delete</button></>}
        </div>; })}
      </div> : <div className="form">
        <div className="col">{tab === "projects" ? GROUPS.map(card) : <div className="box">{fields.filter((f) => !SIDE.some((s) => s[1].split(" ").includes(f[0]))).map(field)}</div>}</div>
        {tab !== "settings" && <div className="col">{SIDE.map(card)}
          {tab === "projects" && <div className="box"><h2>Page completeness</h2><meter min={0} max={CHECK.length} value={done(row)} />
            {CHECK.map(([k, t]) => <span key={k}>{row[k] ? "✓" : "○"} {t}</span>)}
            {row.id && row.published && <a href={`/p/${row.slug}`} target="_blank">View project page</a>}</div>}</div>}
      </div>}
    </section>
  </div>);
}
