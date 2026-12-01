"use client";
import React, { useState, useEffect } from "react";

const DEPARTMENTS = ["Housekeeping", "Room Service", "Maintenance", "Concierge"];

export default function ManagerDashboard({ requests, reviews = [], onSendReport }: any) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [now, setNow] = useState(0);
  const [reportEmail, setReportEmail] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getMins = (createdAt: string, endAt?: string | null) => {
    if (!createdAt) return 0;
    const end = endAt ? new Date(endAt).getTime() : now;
    if (!end) return 0;
    return Math.max(0, Math.floor((end - new Date(createdAt).getTime()) / 60000));
  };

  if (!unlocked) {
    return (
      <div className="max-w-sm mx-auto bg-white p-8 rounded-3xl border border-stone-200 shadow-sm text-center space-y-5 mt-10">
        <div className="w-14 h-14 bg-rose-100 text-rose-700 rounded-full flex items-center justify-center text-2xl mx-auto">
          👔
        </div>
        <div>
          <h2 className="text-xl font-black text-stone-900">Managers Portal</h2>
          <p className="text-xs text-stone-500 mt-1">Enter Manager PIN to view SLA Delays, Ratings & Reports</p>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (pin === "9999") {
              setUnlocked(true);
              setPin("");
            } else {
              alert("Invalid Manager PIN");
            }
          }}
          className="space-y-3"
        >
          <input
            type="password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Enter PIN (9999)..."
            className="w-full text-center tracking-widest bg-[#FAF8F5] border border-stone-200 px-4 py-3 rounded-2xl text-sm font-black focus:outline-none focus:border-rose-600"
          />
          <button type="submit" className="w-full bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs py-3.5 rounded-full transition">
            Unlock Manager Dashboard
          </button>
        </form>
      </div>
    );
  }

  const overdue = requests.filter((r: any) => r.status !== "Completed" && getMins(r.createdAt) >= 10);
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "5.0";

  const exportCSV = () => {
    const rows = ["ID,Room,Department,Service,Status,Mins"].concat(
      requests.map((r: any) => `${r.id},${r.room},${r.category},"${r.details}",${r.status},${getMins(r.createdAt, r.completedAt)}`)
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
    a.download = `TAMNOVA-Manager-Report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <section className="space-y-8">
      {/* Top Bar */}
      <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs flex flex-wrap justify-between items-center gap-3">
        <div>
          <h2 className="font-black text-stone-900 text-base">👔 Executive Manager Dashboard</h2>
          <p className="text-xs text-stone-400">Confidential Delays, Service Ratings & Daily Reports</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={exportCSV} className="bg-emerald-600 text-white text-xs font-bold px-4 py-2 rounded-full hover:bg-emerald-700">
            ⬇ Export Excel Report
          </button>
          <button type="button" onClick={() => setUnlocked(false)} className="bg-stone-200 text-stone-700 text-xs font-bold px-4 py-2 rounded-full">
            Lock 🔒
          </button>
        </div>
      </div>

      {/* SLA Delays Alert (+10 mins) */}
      <div className="bg-white p-6 rounded-3xl border border-rose-200 shadow-xs space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="font-extrabold text-rose-700 text-sm">🚨 Delayed Requests (+10 Mins SLA)</h3>
          <span className="bg-rose-100 text-rose-700 text-xs font-black px-3 py-1 rounded-full">{overdue.length} Delayed</span>
        </div>
        {overdue.length === 0 ? (
          <p className="text-xs text-emerald-600 font-bold">✅ All active requests are within the 10-minute target!</p>
        ) : (
          <div className="divide-y divide-rose-100">
            {overdue.map((r: any) => (
              <div key={r.id} className="py-2.5 flex justify-between items-center text-xs">
                <span>
                  <strong className="text-stone-900">Room {r.room}</strong> • {r.category} ({r.details})
                </span>
                <span className="bg-rose-600 text-white font-bold px-3 py-1 rounded-full">⚠️ {getMins(r.createdAt)} mins</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Department Performance */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {DEPARTMENTS.map((dept) => {
          const list = requests.filter((r: any) => r.category === dept);
          const closed = list.filter((r: any) => r.status === "Completed" && r.completedAt);
          const avg = closed.length ? Math.round(closed.reduce((s: number, r: any) => s + getMins(r.createdAt, r.completedAt), 0) / closed.length) : null;
          return (
            <div key={dept} className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs">
              <div className="flex justify-between items-center mb-2">
                <h3 className="font-extrabold text-stone-800 text-sm">{dept}</h3>
                <span className="bg-stone-100 text-stone-700 text-xs font-extrabold px-3 py-1 rounded-full">{list.length}</span>
              </div>
              <div className="flex justify-between text-xs text-stone-500 pt-2 border-t border-stone-100">
                <span>Closed: <strong className="text-stone-800">{closed.length}</strong></span>
                <span>Avg Time: <strong className="text-emerald-600">{avg !== null ? `${avg}m` : "—"}</strong></span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Confidential Service Ratings */}
      <div className="bg-white p-6 rounded-3xl border border-amber-200 shadow-xs space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-extrabold text-stone-900 text-sm">⭐ Guest Service Ratings</h3>
            <p className="text-xs text-stone-400">Private service-level feedback</p>
          </div>
          <span className="bg-amber-100 text-amber-800 px-4 py-1.5 rounded-full text-xs font-black">
            Avg: {avgRating} / 5 ({reviews.length})
          </span>
        </div>

        {reviews.length === 0 ? (
          <p className="text-xs text-stone-400 text-center py-4">No service ratings submitted yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {reviews.map((rev: any) => (
              <div key={rev.id} className="bg-[#FAF8F5] p-4 rounded-2xl border border-amber-200/70">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-extrabold text-xs text-stone-900">Room {rev.room}</span>
                  <span className="text-xs">{"⭐".repeat(rev.rating)}</span>
                </div>
                <p className="text-[11px] font-bold text-amber-700 mb-1">{rev.service}</p>
                <p className="text-xs text-stone-600">{rev.comment || "Rated without comment."}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Send Instant Email Report */}
      <div className="bg-white p-6 rounded-3xl border border-stone-200 shadow-xs flex flex-wrap justify-between items-center gap-3">
        <div>
          <h3 className="font-extrabold text-stone-800 text-sm">📧 Instant Email Report</h3>
          <p className="text-xs text-stone-400">Auto-sends daily at 23:59, or send right now</p>
        </div>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            setSending(true);
            try {
              await onSendReport(reportEmail || undefined);
              alert("✅ Manager Report Sent via Email!");
            } catch {
              alert("Failed to send email. Check .env credentials.");
            } finally {
              setSending(false);
            }
          }}
          className="flex flex-wrap gap-2"
        >
          <input
            type="email"
            value={reportEmail}
            onChange={(e) => setReportEmail(e.target.value)}
            placeholder="Manager email (optional)..."
            className="bg-[#FAF8F5] border border-stone-200 px-4 py-2 rounded-full text-xs font-bold focus:outline-none"
          />
          <button type="submit" disabled={sending} className="bg-stone-900 text-white px-4 py-2 rounded-full text-xs font-bold hover:bg-stone-700">
            {sending ? "Sending..." : "Send Report Now"}
          </button>
        </form>
      </div>
    </section>
  );
}
