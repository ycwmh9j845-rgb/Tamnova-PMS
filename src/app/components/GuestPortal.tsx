"use client";
import React, { useState, useEffect } from "react";

const SERVICE_OPTIONS: Record<string, { icon: string; items: { icon: string; label: string }[] }> = {
  Housekeeping: {
    icon: "🧹",
    items: [
      { icon: "🧹", label: "Full Room Cleaning" },
      { icon: "🛁", label: "Extra Bath & Hand Towels" },
      { icon: "🥋", label: "Bathrobe & Slippers" },
      { icon: "🛏️", label: "Extra Pillows & Blanket" },
      { icon: "🧴", label: "Shampoo, Soap & Dental Kit" },
      { icon: "🧻", label: "Tissue Box & Toilet Paper" },
      { icon: "👔", label: "Iron & Ironing Board" },
      { icon: "🧺", label: "Laundry & Dry Cleaning Pickup" },
      { icon: "👶", label: "Baby Crib / Extra Bed" },
      { icon: "🚫", label: "Do Not Disturb (Later Cleaning)" },
    ],
  },
  "Room Service": {
    icon: "🍽️",
    items: [
      { icon: "💧", label: "2x Bottled Mineral Water" },
      { icon: "☕", label: "Tea, Coffee & Sugar Refill" },
      { icon: "🥐", label: "Continental Breakfast" },
      { icon: "🥪", label: "Club Sandwich & Fresh Juice" },
      { icon: "🍔", label: "Beef Burger & Fries" },
      { icon: "🥗", label: "Caesar Salad" },
      { icon: "🍓", label: "Fresh Seasonal Fruit Basket" },
      { icon: "🧊", label: "Ice Bucket & Glasses" },
      { icon: "🍴", label: "Extra Cutlery, Plates & Napkins" },
      { icon: "🍽️", label: "Clear Dining Tray" },
    ],
  },
  Maintenance: {
    icon: "🛠️",
    items: [
      { icon: "❄️", label: "AC Cooling / Thermostat Issue" },
      { icon: "📶", label: "Wi-Fi Connection Issue" },
      { icon: "📺", label: "TV / Remote Control Issue" },
      { icon: "🚿", label: "Hot Water / Shower Pressure" },
      { icon: "🚽", label: "Bathroom Sink / Toilet Flush" },
      { icon: "💡", label: "Light Bulb Replacement" },
      { icon: "🔌", label: "Power Outlet / Charger Issue" },
      { icon: "🔐", label: "Safe Box Locked / Battery" },
      { icon: "🚪", label: "Room Door Lock / Key Card" },
      { icon: "🧊", label: "Mini-Bar Fridge Not Cooling" },
    ],
  },
  Concierge: {
    icon: "🛎️",
    items: [
      { icon: "🚕", label: "Order Taxi / Airport Transfer" },
      { icon: "🧳", label: "Luggage Assistance" },
      { icon: "⏰", label: "Morning Wake-Up Call" },
      { icon: "🕒", label: "Request Late Check-Out" },
      { icon: "📅", label: "Extend Stay (Extra Night)" },
      { icon: "🚗", label: "Valet Car Request" },
      { icon: "💳", label: "Extra Room Key Card" },
      { icon: "🩺", label: "Doctor / First Aid Assistance" },
      { icon: "🗺️", label: "City Tour & Restaurant Booking" },
      { icon: "🧾", label: "Check-Out & Bill Review" },
    ],
  },
};

