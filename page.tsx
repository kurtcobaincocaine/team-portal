"use client";
import { useState } from "react";

const ACTIONS: Record<string, string> = {
  teamaccept: "Accept into team", teamdeny: "Deny application",
  teamdenyblacklist: "Deny and blacklist", promotion: "Promote", demotion: "Demote",
  warning: "Warn", teamremove: "Remove from team",
};
const blank = { type: "teamaccept", member_id: "", team: "", detail: "" };

export default function Page() {
  const [password, setPassword] = useState("");
  const [data, setData] = useState<any>(null);
  const [form, setForm] = useState(blank);
  const [note, setNote] = useState("");

  const call = (init: RequestInit = {}) =>
    fetch("/api/dashboard", { ...init, headers: { "x-password": password } });

  async function load() {
    const res = await call();
    if (!res.ok) return setNote(res.status === 401 ? "Wrong password." : "Database isn't connected yet.");
    setData(await res.json());
    setNote("");
  }

  async function send() {
    if (form.type === "teamdenyblacklist" && !confirm("Blacklist this member?")) return;
    const res = await call({ method: "POST", body: JSON.stringify(form) });
    if (!res.ok) return setNote((await res.json()).error);
    setForm(blank);
    setNote("Sent to the bot. Press Refresh in about 15 seconds.");
  }

  const set = (k: string) => (e: any) => setForm({ ...form, [k]: e.target.value });
  const detailLabel =
    form.type === "teamaccept" ? "Position" :
    form.type === "promotion" || form.type === "demotion" ? "New rank and reason" : "Reason";

  return (
    <main>
      <style>{`
        body{margin:0;background:#eef1f6;color:#172033;font:16px/1.5 system-ui,sans-serif}
        main{max-width:640px;margin:auto;padding:24px 16px}
        input,select,button{font:inherit;padding:10px;border:1px solid #9aa5b8;border-radius:6px;width:100%;box-sizing:border-box;margin:4px 0 12px}
        button{background:#2f3f8f;color:#fff;border:0;cursor:pointer}
        article{background:#fff;padding:12px;border-left:4px solid #2f3f8f;margin-bottom:10px;white-space:pre-wrap;overflow-wrap:anywhere}
      `}</style>
      <h1>Team desk </h1>
      <p role="status">{note}</p>
      {!data ? (
        <>
          <input type="password" placeholder="Staff password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button onClick={load}>Log in</button>
        </>
      ) : (
        <>
          <select value={form.type} onChange={set("type")}>
            {Object.entries(ACTIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
          <input placeholder="Member ID" value={form.member_id} onChange={set("member_id")} />
          <input placeholder="Team" value={form.team} onChange={set("team")} />
          <input placeholder={detailLabel} value={form.detail} onChange={set("detail")} />
          <button onClick={send}>{ACTIONS[form.type]}</button>
          <button onClick={load}>Refresh</button>

          <h2>Applications</h2>
          {data.apps.length === 0 && <p>None yet. They appear after someone uses /apply.</p>}
          {data.apps.map((a: any, i: number) => (
            <article key={i}>
              <b>{a.applicant.display_name}</b> for {a.application.team}, {a.application.position}
              {"\n"}{a.application.experience}
              {"\n"}{a.application.motivation}
              <button onClick={() => {
                setForm({ type: "teamaccept", member_id: a.applicant.id, team: a.application.team, detail: a.application.position });
                window.scrollTo(0, 0);
              }}>Choose this applicant</button>
            </article>
          ))}

          <h2>What the bot did</h2>
          {data.results.map((r: any, i: number) => <article key={i}>{r.message}</article>)}
        </>
      )}
    </main>
  );
}
