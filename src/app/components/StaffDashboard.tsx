"use client";
import React, { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";

const DEPARTMENTS = ["Housekeeping", "Room Service", "Maintenance", "Concierge"];

export default function StaffDashboard({ rooms, requests, reviews = [], onUpdateStatus, onUpdateRoom, onAddRoom }: any) {
  const [hostUrl, setHostUrl] = useState("https://railway.app");
  const [newNum, setNewNum] = useState("");
  const [newType, setNewType] = useState("Deluxe King");
  const [now, setNow] = useState(0);
  const [simulateDelay, setSimulateDelay] = useState(false);

  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getMins = (createdAt: string, endAt?: string | null) => {
    if (!createdAt) return 0;
    const end = endAt ? new Date(endAt).getTime() : now;
    if (!end) return 0;
    const base = Math.max(0, Math.floor((end - new Date(createdAt).getTime()) / 60000));
    return !endAt && simulateDelay ? base + 11 : base;
  };

  const overdue = requests.filter((r: any) => r.status !== "Completed" && getMins(r.createdAt) >= 10);

  const exportCSV = () => {
    const rows = ["ID,Room,Department,Service,Status,Mins"].concat(
      requests.map((r: any) => `${r.id},${r.room},${r.category},"${r.details}",${r.status},${getMins(r.createdAt, r.completedAt)}`)
    );
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.join("\n")], { type: "text/csv" }));
    a.download = `TAMNOVA-Report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
  };

  return (
    <section className="space-y-8">
      {overdue.length > 0 && (
        <div className="bg-rose-500 text-white p-5 rounded-3xl shadow-md flex items-center justify-between animate-pulse">
          <div>
            <h3 className="font-extrabold text-sm">🚨 MANAGER ALERT: {overdue.length} Overdue Request(s) (+10 Mins)</h3>
            <p className="text-xs text-rose-100 mt-0.5">
              Action required: {overdue.map((r: any) => `Room ${r.room} (${r.category})`).join(" • ")}
            </p>
          </div>
          <span className="bg-white text-rose-600 text-xs font-black px-3.5 py-1.5 rounded-full">SLA ALERT</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {DEPARTMENTS.map((dept) => {
          const list = requests.filter((r: any) => r.category === dept);
          const closed = list.filter((r: any) => r.status === "Completed" && r.completedAt);
          const avg = closed.length ? Math.round(closed.reduce((s: number, r: any) => s + getMins(r.createdAt, r.completedAt), 0) / closed.length) : null;
          return (
            <div key={dept} className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-xs">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-extrabold text-stone-800 text-sm">{dept}</h3>
                <span className="bg-orange-100 text-orange-700 text-xs font-extrabold px-3 py-1 rounded-full">{list.length}</span>
              </div>
              <div className="flex justify-between text-xs text-stone-500 pt-2 border-t border-stone-100">
                <span>Active: <strong className="text-orange-600">{list.filter((r: any) => r.status !== "Completed").length}</strong></span>
                <span>Avg Close: <strong className="text-emerald-600">{avg !== null ? `${avg}m` : "—"}</strong></span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-xs flex flex-wrap justify-between items-center gap-3">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!newNum.trim()) return;
            onAddRoom(newNum.trim(), newType);
            setNewNum("");
          }}
          className="flex flex-wrap gap-2 items-center"
        >
          <input
            type="text"
            value={newNum}
            onChange={(e) => setNewNum(e.target.value)}
            placeholder="New room #..."
            className="bg-[#FAF8F5] border border-stone-200 px-4 py-2 rounded-full text-xs font-bold focus:outline-none"
          />
          <select value={newType} onChange={(e) => setNewType(e.target.value)} className="bg-[#FAF8F5] border border-stone-200 px-3 py-2 rounded-full text-xs font-bold">
            <option value="Deluxe King">Deluxe King</option>
            <option value="Twin Standard">Twin Standard</option>
            <option value="Executive Suite">Executive Suite</option>
          </select>
          <button type="submit" className="bg-stone-900 text-white px-4 py-2 rounded-full text-xs font-bold hover:bg-stone-700">
            + Add Room
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSimulateDelay(!simulateDelay)}
            className={`text-xs font-bold px-4 py-2 rounded-full transition ${
              simulateDelay ? "bg-rose-500 text-white" : "bg-amber-100 text-amber-800"
            }`}
          >
            {simulateDelay ? "Stop Test" : "🧪 Test 10m Alert"}
          </button>
          <button type="button" onClick={exportCSV} className="bg-emerald-600 text-white text-xs font-bold px-4 py-2 rounded-full hover:bg-emerald-700">
            ⬇ Export Excel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {rooms.map((room: any) => (
          <div key={room.number} className="bg-white p-5 rounded-3xl border border-stone-200/80 shadow-xs flex flex-col items-center text-center">
            <span className="bg-stone-100 text-stone-600 text-[11px] font-bold px-3 py-1 rounded-full mb-2">{room.type}</span>
            <h3 className="text-2xl font-black text-stone-900">Room {room.number}</h3>
            <p className="text-xs text-stone-400 font-medium mb-3">{room.guestName || "Vacant"}</p>
            <div className="p-2.5 bg-[#FAF8F5] rounded-2xl mb-3">
              <QRCodeSVG value={`${hostUrl}/?room=${room.number}`} size={84} />
            </div>
            <select
              value={room.status}
              onChange={(e) => {
                const st = e.target.value;
                const name = st === "Occupied" ? prompt("Guest Full Name:") || "Guest" : null;
                onUpdateRoom(room.number, st, name);
              }}
              className="w-full text-xs font-bold p-2.5 rounded-full bg-[#FAF8F5] border border-stone-200 text-center mb-2"
            >
              <option value="Available">🟢 Available</option>
              <option value="Occupied">🔵 Occupied</option>
              <option value="Dirty">🟡 Dirty</option>
              <option value="Maintenance">🔴 Maintenance</option>
            </select>
            <a href={`/?room=${room.number}`} target="_blank" className="text-xs text-orange-600 font-bold hover:underline">
              Preview Guest View ↗
            </a>
          </div>
        ))}
      </div>
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-stone-100 flex justify-between items-center">
          <h2 className="font-extrabold text-stone-800 text-sm">Live Guest Requests & Closure Time</h2>
          <input
            type="text"
            value={hostUrl}
            onChange={(e) => setHostUrl(e.target.value)}
            className="bg-[#FAF8F5] border border-stone-200 px-3 py-1 rounded-full text-[11px] w-48 font-mono text-stone-500"
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F5] text-[11px] uppercase text-stone-400">
              <tr>
                <th className="p-4">Room</th>
                <th className="p-4">Department</th>
                <th className="p-4">Service</th>
                <th className="p-4">Duration</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {requests.map((req: any) => {
                const mins = getMins(req.createdAt, req.completedAt);
                const late = req.status !== "Completed" && mins >= 10;
                return (
                  <tr key={req.id} className={late ? "bg-rose-50/70" : "hover:bg-[#FAF8F5]"}>
                    <td className="p-4 font-black text-stone-900">Room {req.room}</td>
                    <td className="p-4 text-xs font-bold text-stone-600">{req.category}</td>
                    <td className="p-4 font-bold text-stone-800">{req.details}</td>
                    <td className="p-4">
                      {req.status === "Completed" ? (
                        <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">✓ {mins} min</span>
                      ) : late ? (
                        <span className="bg-rose-500 text-white text-xs font-bold px-3 py-1 rounded-full">⚠️ {mins}m Late</span>
                      ) : (
                        <span className="text-xs text-stone-500 font-bold">{mins} min</span>
                      )}
                    </td>
                    <td className="p-4">
                      <select
                        value={req.status}
                        onChange={(e) => onUpdateStatus(req.id, e.target.value)}
                        className="text-xs font-bold px-3 py-1.5 rounded-full border border-stone-200 bg-white"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Guest Reviews Summary */}
      <div className="bg-white p-6 rounded-3xl border border-stone-200/80 shadow-xs space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="font-extrabold text-stone-800 text-sm">Guest Reviews & Satisfaction ⭐</h2>
            <p className="text-xs text-stone-400">Live feedback from guest rooms</p>
          </div>
          <div className="bg-amber-100 text-amber-800 px-4 py-1.5 rounded-full text-xs font-black">
            Avg:{" "}
            {reviews.length > 0
              ? (reviews.reduce((s: number, r: any) => s + r.rating, 0) / reviews.length).toFixed(1)
              : "5.0"}{" "}
            / 5 ({reviews.length})
          </div>
        </div>

        {reviews.length === 0 ? (
          <p className="text-xs text-stone-400 text-center py-4">No guest reviews submitted yet.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {reviews.map((rev: any) => (
              <div key={rev.id} className="bg-[#FAF8F5] p-4 rounded-2xl border border-stone-200/60">
                <div className="flex justify-between items-center mb-1">
                  <span className="font-extrabold text-xs text-stone-900">Room {rev.room}</span>
                  <span className="text-xs">{"⭐".repeat(rev.rating)}</span>
                </div>
                <p className="text-xs text-stone-600">{rev.comment || "Rated stay without comment."}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
