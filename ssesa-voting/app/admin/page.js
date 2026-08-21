"use client";
import { useEffect, useState } from "react";

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [authError, setAuthError] = useState("");
  const [data, setData] = useState(null);
  const [config, setConfig] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [roster, setRoster] = useState(null); // { total, voted }
  const [rosterText, setRosterText] = useState("");
  const [rosterMsg, setRosterMsg] = useState("");

  useEffect(() => {
    const saved = sessionStorage.getItem("ssesa_admin_pw");
    if (saved) {
      setPassword(saved);
      login(saved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function login(pw) {
    setAuthError("");
    setLoading(true);
    const res = await fetch("/api/results", { headers: { "x-admin-password": pw } });
    if (!res.ok) {
      setLoading(false);
      setAuthError("Incorrect password.");
      return;
    }
    const d = await res.json();
    sessionStorage.setItem("ssesa_admin_pw", pw);
    setData(d);
    setAuthed(true);
    const cfgRes = await fetch("/api/config");
    const cfgData = await cfgRes.json();
    setConfig(cfgData.config);
    const rosterRes = await fetch("/api/admin/matrics", { headers: { "x-admin-password": pw } });
    if (rosterRes.ok) setRoster(await rosterRes.json());
    setLoading(false);
  }

  async function refresh() {
    const res = await fetch("/api/results", { headers: { "x-admin-password": password } });
    if (res.ok) setData(await res.json());
    const rosterRes = await fetch("/api/admin/matrics", { headers: { "x-admin-password": password } });
    if (rosterRes.ok) setRoster(await rosterRes.json());
  }

  async function uploadRoster() {
    setRosterMsg("Uploading…");
    const matrics = rosterText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (matrics.length === 0) {
      setRosterMsg("Paste at least one matric number first.");
      return;
    }
    const res = await fetch("/api/admin/matrics", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": password },
      body: JSON.stringify({ matrics }),
    });
    const d = await res.json();
    if (!res.ok) {
      setRosterMsg(d.error || "Upload failed.");
      return;
    }
    setRoster({ total: d.total, voted: d.voted });
    setRosterMsg(`Loaded ${d.loaded} matric numbers. This replaced the previous roster.`);
    setRosterText("");
  }

  function handleRosterFile(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setRosterText((prev) => (prev ? prev + "\n" : "") + String(reader.result));
    reader.readAsText(file);
  }

  async function adminAction(body) {
    const res = await fetch("/api/admin/config", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-admin-password": password },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      const d = await res.json();
      setConfig(d.config);
      refresh();
    } else {
      alert("Action failed.");
    }
  }

  if (!authed) {
    return (
      <main className="login-wrap">
        <div className="crest" style={{ margin: "0 auto 14px" }}>SS</div>
        <h1 className="title" style={{ fontSize: 34 }}>Organizer Sign In</h1>
        <p style={{ color: "var(--muted)", fontSize: 13 }}>Enter the admin password to view live results.</p>
        <input
          type="password"
          placeholder="Admin password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && login(password)}
        />
        <button className="btn on" style={{ width: "100%" }} disabled={loading} onClick={() => login(password)}>
          {loading ? "Checking…" : "Sign In"}
        </button>
        {authError && <p style={{ color: "#e0a9a9", fontSize: 13, marginTop: 12 }}>{authError}</p>}
      </main>
    );
  }

  return (
    <>
      <header className="hero">
        <div className="crest">SS</div>
        <h1 className="title">Organizer Dashboard</h1>
        <div className="subtitle">Live Results &amp; Ballot Editor</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
          <button className="btn" onClick={refresh}>Refresh Results</button>
          <button className={`btn ${editMode ? "on" : ""}`} onClick={() => setEditMode((v) => !v)}>
            Edit Ballot: {editMode ? "On" : "Off"}
          </button>
        </div>
      </header>

      <main>
        <div className="top-stats">
          <div className="stat">
            <div className="n">{data.totalSubmissions}</div>
            <div className="l">Ballots Submitted</div>
          </div>
          <div className="stat">
            <div className="n">{roster ? roster.total : "—"}</div>
            <div className="l">Matric Numbers On Roster</div>
          </div>
          <div className="stat">
            <div className="n">{roster ? roster.voted : "—"}</div>
            <div className="l">Matric Numbers That Voted</div>
          </div>
          <div className="stat">
            <div className="n">{config.flatMap((g) => g.categories).length}</div>
            <div className="l">Categories</div>
          </div>
        </div>

        <section className="group">
          <div className="group-head">
            <h2>Student Roster</h2>
          </div>
          <div className="results-cat">
            <p style={{ color: "var(--muted)", fontSize: 13, marginTop: 0 }}>
              Only matric numbers on this list can vote. Paste them below (one per line, or comma-separated)
              or upload a .txt / .csv file. Uploading replaces the entire roster.
            </p>
            <textarea
              rows={6}
              placeholder={"SSE/2022/001\nSSE/2022/002\nSSE/2022/003\n..."}
              value={rosterText}
              onChange={(e) => setRosterText(e.target.value)}
              style={{
                width: "100%",
                background: "var(--panel-3)",
                border: "1px solid var(--line)",
                borderRadius: 8,
                color: "var(--cream)",
                padding: "10px 12px",
                fontSize: 13,
                fontFamily: "'Work Sans', sans-serif",
                resize: "vertical",
              }}
            />
            <div style={{ display: "flex", gap: 10, marginTop: 10, flexWrap: "wrap", alignItems: "center" }}>
              <input type="file" accept=".txt,.csv" onChange={handleRosterFile} style={{ fontSize: 12, color: "var(--muted)" }} />
              <button className="btn on" onClick={uploadRoster}>
                Upload Roster
              </button>
            </div>
            {rosterMsg && <p style={{ color: "var(--gold-bright)", fontSize: 13, marginTop: 10 }}>{rosterMsg}</p>}
          </div>
        </section>

        {data.results.map((g, gi) => (
          <section className="group" key={g.group}>
            <div className="group-head">
              <h2>{g.group}</h2>
            </div>
            {g.categories.map((c) => {
              const maxVotes = Math.max(1, ...c.tally.map((t) => t.votes));
              const cfgCat = config[gi].categories.find((cc) => cc.name === c.name);
              return (
                <div className="results-cat" key={c.name}>
                  <h3>{c.name}</h3>
                  {c.tally.map((t, i) => (
                    <div className={`tally-row ${i === 0 && t.votes > 0 ? "leader" : ""}`} key={t.name}>
                      <span className="rank">{i + 1}</span>
                      <span className="tname">{t.name}</span>
                      <span className="tbar-wrap">
                        <span className="tbar" style={{ width: `${(t.votes / maxVotes) * 100}%` }} />
                      </span>
                      <span className="tcount">{t.votes}</span>
                      {editMode && (
                        <button
                          className="btn"
                          style={{ padding: "4px 8px", fontSize: 11 }}
                          onClick={() =>
                            adminAction({
                              action: "removeNominee",
                              categoryId: cfgCat.id,
                              nomineeIndex: cfgCat.nominees.indexOf(t.name),
                            })
                          }
                        >
                          ✕
                        </button>
                      )}
                    </div>
                  ))}
                  {editMode && (
                    <AddNomineeRow
                      onAdd={(name) => adminAction({ action: "addNominee", categoryId: cfgCat.id, name })}
                    />
                  )}
                  {editMode && (
                    <button
                      className="btn"
                      style={{ marginTop: 10, fontSize: 11 }}
                      onClick={() => {
                        if (confirm(`Remove category "${c.name}"?`)) {
                          adminAction({ action: "removeCategory", categoryId: cfgCat.id });
                        }
                      }}
                    >
                      Remove This Category
                    </button>
                  )}
                </div>
              );
            })}
            {editMode && (
              <AddCategoryRow onAdd={(name) => adminAction({ action: "addCategory", groupIndex: gi, name })} />
            )}
          </section>
        ))}
      </main>
    </>
  );
}

function AddNomineeRow({ onAdd }) {
  const [val, setVal] = useState("");
  return (
    <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
      <input
        placeholder="Add a nominee…"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        style={{
          flex: 1,
          background: "var(--panel-3)",
          border: "1px solid var(--line)",
          borderRadius: 8,
          color: "var(--cream)",
          padding: "8px 10px",
          fontSize: 13,
        }}
      />
      <button
        className="btn"
        onClick={() => {
          if (val.trim()) {
            onAdd(val.trim());
            setVal("");
          }
        }}
      >
        Add
      </button>
    </div>
  );
}

function AddCategoryRow({ onAdd }) {
  const [val, setVal] = useState("");
  return (
    <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
      <input
        placeholder="New category name…"
        value={val}
        onChange={(e) => setVal(e.target.value)}
        style={{
          flex: 1,
          background: "var(--panel-3)",
          border: "1px solid var(--line)",
          borderRadius: 8,
          color: "var(--cream)",
          padding: "10px 12px",
          fontSize: 13,
        }}
      />
      <button
        className="btn on"
        onClick={() => {
          if (val.trim()) {
            onAdd(val.trim());
            setVal("");
          }
        }}
      >
        + Add Category
      </button>
    </div>
  );
}
