"use client";
import React, { useState, useEffect, useRef } from "react";
import StaffDashboard from "./components/StaffDashboard";
import ManagerDashboard from "./components/ManagerDashboard";
import GuestPortal from "./components/GuestPortal";

export default function TamnovaPlatform() {
  const [tab, setTab] = useState<"staff" | "manager" | "guest">("staff");
  const [rooms, setRooms] = useState([]);
  const [requests, setRequests] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [qrRoom, setQrRoom] = useState<string | null>(null);
  const [newAlert, setNewAlert] = useState<string | null>(null);
  const prevCount = useRef<number | null>(null);

  const playBeep = () => {
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, ctx.currentTime);
      osc.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.3);
    } catch {}
  };

  const loadData = async () => {
    try {
      const res = await fetch("/api/nexora", { cache: "no-store" });
      const data = await res.json();
      const newReqs = data.requests || [];
      if (prevCount.current !== null && newReqs.length > prevCount.current) {
        const latest = newReqs[0];
        playBeep();
        setNewAlert(`✨ New Request from Room ${latest.room}: ${latest.details}`);
        setTimeout(() => setNewAlert(null), 6000);
      }
      prevCount.current = newReqs.length;
      setRooms(data.rooms || []);
      setRequests(newReqs);
      setReviews(data.reviews || []);
      setComplaints(data.complaints || []);
    } catch {}
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get("room");
    if (roomParam) {
      setQrRoom(roomParam);
      setTab("guest");
    }
    loadData();
    const interval = setInterval(loadData, 3000);
    return () => clearInterval(interval);
  }, []);

  const postAction = async (payload: any) => {
    const res = await fetch("/api/nexora", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    await loadData();
    return data;
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5] p-4 sm:p-8 font-sans text-stone-800">
      {newAlert && (
        <div className="fixed top-5 right-5 z-50 bg-amber-600 text-white px-6 py-3.5 rounded-full shadow-xl font-bold text-sm animate-bounce">
          {newAlert}
        </div>
      )}

      <header className="max-w-6xl mx-auto bg-white border border-amber-300/60 px-6 py-3.5 rounded-full shadow-md flex flex-wrap justify-between items-center gap-4 mb-8">
        <div className="flex items-center gap-3.5">
          <img src="/logo.png" alt="TAMNOVA Logo" className="w-12 h-12 rounded-full object-cover border-2 border-amber-500 shadow-sm" />
          <div>
            <h1 className="text-xl font-black tracking-wide text-stone-900">TAMNOVA</h1>
            <p className="text-[11px] text-amber-700 font-bold tracking-widest uppercase">Technologies</p>
          </div>
        </div>

        {!qrRoom && (
          <nav className="flex flex-wrap items-center bg-stone-200/80 p-1.5 rounded-full gap-1">
            <button type="button" onClick={playBeep} className="px-3 py-2 rounded-full text-xs font-bold text-stone-700 hover:bg-white transition">
              🔔
            </button>
            <button
              type="button"
              onClick={() => setTab("staff")}
              className={`px-4 py-2 rounded-full text-xs font-bold transition ${tab === "staff" ? "bg-stone-900 text-white shadow-sm" : "text-stone-700 hover:text-stone-900"}`}
            >
              Staff Desk
            </button>
            <button
              type="button"
              onClick={() => setTab("manager")}
              className={`px-4 py-2 rounded-full text-xs font-bold transition ${tab === "manager" ? "bg-rose-700 text-white shadow-sm" : "text-stone-700 hover:text-stone-900"}`}
            >
              👔 Managers
            </button>
            <button
              type="button"
              onClick={() => setTab("guest")}
              className={`px-4 py-2 rounded-full text-xs font-bold transition ${tab === "guest" ? "bg-amber-600 text-white shadow-sm" : "text-stone-700 hover:text-stone-900"}`}
            >
              Guest Portal
            </button>
          </nav>
        )}
      </header>

      <section className="max-w-6xl mx-auto">
        {tab === "staff" && (
          <StaffDashboard
            rooms={rooms}
            requests={requests}
            complaints={complaints}
            onUpdateStatus={(id: number, status: string) => postAction({ action: "updateRequest", id, status })}
            onUpdateRoom={(number: string, status: string, guestName: string | null) =>
              postAction({ action: "updateRoom", number, status, guestName })
            }
            onAddRoom={(number: string, type: string) => postAction({ action: "addRoom", number, type })}
            onLogComplaint={(comp: any) => postAction({ action: "createComplaint", ...comp })}
            onUpdateComplaint={(id: number, note: string, closeIssue: boolean) =>
              postAction({ action: "updateComplaintLog", id, note, closeIssue })
            }
          />
        )}

        {tab === "manager" && (
          <ManagerDashboard
            requests={requests}
            reviews={reviews}
            complaints={complaints}
            onSendReport={(email?: string) => postAction({ action: "sendReportNow", email })}
          />
        )}

        {tab === "guest" && (
          <GuestPortal
            rooms={rooms}
            defaultRoom={qrRoom}
            onAddRequest={(req: any) => postAction({ action: "createRequest", ...req })}
            onAddReview={(rev: any) => postAction({ action: "createReview", ...rev })}
          />
        )}
      </section>
    </main>
  );
}
