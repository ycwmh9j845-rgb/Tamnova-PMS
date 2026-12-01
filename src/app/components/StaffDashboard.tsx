"use client";
import React, { useState, useEffect } from "react";
import { QRCodeSVG } from "qrcode.react";

export default function StaffDashboard({ rooms, requests, onUpdateStatus, onUpdateRoom, onAddRoom }: any) {
  const [hostUrl, setHostUrl] = useState("https://railway.app");
  const [newNum, setNewNum] = useState("");
  const [newType, setNewType] = useState("Deluxe King");
  const [now, setNow] = useState<number>(0);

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
    const mins = Math.floor(diffSec / 60);
    const secs = diffSec % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <section className="space-y-8">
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
