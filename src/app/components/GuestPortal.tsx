"use client";
import React, { useState, useEffect } from "react";

const SERVICE_OPTIONS: Record<string, { icon: string; items: { icon: string; label: string }[] }> = {
  Housekeeping: {
    icon: "🧹",
    items: [
      { icon: "🧹", label: "Clean Room Now" },
      { icon: "🛁", label: "Extra Bath Towels" },
      { icon: "🛏️", label: "Extra Pillows & Blanket" },
      { icon: "💧", label: "Refill Water & Coffee" },
      { icon: "🧺", label: "Collect Laundry" },
    ],
  },
  "Room Service": {
    icon: "🍽️",
    items: [
      { icon: "☕", label: "2x Coffee & Croissant" },
      { icon: "🥪", label: "Club Sandwich & Juice" },
      { icon: "🥤", label: "2x Mineral Water" },
      { icon: "🍓", label: "Fresh Fruit Basket" },
      { icon: "🍽️", label: "Clear Dining Tray" },
    ],
  },
  Maintenance: {
    icon: "🛠️",
    items: [
      { icon: "❄️", label: "AC Not Cooling" },
      { icon: "📶", label: "TV / Wi-Fi Issue" },
      { icon: "🚿", label: "Hot Water Issue" },
      { icon: "💡", label: "Light Replacement" },
      { icon: "🔐", label: "Safe Box Locked" },
    ],
  },
  Concierge: {
    icon: "🛎️",
    items: [
      { icon: "🚕", label: "Order Airport Taxi" },
      { icon: "🧳", label: "Luggage Assistance" },
      { icon: "⏰", label: "Wake-Up Call" },
      { icon: "🕒", label: "Late Check-Out" },
      { icon: "🚗", label: "Valet Car Request" },
    ],
  },
};

export default function GuestPortal({ rooms, onAddRequest, defaultRoom }: any) {
  const [room, setRoom] = useState(defaultRoom || "101");
  const [category, setCategory] = useState("Housekeeping");
  const [sentItem, setSentItem] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (defaultRoom) setRoom(defaultRoom);
  }, [defaultRoom]);

  const handleQuickOrder = async (item: { icon: string; label: string }) => {
    if (loading) return;
    setLoading(true);
    try {
      await onAddRequest({ room, category, details: `${item.icon} ${item.label}` });
      setSentItem(`${item.icon} ${item.label}`);
      setTimeout(() => setSentItem(null), 3500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-7 rounded-3xl border border-stone-200/80 shadow-sm space-y-6">
      <div className="text-center">
        <span className="inline-block bg-orange-100 text-orange-700 text-xs font-bold px-3.5 py-1 rounded-full mb-2">
          Welcome Home ✨
        </span>
        <h2 className="text-2xl font-extrabold text-stone-900">How can we help you?</h2>
        <p className="text-xs text-stone-500 mt-1">Tap any service icon below for instant request</p>
      </div>

      {sentItem && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl text-center">
          🎉 Sent: {sentItem} (Room {room})
        </div>
      )}

      <div className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-stone-200/60">
        <label className="block text-[11px] font-bold uppercase text-stone-400 mb-1">Your Room</label>
        <select
          value={room}
          onChange={(e) => setRoom(e.target.value)}
          className="w-full bg-transparent font-extrabold text-stone-800 text-sm focus:outline-none"
        >
          {rooms?.length > 0 ? (
            rooms.map((r: any) => (
              <option key={r.number} value={r.number}>
                Room {r.number} • {r.type}
              </option>
            ))
          ) : (
            <option value="101">Room 101</option>
          )}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        {Object.entries(SERVICE_OPTIONS).map(([dept, info]) => (
          <button
            type="button"
            key={dept}
            onClick={() => setCategory(dept)}
            className={`p-3.5 rounded-2xl text-xs font-bold border transition flex items-center justify-center gap-2 ${
              category === dept
                ? "bg-stone-900 text-white border-stone-900 shadow-sm"
                : "bg-[#FAF8F5] text-stone-700 border-stone-200/70 hover:bg-orange-50"
            }`}
          >
            <span className="text-base">{info.icon}</span>
            <span>{dept}</span>
          </button>
        ))}
      </div>

      <div className="space-y-2.5">
        {SERVICE_OPTIONS[category].items.map((item) => (
          <button
            type="button"
            key={item.label}
            disabled={loading}
            onClick={() => handleQuickOrder(item)}
            className="w-full text-left p-4 rounded-2xl bg-[#FAF8F5] hover:bg-orange-50 border border-stone-200/60 hover:border-orange-300 flex justify-between items-center transition group"
          >
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 bg-white rounded-full flex items-center justify-center text-lg shadow-xs">
                {item.icon}
              </span>
              <span className="text-sm font-bold text-stone-800 group-hover:text-orange-700">
                {item.label}
              </span>
            </div>
            <span className="text-xs font-bold text-orange-600 bg-white px-3 py-1.5 rounded-full shadow-xs group-hover:bg-orange-500 group-hover:text-white transition">
              {loading ? "..." : "Tap +"}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
