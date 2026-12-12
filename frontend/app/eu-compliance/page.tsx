"use client";

import { useEffect, useState } from "react";

const API = (
  process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");

type Assessment = {
  engine: string;
  version: string;
  regulation: string;
  article: number;
  battery_category: string;
  capacity_kwh: number;
  in_scope: boolean;
  application_date: string;
  status: string;
  certified: boolean;
};

export default function EUCompliancePage() {
  const [engine, setEngine] = useState("Connecting");
  const [category, setCategory] = useState("EV");
  const [capacity, setCapacity] = useState("75000");
  const [marketDate, setMarketDate] = useState("2027-02-18");
  const [result, setResult] = useState<Assessment | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${API}/eu-compliance/status`)
      .then((r) => {
        if (!r.ok) throw new Error("API unavailable");
        return r.json();
      })
      .then((data) => setEngine(data.status))
      .catch(() => setEngine("Offline"));
  }, []);

  async function assess() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const wh = Number(capacity);

      if (!Number.isInteger(wh) || wh <= 0) {
        throw new Error("Enter a positive integer capacity.");
      }

      const response = await fetch(
        `${API}/eu-compliance/assess`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            category,
            capacity_wh: wh,
            market_date: marketDate || null,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      setResult(await response.json());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Assessment failed");
    } finally {
      setLoading(false);
    }
  }

  const panel = {
    background: "#111827",
    border: "1px solid #334155",
    borderRadius: 16,
    padding: 24,
  };

  const field = {
    background: "#0f172a",
    color: "#ffffff",
    border: "1px solid #475569",
    borderRadius: 8,
    padding: 12,
    width: "100%",
    marginTop: 8,
  };

  return (
    <main style={{
      minHeight: "100vh",
      background: "#020617",
      color: "#f8fafc",
      padding: 32,
      fontFamily: "Arial, sans-serif",
    }}>
      <p style={{ color: "#38bdf8" }}>
        INDUSTRIAL BATTERY INTELLIGENCE
      </p>

      <h1 style={{ fontSize: 36 }}>
        EU Battery Compliance Dashboard
      </h1>

      <p style={{ color: "#94a3b8" }}>
        Regulation (EU) 2023/1542 | Article 77
      </p>

      <section style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
        gap: 16,
        margin: "24px 0",
      }}>
        <div style={panel}>
          <p>Compliance Engine</p>
          <h2 style={{
            color: engine === "online" ? "#22c55e" : "#f59e0b"
          }}>
            {engine.toUpperCase()}
          </h2>
        </div>

        <div style={panel}>
          <p>Passport Application Date</p>
          <h2 style={{ color: "#38bdf8" }}>18 FEB 2027</h2>
        </div>

        <div style={panel}>
          <p>Assessment Mode</p>
          <h2 style={{ color: "#a78bfa" }}>RULE-BASED</h2>
        </div>
      </section>

      <section style={panel}>
        <h2>Battery Regulatory Assessment</h2>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: 20,
          margin: "24px 0",
        }}>
          <label>
            Battery Category
            <select style={field} value={category}
              onChange={(e) => setCategory(e.target.value)}>
              <option value="EV">Electric Vehicle</option>
              <option value="industrial">Industrial</option>
              <option value="LMT">Light Means of Transport</option>
              <option value="portable">Portable</option>
              <option value="SLI">SLI</option>
            </select>
          </label>

          <label>
            Capacity (Wh)
            <input style={field} type="number" min="1"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)} />
          </label>

          <label>
            Market Date
            <input style={field} type="date"
              value={marketDate}
              onChange={(e) => setMarketDate(e.target.value)} />
          </label>
        </div>

        <button onClick={assess} disabled={loading}
          style={{
            background: "#0284c7",
            color: "white",
            padding: "14px 28px",
            border: 0,
            borderRadius: 8,
            cursor: loading ? "wait" : "pointer",
            fontWeight: 700,
          }}>
          {loading ? "Analyzing..." : "Run Compliance Assessment"}
        </button>

        {error && <p style={{ color: "#f87171" }}>{error}</p>}
      </section>

      {result && (
        <section style={{ ...panel, marginTop: 24 }}>
          <h2>Regulatory Assessment Result</h2>

          <h2 style={{
            color: result.status === "PASSPORT_REQUIRED"
              ? "#f59e0b" : "#38bdf8"
          }}>
            {result.status.replace(/_/g, " ")}
          </h2>

          <p>Category: {result.battery_category}</p>
          <p>Capacity: {result.capacity_kwh} kWh</p>
          <p>In scope: {result.in_scope ? "YES" : "NO"}</p>
          <p>Application date: {result.application_date}</p>
          <p>Regulation: {result.regulation}</p>
          <p>Article: {result.article}</p>
          <p>Engine version: {result.version}</p>
          <p>Certified: {result.certified ? "YES" : "NO"}</p>
        </section>
      )}

      <p style={{ color: "#94a3b8", marginTop: 24 }}>
        Rule-based regulatory screening. Not an official
        certification or legal compliance determination.
      </p>

      <a href="/" style={{ color: "#38bdf8" }}>
        Back to Main Dashboard
      </a>
    </main>
  );
}
