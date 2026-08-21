"use client";
import { useEffect, useState } from "react";

export default function VotePage() {
  const [config, setConfig] = useState(null);
  const [votes, setVotes] = useState({}); // catId -> nomineeIndex
  const [activeCat, setActiveCat] = useState(null); // {groupIndex, catIndex}
  const [reviewOpen, setReviewOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  // Matric gate state
  const [matric, setMatric] = useState("");
  const [matricStatus, setMatricStatus] = useState("idle"); // idle | checking | ok | not_member | already_voted | error
  const [matricMessage, setMatricMessage] = useState("");

  useEffect(() => {
    fetch("/api/config")
      .then((r) => r.json())
      .then((d) => setConfig(d.config));
    const saved = sessionStorage.getItem("ssesa_verified_matric");
    if (saved) {
      setMatric(saved);
      setMatricStatus("ok");
    }
  }, []);

  async function verifyMatric() {
    setMatricStatus("checking");
    setMatricMessage("");
    const res = await fetch("/api/verify-matric", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ matric }),
    });
    const data = await res.json();
    setMatricStatus(data.status);
    setMatricMessage(data.message || "");
    if (data.status === "ok") {
      sessionStorage.setItem("ssesa_verified_matric", matric.trim().toUpperCase());
    }
  }

  if (!config) {
    return (
      <main style={{ textAlign: "center", paddingTop: 100, color: "var(--muted)" }}>
        Loading ballot…
      </main>
    );
  }

  // ---- Matric gate screen ----
  if (matricStatus !== "ok") {
    return (
      <>
        <Hero />
        <main className="login-wrap">
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 24, color: "var(--gold-bright)", marginBottom: 6 }}>
            Verify Your Matric Number
          </h2>
          <p style={{ color: "var(--muted)", fontSize: 13 }}>
            Only registered SSESA students can vote. Enter your matric number to continue.
          </p>
          <input
            type="text"
            placeholder="e.g. SSE/2022/045"
            value={matric}
            onChange={(e) => setMatric(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && verifyMatric()}
            autoCapitalize="characters"
          />
          <button
            className="btn on"
            style={{ width: "100%" }}
            disabled={matricStatus === "checking" || !matric.trim()}
            onClick={verifyMatric}
          >
            {matricStatus === "checking" ? "Checking…" : "Continue"}
          </button>

          {matricStatus === "not_member" && (
            <div className="pill" style={{ marginTop: 18, display: "inline-flex" }}>
              🚫 Not recognized as an SSESA member
            </div>
          )}
          {matricStatus === "already_voted" && (
            <div className="pill" style={{ marginTop: 18, display: "inline-flex" }}>
              ✓ This matric number has already voted
            </div>
          )}
          {matricStatus === "error" && (
            <p style={{ color: "#e0a9a9", fontSize: 13, marginTop: 14 }}>{matricMessage}</p>
          )}
        </main>
      </>
    );
  }

  const allCats = config.flatMap((g) => g.categories);
  const doneCount = Object.keys(votes).length;
  const totalCount = allCats.length;
  const ready = doneCount === totalCount && totalCount > 0;

  function select(catId, nomineeIndex) {
    setVotes((v) => ({ ...v, [catId]: nomineeIndex }));
  }

  function openCat(groupIndex, catIndex) {
    setActiveCat({ groupIndex, catIndex });
  }

  async function submitBallot() {
    setError("");
    const res = await fetch("/api/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ votes, matric }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Something went wrong.");
      return;
    }
    sessionStorage.removeItem("ssesa_verified_matric");
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <>
        <Hero />
        <main style={{ textAlign: "center", paddingTop: 40 }}>
          <div className="crest" style={{ margin: "0 auto 14px" }}>✓</div>
          <h3 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, color: "var(--gold-bright)" }}>
            Thank You For Voting
          </h3>
          <p style={{ color: "var(--muted)", fontSize: 14 }}>
            Your ballot has been recorded. See you at the Dinner &amp; Award Night!
          </p>
        </main>
      </>
    );
  }

  const active =
    activeCat && config[activeCat.groupIndex].categories[activeCat.catIndex];

  return (
    <>
      <Hero />
      <main>
        {config.map((g, gi) => {
          const done = g.categories.filter((c) => votes[c.id] !== undefined).length;
          return (
            <section className="group" key={g.group}>
              <div className="group-head">
                <h2>{g.group}</h2>
                <div className="group-count">
                  {done} / {g.categories.length} selected
                </div>
              </div>
              <div className="grid">
                {g.categories.map((c, ci) => (
                  <div
                    key={c.id}
                    className={`card ${votes[c.id] !== undefined ? "picked" : ""}`}
                    onClick={() => openCat(gi, ci)}
                  >
                    <div className="stamp">Voted</div>
                    <div className="num">{ci + 1}</div>
                    <h3>{c.name}</h3>
                    <div className="selector">
                      {votes[c.id] !== undefined ? c.nominees[votes[c.id]] : "Tap to select…"}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </main>

      <footer className="votebar">
        <div>
          <div className="progress-label">Voting Progress</div>
          <div className="progress-value">
            {doneCount} / {totalCount} Categories Selected
          </div>
          <div className="bar">
            <div
              className="bar-fill"
              style={{ width: totalCount ? `${(doneCount / totalCount) * 100}%` : "0%" }}
            />
          </div>
        </div>
        <button
          className={`complete-btn ${ready ? "ready" : ""}`}
          disabled={!ready}
          onClick={() => setReviewOpen(true)}
        >
          Review &amp; Complete
        </button>
      </footer>

      {active && !reviewOpen && (
        <div className="overlay" onClick={(e) => e.target.classList.contains("overlay") && setActiveCat(null)}>
          <div className="modal">
            <div className="grp">Select One Nominee</div>
            <h3>{active.name}</h3>
            {active.nominees.map((n, i) => (
              <div
                key={i}
                className={`nominee ${votes[active.id] === i ? "sel" : ""}`}
                onClick={() => select(active.id, i)}
              >
                <span className="name">{n}</span>
                <span className="check" />
              </div>
            ))}
            <div className="modal-actions">
              <button className="btn" onClick={() => setActiveCat(null)}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {reviewOpen && (
        <div className="overlay">
          <div className="modal">
            <div className="review-body">
              <div className="thankyou">
                <div className="crest">SS</div>
                <h3 style={{ marginBottom: 4 }}>Ballot Review</h3>
                <div className="grp" style={{ marginBottom: 0 }}>
                  Confirm your selections below
                </div>
              </div>
              {config.map((g) => (
                <div key={g.group}>
                  <h4>{g.group}</h4>
                  {g.categories.map((c) => (
                    <div className="review-row" key={c.id}>
                      <span>{c.name}</span>
                      <span>{c.nominees[votes[c.id]]}</span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
            {error && <p style={{ color: "#e0a9a9", fontSize: 13, marginTop: 12 }}>{error}</p>}
            <div className="modal-actions">
              <button className="btn" onClick={() => setReviewOpen(false)}>
                Back to Ballot
              </button>
              <button className="btn on" onClick={submitBallot}>
                Submit Ballot
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Hero() {
  return (
    <header className="hero">
      <div className="crest">SS</div>
      <h1 className="title">SSESA Dinner &amp; Award Night</h1>
      <div className="subtitle">Official 2026 Voting Ballot</div>
      <span className="pill">⏳ Voting closes: to be announced</span>
    </header>
  );
}
