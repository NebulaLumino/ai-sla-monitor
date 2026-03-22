"use client";
import { useState } from "react";

const SLA_TYPES = ["Uptime / Availability", "Response Time", "Resolution Time", "Support Ticket SLA", "Delivery SLA", "Data Freshness / Latency"];
const PERIODS = ["Last 7 days", "Last 30 days", "Last quarter", "Last 6 months", "Last 12 months", "Year to date"];

function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const trimmed = line.trim();
    if (trimmed.startsWith("### ")) return <h3 key={i} className="text-lg font-bold text-white mt-6 mb-2">{trimmed.replace("### ","")}</h3>;
    if (trimmed.startsWith("## ")) return <h2 key={i} className="text-xl font-bold text-amber-300 mt-7 mb-3">{trimmed.replace("## ","")}</h2>;
    if (trimmed.startsWith("🟢") || trimmed.startsWith("🟡") || trimmed.startsWith("🔴")) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1 list-disc">{trimmed}</li>;
    if (/^\|.+\|$/.test(trimmed)) return <div key={i} className="text-slate-300 text-xs font-mono overflow-x-auto my-0.5">{trimmed}</div>;
    if (trimmed === "") return <div key={i} className="h-2" />;
    return <p key={i} className="text-slate-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
  });
}

export default function Home() {
  const [slaType, setSlaType] = useState(SLA_TYPES[0]);
  const [period, setPeriod] = useState(PERIODS[1]);
  const [targetSla, setTargetSla] = useState("");
  const [actualMetrics, setActualMetrics] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const generate = async () => {
    setLoading(true); setError(""); setResult(""); setDone(false);
    try {
      const res = await fetch("/api/generate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slaType, period, targetSla, actualMetrics }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Generation failed."); return; }
      setResult(data.result); setDone(true);
    } catch { setError("Failed to connect."); }
    finally { setLoading(false); }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-cyan-950">
      <header className="border-b border-white/10 sticky top-0 z-10 bg-slate-950/80 backdrop-blur">
        <div className="max-w-4xl mx-auto px-6 py-5 flex items-center gap-3">
          <span className="text-3xl">📊</span>
          <div>
            <h1 className="text-xl font-bold text-white">AI SLA Monitor Report</h1>
            <p className="text-xs text-slate-400">Traffic light dashboard · Breach analysis · DeepSeek</p>
          </div>
        </div>
      </header>
      <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">SLA Metrics</h2>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-xs text-slate-400 mb-1">SLA Type</label>
              <select value={slaType} onChange={e => setSlaType(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500">
                {SLA_TYPES.map(s => <option key={s}>{s}</option>)}</select></div>
            <div><label className="block text-xs text-slate-400 mb-1">Reporting Period</label>
              <select value={period} onChange={e => setPeriod(e.target.value)}
                className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500">
                {PERIODS.map(p => <option key={p}>{p}</option>)}</select></div>
          </div>
          <div><label className="block text-xs text-slate-400 mb-1">Target SLA Threshold <span className="text-slate-500">(optional)</span></label>
            <input value={targetSla} onChange={e => setTargetSla(e.target.value)} placeholder="e.g., 99.9% uptime, 4 hour response time"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 placeholder-slate-500" /></div>
          <div><label className="block text-xs text-slate-400 mb-1">Actual Metrics <span className="text-slate-500">(optional — or we'll estimate)</span></label>
            <textarea value={actualMetrics} onChange={e => setActualMetrics(e.target.value)} rows={3}
              placeholder="e.g., uptime 99.7% (2.6 hours downtime), avg response 6.2 hours, 3 tickets breached"
              className="w-full bg-slate-800 border border-white/10 text-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cyan-500 placeholder-slate-500 resize-none" /></div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button onClick={generate} disabled={loading}
            className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-cyan-800 text-white font-semibold py-3 rounded-xl transition-colors text-sm">
            {loading ? "⚙️ Generating Report..." : "📊 Generate SLA Report"}</button>
        </div>
        {done && (
          <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">SLA Report</h2>
              <button onClick={() => navigator.clipboard.writeText(result)}
                className="text-xs text-cyan-400 hover:text-cyan-300 border border-cyan-500/30 px-3 py-1 rounded-lg">📋 Copy</button>
            </div>
            <div className="space-y-1">{renderMarkdown(result)}</div>
          </div>)}
      </div>
    </main>
  );
}
