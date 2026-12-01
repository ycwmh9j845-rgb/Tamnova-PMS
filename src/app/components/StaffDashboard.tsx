"use client";
import React, { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";

export default function StaffDashboard({
  rooms,
  requests,
  complaints = [],
  onUpdateStatus,
  onUpdateRoom,
  onAddRoom,
  onLogComplaint,
  onUpdateComplaint,
}: any) {
  const [hostUrl, setHostUrl] = useState("https://railway.app");
  const [newNum, setNewNum] = useState("");
  const [newType, setNewType] = useState("Deluxe King");
  const [now, setNow] = useState<number>(0);

  const [compRoom, setCompRoom] = useState("101");
  const [compDept, setCompDept] = useState("Housekeeping");
  const [compSeverity, setCompSeverity] = useState("High");
  const [compTitle, setCompTitle] = useState("");
  const [compDetails, setCompDetails] = useState("");
  const [staffName, setStaffName] = useState("");
  const [actionNotes, setActionNotes] = useState<Record<number, string>>({});

  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (iso?: string | null) => {
    if (!iso) return "—";
    return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  };

  const formatDuration = (createdAt: string, completedAt?: string | null) => {
    if (!createdAt) return "0m 0s";
    const end = completedAt ? new Date(completedAt).getTime() : now || Date.now();
    const diffSec = Math.max(0, Math.floor((end - new Date(createdAt).getTime()) / 1000));
    return `${Math.floor(diffSec / 60)}m ${diffSec % 60}s`;
  };

  const handleComplaintSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compTitle.trim() || !compDetails.trim()) return;
    await onLogComplaint({
      room: compRoom,
      department: compDept,
      severity: compSeverity,
      title: compTitle.trim(),
      details: compDetails.trim(),
      reportedBy: staffName.trim() || "Front Desk Staff",
    });
    setCompTitle("");
    setCompDetails("");
  };

  const activeComplaints = complaints.filter((c: any) => c.status !== "Closed");
  return (
    <section className="space-y-8">
      {/* Add Room Bar */}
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

        <input
          type="text"
          value={hostUrl}
          onChange={(e) => setHostUrl(e.target.value)}
          className="bg-[#FAF8F5] border border-stone-200 px-3 py-1.5 rounded-full text-[11px] w-56 font-mono text-stone-500"
        />
      </div>

      {/* Rooms Grid */}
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

      {/* Guest Complaints: Log, Update Actions & Close */}
      <div className="bg-white p-6 rounded-3xl border border-rose-200/80 shadow-xs space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="font-extrabold text-stone-900 text-sm">⚠️ Guest Complaints & Follow-Up (Escalated to Managers)</h2>
            <p className="text-xs text-stone-400">Log a complaint, update actions taken, and close when resolved</p>
          </div>
          <span className="bg-rose-100 text-rose-700 text-[11px] font-bold px-3 py-1 rounded-full">
            {activeComplaints.length} Open
          </span>
        </div>

        <form onSubmit={handleComplaintSubmit} className="space-y-3 bg-[#FAF8F5] p-4 rounded-2xl border border-stone-200/70">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5">
            <select value={compRoom} onChange={(e) => setCompRoom(e.target.value)} className="bg-white border border-stone-200 px-3 py-2 rounded-xl text-xs font-bold">
              {rooms.map((r: any) => (
                <option key={r.number} value={r.number}>Room {r.number}</option>
              ))}
            </select>
            <select value={compDept} onChange={(e) => setCompDept(e.target.value)} className="bg-white border border-stone-200 px-3 py-2 rounded-xl text-xs font-bold">
              <option value="Housekeeping">Housekeeping</option>
              <option value="Room Service">Room Service</option>
              <option value="Maintenance">Maintenance</option>
              <option value="Concierge">Concierge / Reception</option>
              <option value="Noise / Other">Noise / Other</option>
            </select>
            <select value={compSeverity} onChange={(e) => setCompSeverity(e.target.value)} className="bg-white border border-stone-200 px-3 py-2 rounded-xl text-xs font-bold">
              <option value="Low">🟢 Low Priority</option>
              <option value="Medium">🟡 Medium Priority</option>
              <option value="High">🔴 High / Urgent</option>
            </select>
            <input
              type="text"
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              placeholder="Staff Name..."
              className="bg-white border border-stone-200 px-3 py-2 rounded-xl text-xs font-bold focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              required
              value={compTitle}
              onChange={(e) => setCompTitle(e.target.value)}
              placeholder="Issue Title (e.g., Cold meal, AC leak)..."
              className="bg-white border border-stone-200 px-3.5 py-2 rounded-xl text-xs font-bold focus:outline-none"
            />
            <input
              type="text"
              required
              value={compDetails}
              onChange={(e) => setCompDetails(e.target.value)}
              placeholder="Full details of what the guest reported..."
              className="sm:col-span-2 bg-white border border-stone-200 px-3.5 py-2 rounded-xl text-xs font-medium focus:outline-none"
            />
          </div>

          <button type="submit" className="bg-rose-700 hover:bg-rose-800 text-white text-xs font-bold px-5 py-2.5 rounded-full transition">
            + Open Complaint & Escalate to Managers
          </button>
        </form>

        {/* Active Complaints Queue for Staff Updates & Closure */}
        {activeComplaints.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-xs font-extrabold text-stone-700 uppercase tracking-wider">Open Complaints Requiring Staff Action:</h3>
            {activeComplaints.map((c: any) => (
              <div key={c.id} className="p-4 rounded-2xl border border-rose-200 bg-rose-50/30 space-y-2.5">
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <div>
                    <span className="font-black text-xs text-stone-900">Room {c.room}</span> •{" "}
                    <span className="text-xs font-bold text-rose-700">{c.department}</span> •{" "}
                    <span className="text-xs font-extrabold text-stone-800">{c.title}</span>
                  </div>
                  <span className="text-[11px] font-mono text-stone-500">⏱ Open for {formatDuration(c.createdAt)}</span>
                </div>
                <p className="text-xs text-stone-600">{c.details}</p>

                {c.updates && (
                  <pre className="text-[11px] bg-white p-2.5 rounded-xl border border-stone-200/80 text-stone-700 whitespace-pre-wrap font-sans">
                    {c.updates}
                  </pre>
                )}

                <div className="flex flex-wrap gap-2 pt-1">
                  <input
                    type="text"
                    value={actionNotes[c.id] || ""}
                    onChange={(e) => setActionNotes({ ...actionNotes, [c.id]: e.target.value })}
                    placeholder="Write action taken or final resolution..."
                    className="flex-1 min-w-[200px] bg-white border border-stone-200 px-3.5 py-2 rounded-full text-xs focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const note = actionNotes[c.id]?.trim();
                      if (!note) return alert("Write what you did first.");
                      onUpdateComplaint(c.id, note, false);
                      setActionNotes({ ...actionNotes, [c.id]: "" });
                    }}
                    className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-4 py-2 rounded-full transition"
                  >
                    + Add Update
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const note = actionNotes[c.id]?.trim() || "Resolved & confirmed with guest";
                      onUpdateComplaint(c.id, note, true);
                      setActionNotes({ ...actionNotes, [c.id]: "" });
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-full transition"
                  >
                    ✓ Close Issue & Send Report
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Active Guest Requests & Live Timer */}
      <div className="bg-white rounded-3xl border border-stone-200/80 shadow-xs overflow-hidden">
        <div className="p-5 border-b border-stone-100 flex justify-between items-center">
          <h2 className="font-extrabold text-stone-800 text-sm">Active Guest Requests & Live Timer</h2>
          <span className="text-xs font-mono text-stone-400">{now ? new Date(now).toLocaleTimeString() : ""}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF8F5] text-[11px] uppercase text-stone-400">
              <tr>
                <th className="p-4">Room</th>
                <th className="p-4">Department</th>
                <th className="p-4">Service</th>
                <th className="p-4">Requested At</th>
                <th className="p-4">Elapsed / Closed</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {requests.map((req: any) => (
                <tr key={req.id} className="hover:bg-[#FAF8F5]">
                  <td className="p-4 font-black text-stone-900">Room {req.room}</td>
                  <td className="p-4 text-xs font-bold text-stone-600">{req.category}</td>
                  <td className="p-4 font-bold text-stone-800">{req.details}</td>
                  <td className="p-4 text-xs font-mono text-stone-500">{formatTime(req.createdAt)}</td>
                  <td className="p-4">
                    {req.status === "Completed" ? (
                      <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                        ✓ {formatDuration(req.createdAt, req.completedAt)}
                      </span>
                    ) : (
                      <span className="bg-amber-100 text-amber-800 text-xs font-mono font-bold px-3 py-1 rounded-full">
                        ⏱ {formatDuration(req.createdAt)}
                      </span>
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
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
