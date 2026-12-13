"use client";

import { useEffect, useState } from "react";

const API = "/api/lifecycle-session";

const STAGES = [
  "MANUFACTURED",
  "DISTRIBUTED",
  "IN_OPERATION",
  "MAINTENANCE",
  "SECOND_LIFE",
  "RECYCLING",
  "RECYCLED"
];

type LifecycleEvent = {
  id: number;
  stage: string;
  description: string;
  location: string;
  actor: string;
  created_at: string;
  transaction_hash: string | null;
};

type Lifecycle = {
  battery_id: string;
  current_stage: string | null;
  allowed_transitions: string[];
  event_count: number;
  events: LifecycleEvent[];
};

export default function BatteryLifecyclePage() {
  const [batteryId, setBatteryId] = useState("");
  const [batteries, setBatteries] = useState<{battery_id: string; serial_number: string | null; manufacturer: string | null}[]>([]);
  const [signedIn, setSignedIn] = useState(false);
  const [checking, setChecking] = useState(true);
  const [adminOpen, setAdminOpen] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [data, setData] = useState<Lifecycle | null>(null);
  const [stage, setStage] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [actor, setActor] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function listBatteries() {
    const response = await fetch(API, { cache: "no-store" });
    if (response.status === 401) { setSignedIn(false); return; }
    if (!response.ok) throw new Error("Battery list unavailable: " + response.status);
    const result = await response.json();
    const list = result.batteries as typeof batteries;
    if (!Array.isArray(list)) throw new Error("Invalid battery list");
    setBatteries(list);
    setBatteryId(previous => list.some(b => b.battery_id === previous) ? previous : (list[0]?.battery_id || ""));
    setSignedIn(result.authenticated === true);
  }

  useEffect(() => {
    void listBatteries().catch(e => setError(e.message)).finally(() => setChecking(false));
  }, []);

  async function signIn() {
    setLoading(true);
    setError("");
    try {
      const r = await fetch(API, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "login", key: apiKey })
      });
      if (!r.ok) throw new Error(r.status === 401 ? "Invalid Render API key" : "Login failed: " + r.status);
      setApiKey("");
      await listBatteries();
    } catch (e) { setError(e instanceof Error ? e.message : "Login failed"); }
    finally { setLoading(false); }
  }

  async function signOut() {
    setLoading(true);
    try {
      const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({action: "logout"}) });
      if (!r.ok) throw new Error("Sign out failed");
      setSignedIn(false); setData(null); setBatteries([]); setBatteryId(""); setApiKey(""); setError("");
    } catch (e) { setError(e instanceof Error ? e.message : "Sign out failed"); }
    finally { setLoading(false); }
  }

  async function loadLifecycle() {
    setLoading(true);
    setError("");
    setData(null);

    try {
      if (!batteryId.trim()) {
        throw new Error("Select a battery first");
      }

      const response = await fetch(
        `${API}?id=${encodeURIComponent(batteryId.trim())}`,
        {
          cache: "no-store"
        }
      );

      if (!response.ok) {
        throw new Error(`Request failed: ${response.status}`);
      }

      const result: Lifecycle = await response.json();

      setData(result);
      setStage(result.allowed_transitions[0] || "");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Request failed");
    } finally {
      setLoading(false);
    }
  }

  async function addEvent() {
    if (!data || !stage || !signedIn) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        API,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            action: "event", id: data.battery_id,
            event: { stage, description, location, actor }
          })
        }
      );

      if (!response.ok) {
        throw new Error(`Event rejected: ${response.status}`);
      }

      setDescription("");
      setLocation("");
      setActor("");

      await loadLifecycle();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Event failed");
    } finally {
      setLoading(false);
    }
  }

  const panel = {
    background: "#111827",
    border: "1px solid #334155",
    borderRadius: 16,
    padding: 24
  };

  const field = {
    width: "100%",
    padding: 12,
    marginTop: 8,
    background: "#020617",
    color: "#ffffff",
    border: "1px solid #475569",
    borderRadius: 8
  };

  const button = {
    background: "#0284c7",
    color: "#ffffff",
    padding: "14px 28px",
    border: 0,
    borderRadius: 8,
    fontWeight: 700,
    cursor: "pointer"
  };

  return (
    <main style={{
      minHeight: "100vh",
      background: "#020617",
      color: "#f8fafc",
      padding: 32,
      fontFamily: "Arial, sans-serif"
    }}>
      <p style={{ color: "#38bdf8" }}>
        INDUSTRIAL BATTERY INTELLIGENCE
      </p>

      <h1 style={{ fontSize: 36 }}>
        Battery Lifecycle Management
      </h1>

      <p style={{ color: "#94a3b8" }}>
        Manufacturing to Recycling | Lifecycle Traceability
      </p>

      <section style={{ ...panel, margin: "24px 0" }}>
        <h2>Secure Battery Lookup</h2>

        {checking ? <p>Loading batteries...</p> : (
          <>
            <label>
              Select Battery
              <select style={field} value={batteryId} disabled={loading}
                onChange={e => { setBatteryId(e.target.value); setData(null); }}>
                {batteries.length === 0 && <option value="">No batteries found</option>}
                {batteries.map(b => <option key={b.battery_id} value={b.battery_id}>
                  {b.serial_number || b.battery_id} — {b.manufacturer || "Unknown manufacturer"}
                </option>)}
              </select>
            </label>
            <div style={{ marginTop: 20, display: "flex", gap: 12, flexWrap: "wrap" }}>
              <button style={button} disabled={loading || !batteryId} onClick={loadLifecycle}>
                {loading ? "Loading..." : "Load Lifecycle"}
              </button>
              {signedIn ? <button style={button} disabled={loading} onClick={async () => { await signOut(); await listBatteries(); }}>Sign out</button> : <button style={button} onClick={() => setAdminOpen(!adminOpen)}>Admin sign in</button>}
            </div>
          </>
        )}
        {!signedIn && adminOpen && (
          <form onSubmit={e => { e.preventDefault(); void signIn(); }}>
            <label>
              Administrator API Key
              <input style={field} type="password" autoComplete="current-password"
                disabled={loading} value={apiKey} onChange={e => setApiKey(e.target.value)} />
            </label>
            <button style={{ ...button, marginTop: 20 }} disabled={loading || !apiKey.trim()}>
              {loading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        )}

        {error && <p style={{ color: "#f87171" }}>{error}</p>}
      </section>

      {data && (
        <>
          <section style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit,minmax(210px,1fr))",
            gap: 16,
            marginBottom: 24
          }}>
            <div style={panel}>
              <p>Current Stage</p>
              <h2 style={{ color: "#22c55e" }}>
                {data.current_stage || "NOT STARTED"}
              </h2>
            </div>

            <div style={panel}>
              <p>Recorded Events</p>
              <h2 style={{ color: "#38bdf8" }}>
                {data.event_count}
              </h2>
            </div>

            <div style={panel}>
              <p>Data Storage</p>
              <h2 style={{ color: "#a78bfa" }}>
                PostgreSQL
              </h2>
            </div>
          </section>

          <section style={panel}>
            <h2>Lifecycle Stages</h2>

            <div style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12
            }}>
              {STAGES.map(s => (
                <div key={s} style={{
                  padding: 16,
                  borderRadius: 10,
                  background: s === data.current_stage
                    ? "#14532d" : "#1e293b",
                  border: s === data.current_stage
                    ? "1px solid #22c55e"
                    : "1px solid #475569"
                }}>
                  {s.replace(/_/g, " ")}
                </div>
              ))}
            </div>
          </section>

          <section style={{ ...panel, marginTop: 24 }}>
            <h2>Lifecycle Event History</h2>

            {data.events.length === 0 && (
              <p style={{ color: "#94a3b8" }}>
                No lifecycle events recorded.
              </p>
            )}

            {data.events.map(event => (
              <div key={event.id} style={{
                borderLeft: "3px solid #38bdf8",
                margin: "20px 0",
                padding: "8px 20px",
                background: "#0f172a"
              }}>
                <h3 style={{ color: "#38bdf8" }}>
                  {event.stage.replace(/_/g, " ")}
                </h3>
                <p>{event.description}</p>
                <p>Location: {event.location || "-"}</p>
                <p>Actor: {event.actor || "-"}</p>
                <p>{new Date(event.created_at).toLocaleString()}</p>
                <p>Blockchain reference: {event.transaction_hash || "Not recorded"}</p>
              </div>
            ))}
          </section>

          {signedIn && data.allowed_transitions.length > 0 && (
            <section style={{ ...panel, marginTop: 24 }}>
              <h2>Register Lifecycle Event</h2>

              <label>
                Next Stage
                <select style={field}
                  value={stage}
                  disabled={loading}
                  onChange={e => setStage(e.target.value)}>
                  {data.allowed_transitions.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>

              <label>
                Description
                <input style={field} value={description}
                  disabled={loading}
                  onChange={e => setDescription(e.target.value)} />
              </label>

              <label>
                Location
                <input style={field} value={location}
                  disabled={loading}
                  onChange={e => setLocation(e.target.value)} />
              </label>

              <label>
                Responsible Actor
                <input style={field} value={actor}
                  disabled={loading}
                  onChange={e => setActor(e.target.value)} />
              </label>

              <div style={{ marginTop: 20 }}>
                <button style={button}
                  disabled={loading}
                  onClick={() => {
                    if (window.confirm("Save this lifecycle event permanently?")) {
                      void addEvent();
                    }
                  }}>
                  Register Event
                </button>
              </div>
            </section>
          )}
        </>
      )}

      <p style={{ color: "#94a3b8", marginTop: 24 }}>
        Database-backed lifecycle history.
        Blockchain event verification is not implemented yet.
      </p>

      <a href="/" style={{ color: "#38bdf8" }}>
        Back to Main Dashboard
      </a>
    </main>
  );
}
