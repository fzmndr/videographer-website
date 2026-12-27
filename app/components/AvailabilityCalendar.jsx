import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const API_URL = "/api/availability";

// Mode admin untuk klien: buka  /?admin=1  lalu masukkan password.
const IS_ADMIN =
  typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).has("admin");

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const pad = (n) => String(n).padStart(2, "0");
const toKey = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

export default function AvailabilityCalendar({ onPick }) {
  const today = new Date();
  const todayKey = toKey(today.getFullYear(), today.getMonth(), today.getDate());

  const [view, setView] = useState({
    year: today.getFullYear(),
    month: today.getMonth(),
  });
  const [picked, setPicked] = useState("");
  const [booked, setBooked] = useState([]);

  // state khusus admin
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [adminMsg, setAdminMsg] = useState("");

  useEffect(() => {
    fetch(API_URL)
      .then((r) => r.json())
      .then((d) => Array.isArray(d.dates) && setBooked(d.dates))
      .catch(() => {});
  }, []);

  const firstDay = new Date(view.year, view.month, 1);
  const offset = (firstDay.getDay() + 6) % 7; // Senin = 0
  const daysInMonth = new Date(view.year, view.month + 1, 0).getDate();

  const cells = [
    ...Array(offset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const isCurrentMonth =
    view.year === today.getFullYear() && view.month === today.getMonth();

  const shift = (delta) =>
    setView((v) => {
      const d = new Date(v.year, v.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });

  const handleDay = (key) => {
    if (IS_ADMIN) {
      setBooked((prev) =>
        prev.includes(key) ? prev.filter((x) => x !== key) : [...prev, key]
      );
      setAdminMsg("You have unsaved changes. Click Save.");
      return;
    }
    setPicked(key);
  };

  const save = async () => {
    setSaving(true);
    setAdminMsg("");
    try {
      const r = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, dates: booked }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Failed to save");
      setBooked(d.dates);
      setAdminMsg("Saved ✓");
    } catch (e) {
      setAdminMsg(e.message);
    } finally {
      setSaving(false);
    }
  };

  const pickedLabel = picked
    ? new Date(picked + "T00:00:00").toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  // Kirim tanggal terpilih ke Quote Builder
  useEffect(() => {
    onPick?.(pickedLabel);
  }, [pickedLabel, onPick]);

  return (
    <section className="ac-section" id="availability">
      <div className="container ac-container">
        <div className="ac-header">
          <span className="section-label">Availability</span>
          <h2>Check Your Event Date</h2>
          <p>Pick a date, then build your package.</p>
        </div>

        <div className="ac-card">
          <div className="ac-nav">
            <button
              type="button"
              aria-label="Previous month"
              disabled={isCurrentMonth}
              onClick={() => shift(-1)}
            >
              <ChevronLeft size={18} />
            </button>
            <strong>
              {MONTHS[view.month]} {view.year}
            </strong>
            <button type="button" aria-label="Next month" onClick={() => shift(1)}>
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="ac-grid">
            {DAYS.map((d) => (
              <span key={d} className="ac-dow">
                {d}
              </span>
            ))}
            {cells.map((day, i) => {
              if (day === null) return <span key={`e${i}`} />;
              const key = toKey(view.year, view.month, day);
              const past = key < todayKey;
              const isBooked = booked.includes(key);
              // Pengunjung tidak bisa klik tanggal penuh; admin bisa.
              const disabled = past || (isBooked && !IS_ADMIN);
              return (
                <button
                  key={key}
                  type="button"
                  disabled={disabled}
                  aria-pressed={picked === key}
                  title={isBooked ? "Fully booked" : undefined}
                  className={[
                    "ac-day",
                    isBooked ? "is-booked" : "",
                    picked === key ? "is-picked" : "",
                  ].join(" ")}
                  onClick={() => handleDay(key)}
                >
                  {day}
                </button>
              );
            })}
          </div>

          <div className="ac-legend">
            <span><i className="ac-dot" /> Available</span>
            <span><i className="ac-dot is-booked" /> Booked</span>
          </div>

          {!IS_ADMIN && picked && (
            <a className="ac-cta" href="#quote">
              Continue to packages
            </a>
          )}

          {IS_ADMIN ? (
            <div className="ac-admin">
              <strong>Admin Mode</strong>
              <p>Click a date to mark it Booked / Available, then click Save.</p>
              <input
                type="password"
                placeholder="Admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button type="button" onClick={save} disabled={saving || !password}>
                {saving ? "Saving..." : "Save"}
              </button>
              {adminMsg && <span className="ac-admin-msg">{adminMsg}</span>}
            </div>
          ) : (
            <p className="ac-note">
              Dates not marked as booked still need to be confirmed on WhatsApp.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}