export default function GuestPortal({ rooms, onAddRequest, onAddReview, defaultRoom }: any) {
  const [room, setRoom] = useState(defaultRoom || "101");
  const [category, setCategory] = useState("Housekeeping");
  const [customNote, setCustomNote] = useState("");
  const [sentItem, setSentItem] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [selectedService, setSelectedService] = useState("Housekeeping");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSent, setReviewSent] = useState(false);

  useEffect(() => {
    if (defaultRoom) setRoom(defaultRoom);
  }, [defaultRoom]);
  const handleQuickOrder = async (item: { icon: string; label: string }) => {
    if (loading) return;
    setLoading(true);
    try {
      await onAddRequest({ room, category, details: `${item.icon} ${item.label}` });
      setSentItem(`${item.icon} ${item.label}`);
      setSelectedService(`${category}: ${item.label}`);
      setTimeout(() => setSentItem(null), 3500);
    } finally {
      setLoading(false);
    }
  };

  const handleCustomSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customNote.trim() || loading) return;
    setLoading(true);
    try {
      await onAddRequest({ room, category, details: `📝 ${customNote.trim()}` });
      setSentItem(`📝 ${customNote.trim()}`);
      setSelectedService(`${category}: ${customNote.trim()}`);
      setCustomNote("");
      setTimeout(() => setSentItem(null), 3500);
    } finally {
      setLoading(false);
    }
  };

  const submitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onAddReview) return;
    await onAddReview({ room, service: selectedService, rating, comment });
    setComment("");
    setReviewSent(true);
    setTimeout(() => setReviewSent(false), 4000);
  };

  return (
    <div className="max-w-md mx-auto space-y-6">
      <div className="bg-white p-7 rounded-3xl border border-stone-200/80 shadow-sm space-y-6">
        <div className="text-center">
          <img src="/logo.png" alt="TAMNOVA" className="w-16 h-16 mx-auto rounded-full object-cover border-2 border-amber-500 shadow-md mb-2" />
          <span className="inline-block bg-amber-100 text-amber-800 text-[11px] font-extrabold px-3.5 py-1 rounded-full mb-1 tracking-wider uppercase">
            TAMNOVA Hospitality ✨
          </span>
          <h2 className="text-2xl font-extrabold text-stone-900">How can we help you?</h2>
          <p className="text-xs text-stone-500 mt-1">Select a department and tap any service below</p>
        </div>

        {sentItem && (
          <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl text-center">
            🎉 Sent: {sentItem} (Room {room})
          </div>
        )}

        <div className="bg-[#FAF8F5] p-3.5 rounded-2xl border border-stone-200/60">
          <label className="block text-[11px] font-bold uppercase text-stone-400 mb-1">Your Room</label>
          <select value={room} onChange={(e) => setRoom(e.target.value)} className="w-full bg-transparent font-extrabold text-stone-800 text-sm focus:outline-none">
            {rooms?.length > 0 ? (
              rooms.map((r: any) => (
                <option key={r.number} value={r.number}>Room {r.number} • {r.type}</option>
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
                category === dept ? "bg-stone-900 text-white border-stone-900 shadow-sm" : "bg-[#FAF8F5] text-stone-700 border-stone-200/70 hover:bg-orange-50"
              }`}
            >
              <span className="text-base">{info.icon}</span>
              <span>{dept}</span>
            </button>
          ))}
        </div>

        <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
          {SERVICE_OPTIONS[category].items.map((item) => (
            <button
              type="button"
              key={item.label}
              disabled={loading}
              onClick={() => handleQuickOrder(item)}
              className="w-full text-left p-3.5 rounded-2xl bg-[#FAF8F5] hover:bg-orange-50 border border-stone-200/60 hover:border-orange-300 flex justify-between items-center transition group"
            >
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-base shadow-xs">{item.icon}</span>
                <span className="text-xs font-bold text-stone-800 group-hover:text-orange-700">{item.label}</span>
              </div>
              <span className="text-[11px] font-bold text-orange-600 bg-white px-3 py-1 rounded-full shadow-xs group-hover:bg-orange-500 group-hover:text-white transition">
                {loading ? "..." : "Order"}
              </span>
            </button>
          ))}
        </div>

        <form onSubmit={handleCustomSubmit} className="pt-3 border-t border-stone-100 flex gap-2">
          <input
            type="text"
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
            placeholder={`Other ${category} request...`}
            className="flex-1 bg-[#FAF8F5] border border-stone-200 px-4 py-2.5 rounded-full text-xs font-medium focus:outline-none focus:border-stone-900"
          />
          <button type="submit" disabled={loading || !customNote.trim()} className="bg-stone-900 hover:bg-stone-700 disabled:opacity-40 text-white text-xs font-bold px-4 py-2.5 rounded-full transition">
            Send
          </button>
        </form>
      </div>

      <form onSubmit={submitReview} className="bg-white p-6 rounded-3xl border border-amber-200/80 shadow-sm space-y-4">
        <div className="text-center">
          <h3 className="text-base font-extrabold text-stone-900">Rate a Service ⭐</h3>
          <p className="text-xs text-stone-500">Sent directly & confidentially to Hotel Management</p>
        </div>

        {reviewSent && (
          <div className="p-3 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold rounded-2xl text-center">
            💛 Thank you! Your service rating was sent to Management.
          </div>
        )}

        <div className="bg-[#FAF8F5] p-3 rounded-2xl border border-stone-200/60">
          <label className="block text-[10px] font-bold uppercase text-stone-400 mb-1">Which service are you rating?</label>
          <select value={selectedService} onChange={(e) => setSelectedService(e.target.value)} className="w-full bg-transparent font-bold text-stone-800 text-xs focus:outline-none">
            {sentItem && <option value={selectedService}>Last Requested: {selectedService}</option>}
            <option value="Housekeeping">🧹 Housekeeping Service</option>
            <option value="Room Service">🍽️ Room Service</option>
            <option value="Maintenance">🛠️ Maintenance</option>
            <option value="Concierge">🛎️ Concierge & Reception</option>
          </select>
        </div>

        <div className="flex justify-center gap-2">
          {[1, 2, 3, 4, 5].map((star) => (
            <button type="button" key={star} onClick={() => setRating(star)} className={`text-2xl transition transform hover:scale-110 ${star <= rating ? "opacity-100" : "opacity-30 grayscale"}`}>
              ⭐
            </button>
          ))}
        </div>

        <input
          type="text"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Optional note for management..."
          className="w-full bg-[#FAF8F5] border border-stone-200 px-4 py-3 rounded-2xl text-xs font-medium focus:outline-none focus:border-amber-500"
        />

        <button type="submit" className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-3.5 rounded-full shadow-sm transition">
          Send Rating to Management
        </button>
      </form>
    </div>
  );
}
