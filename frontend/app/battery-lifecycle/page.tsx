"use client";

import { useState } from "react";

const API = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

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
  const [apiKey, setApiKey] = useState("");
  const [data, setData] = useState<Lifecycle | null>(null);
  const [stage, setStage] = useState("");
  const [description, setDescription] = useState("");
  const [location, setLocation] = useState("");
  const [actor, setActor] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function loadLifecycle() {
    setLoading(true);
    setError("");
    setData(null);

    try {
      if (!batteryId.trim() || !apiKey.trim()) {
        throw new Error("Battery ID and API key required");
      }

      const response = await fetch(
        `${API}/battery-lifecycle/${encodeURIComponent(batteryId.trim())}`,
        {
          headers: { "X-API-Key": apiKey },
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
    if (!data || !stage || !apiKey.trim()) return;

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API}/battery-lifecycle/${encodeURIComponent(data.battery_id)}/events`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-API-Key": apiKey
          },
          body: JSON.stringify({
            stage,
            description,
            location,
            actor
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

        <label>
          Battery ID
          <input style={field}
            value={batteryId}
            disabled={loading}
            onChange={e => {
              setBatteryId(e.target.value);
              setData(null);
            }}
            placeholder="0x..."
          />
        </label>

        <label>
          API Key
          <input style={field}
            type="password"
            autoComplete="off"
            disabled={loading}
            value={apiKey}
            onChange={e => {
              setApiKey(e.target.value);
              setData(null);
            }}
          />
        </label>

        <div style={{ marginTop: 20 }}>
          <button style={button}
            disabled={loading}
            onClick={loadLifecycle}>
            {loading ? "Loading..." : "Load Lifecycle"}
          </button>
        </div>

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

          {data.allowed_transitions.length > 0 && (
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
