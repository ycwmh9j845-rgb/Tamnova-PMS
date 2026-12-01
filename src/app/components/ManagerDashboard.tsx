"use client";
import React, { useState, useEffect } from "react";

const DEPARTMENTS = ["Housekeeping", "Room Service", "Maintenance", "Concierge"];

export default function ManagerDashboard({ requests, reviews = [], complaints = [], onSendReport }: any) {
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
    const end = endAt ? new Date(endAt).getTime() : now || Date.now();
    return Math.max(0, Math.floor((end - new Date(createdAt).getTime()) / 60000));
  };

  const formatDuration = (createdAt: string, completedAt?: string | null) => {
    if (!createdAt) return "0m 0s";
    const end = completedAt ? new Date(completedAt).getTime() : now || Date.now();
    const diffSec = Math.max(0, Math.floor((end - new Date(createdAt).getTime()) / 1000));
    return `${Math.floor(diffSec / 60)}m ${diffSec % 60}s`;
  };

  const formatTime = (iso?: string | null) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };

  if (!unlocked) {
    return (
      <div className="max-w-sm mx-auto bg-white p-8 rounded-3xl border border-stone-200 shadow-sm text-center space-y-5 mt-10">
        <div className="w-14 h-14 bg-rose-100 text-rose-700 rounded-full flex items-center justify-center text-2xl mx-auto">👔</div>
        <div>
          <h2 className="text-xl font-black text-stone-900">Managers Portal</h2>
          <p className="text-xs text-stone-500 mt-1">Enter Manager PIN to view Complaints, Delays, Ratings & Reports</p>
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
  const openComplaints = complaints.filter((c: any) => c.status !== "Closed");
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "5.0";

  const exportFullCSV = () => {
    const reqRows = ["=== SERVICE REQUESTS ===", "ID,Room,Department,Service,Start,End,Duration,Status"].concat(
      requests.map(
        (r: any) =>
          `${r.id},${r.room},${r.category},"${r.details}",${formatTime(r.createdAt)},${formatTime(r.completedAt)},${formatDuration(r.createdAt, r.completedAt)},${r.status}`
      )
    );
    const compRows = ["", "=== GUEST COMPLAINTS ===", "ID,Room,Department,Priority,Title,Details,StaffUpdates,Status,Resolution,Duration"].concat(
      complaints.map(
        (c: any) =>
          `${c.id},${c.room},${c.department},${c.severity},"${c.title}","${c.details}","${(c.updates || "").replace(/\n/g, " | ")}",${c.status},"${c.resolution || ""}",${formatDuration(c.createdAt, c.resolvedAt)}`
      )
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([reqRows.concat(compRows).join("\n")], { type: "text/csv" }));
    a.download = `TAMNOVA-Executive-Report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };
  return (
    <section className="space-y-8">
      <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-xs flex flex-wrap justify-between items-center gap-3">
        <div>
          <h2 className="font-black text-stone-900 text-base">👔 Executive Manager Dashboard</h2>
          <p className="text-xs text-stone-400">Complete Complaint Lifecycle, SLA Delays, Service Ratings & Reports</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={exportFullCSV} className="bg-emerald-600 text-white text-xs font-bold px-4 py-2 rounded-full hover:bg-emerald-700">
            ⬇ Export Full Excel Report
          </button>
          <button type="button" onClick={() => setUnlocked(false)} className="bg-stone-200 text-stone-700 text-xs font-bold px-4 py-2 rounded-full">
            Lock 🔒
          </button>
        </div>
      </div>

      {/* Detailed Guest Complaints Report */}
      <div className="bg-white rounded-3xl border border-rose-300 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-rose-100 bg-rose-50/50 flex flex-wrap justify-between items-center gap-2">
          <div>
            <h3 className="font-black text-rose-800 text-sm">⚠️ Detailed Guest Complaints & Staff Resolution Report</h3>
            <p className="text-xs text-rose-600/80">Full timeline from staff escalation to updates and final closure</p>
          </div>
          <span className="bg-rose-600 text-white text-xs font-black px-3.5 py-1 rounded-full">
            {openComplaints.length} Open / {complaints.length} Total
          </span>
        </div>

        {complaints.length === 0 ? (
          <p className="text-xs text-stone-400 text-center py-6">No guest complaints recorded.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#FAF8F5] text-[11px] uppercase text-stone-400">
                <tr>
                  <th className="p-4">Room / Dept</th>
                  <th className="p-4">Complaint & Details</th>
                  <th className="p-4">Staff Updates & Action Log</th>
                  <th className="p-4">Duration</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {complaints.map((c: any) => (
                  <tr key={c.id} className={c.status !== "Closed" ? "bg-rose-50/40" : "bg-emerald-50/20"}>
                    <td className="p-4">
                      <div className="font-black text-stone-900">Room {c.room}</div>
                      <div className="text-[11px] font-bold text-stone-500">{c.department}</div>
                      <span
                        className={`inline-block mt-1 px-2 py-0.5 rounded-full font-bold text-[10px] ${
                          c.severity === "High"
                            ? "bg-rose-600 text-white"
                            : c.severity === "Medium"
                            ? "bg-amber-100 text-amber-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {c.severity}
                      </span>
                    </td>
                    <td className="p-4 max-w-xs">
                      <div className="font-extrabold text-stone-900">{c.title}</div>
                      <div className="text-stone-600 mt-0.5">{c.details}</div>
                      <div className="text-[10px] text-stone-400 mt-1">Logged by {c.reportedBy} at {formatTime(c.createdAt)}</div>
                    </td>
                    <td className="p-4 max-w-sm">
                      <pre className="text-[11px] bg-[#FAF8F5] p-2.5 rounded-xl border border-stone-200/80 text-stone-700 whitespace-pre-wrap font-sans">
                        {c.updates || "Waiting for staff update..."}
                      </pre>
                      {c.resolution && (
                        <div className="mt-1.5 text-[11px] bg-emerald-100 text-emerald-900 px-2.5 py-1 rounded-lg font-bold">
                          ✓ Final Closure: {c.resolution}
                        </div>
                      )}
                    </td>
                    <td className="p-4 font-mono font-bold text-stone-700">
                      {formatDuration(c.createdAt, c.resolvedAt)}
                    </td>
                    <td className="p-4">
                      {c.status === "Closed" ? (
                        <span className="bg-emerald-600 text-white font-bold px-3 py-1 rounded-full text-[11px]">
                          ✓ Closed
                        </span>
                      ) : (
                        <span className="bg-amber-500 text-white font-bold px-3 py-1 rounded-full text-[11px]">
                          {c.status}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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
                <span className="bg-rose-600 text-white font-mono font-bold px-3 py-1 rounded-full">⚠️ {formatDuration(r.createdAt)}</span>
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

      {/* Full Operations Time Log */}
      <div className="bg-white rounded-3xl border border-stone-200 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-stone-100 flex justify-between items-center">
          <h3 className="font-extrabold text-stone-900 text-sm">⏱️ Operations Time Audit Log</h3>
          <span className="text-xs font-mono text-stone-400">{now ? new Date(now).toLocaleTimeString() : ""}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAF8F5] text-[11px] uppercase text-stone-400">
              <tr>
                <th className="p-4">Room</th>
                <th className="p-4">Department</th>
                <th className="p-4">Service</th>
                <th className="p-4">Start Time</th>
                <th className="p-4">End Time</th>
                <th className="p-4">Duration</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {requests.map((r: any) => {
                const late = r.status !== "Completed" && getMins(r.createdAt) >= 10;
                return (
                  <tr key={r.id} className={late ? "bg-rose-50/70" : "hover:bg-[#FAF8F5]"}>
                    <td className="p-4 font-black text-stone-900">Room {r.room}</td>
                    <td className="p-4 font-bold text-stone-600">{r.category}</td>
                    <td className="p-4 font-bold text-stone-800">{r.details}</td>
                    <td className="p-4 font-mono text-stone-500">{formatTime(r.createdAt)}</td>
                    <td className="p-4 font-mono text-stone-500">{formatTime(r.completedAt)}</td>
                    <td className="p-4 font-mono font-bold">
                      {r.status === "Completed" ? (
                        <span className="text-emerald-700">{formatDuration(r.createdAt, r.completedAt)}</span>
                      ) : late ? (
                        <span className="text-rose-600">⚠️ {formatDuration(r.createdAt)}</span>
                      ) : (
                        <span className="text-amber-700">{formatDuration(r.createdAt)}</span>
                      )}
                    </td>
                    <td className="p-4 font-bold">{r.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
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
