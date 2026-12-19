import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const WHATSAPP_NUMBER =
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "6285775355771";

const API_URL = "/api/availability";

// Mode admin untuk klien: buka  /?admin=1  lalu masukkan password.
const IS_ADMIN =
  typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).has("admin");

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];
const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

const pad = (n) => String(n).padStart(2, "0");
const toKey = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;

export default function AvailabilityCalendar() {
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
      setAdminMsg("Ada perubahan, jangan lupa klik Simpan.");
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
      if (!r.ok) throw new Error(d.error || "Gagal menyimpan");
      setBooked(d.dates);
      setAdminMsg("Tersimpan ✓");
    } catch (e) {
      setAdminMsg(e.message);
    } finally {
      setSaving(false);
    }
  };

  const pickedLabel = picked
    ? new Date(picked + "T00:00:00").toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "";

  const message = `Halo Dika Doki, saya ingin cek ketersediaan tanggal ${pickedLabel}. Mohon info paket dan ketersediaannya ya.`;

  return (
    <section className="ac-section" id="availability">
      <div className="container ac-container">
        <div className="ac-header">
          <span className="section-label">Ketersediaan</span>
          <h2>Cek Tanggal Acaramu</h2>
          <p>Pilih tanggal, lalu konfirmasi langsung lewat WhatsApp.</p>
        </div>

        <div className="ac-card">
          <div className="ac-nav">
            <button
              type="button"
              aria-label="Bulan sebelumnya"
              disabled={isCurrentMonth}
              onClick={() => shift(-1)}
            >
              <ChevronLeft size={18} />
            </button>
            <strong>
              {MONTHS[view.month]} {view.year}
            </strong>
            <button type="button" aria-label="Bulan berikutnya" onClick={() => shift(1)}>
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
                  title={isBooked ? "Sudah penuh" : undefined}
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
            <span><i className="ac-dot" /> Tersedia</span>
            <span><i className="ac-dot is-booked" /> Penuh</span>
          </div>

          {!IS_ADMIN && picked && (
            <a
              className="ac-cta"
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noreferrer"
            >
              Cek {pickedLabel} via WhatsApp
            </a>
          )}

          {IS_ADMIN ? (
            <div className="ac-admin">
              <strong>Mode Admin</strong>
              <p>Klik tanggal untuk menandai Penuh / Tersedia, lalu klik Simpan.</p>
              <input
                type="password"
                placeholder="Password admin"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
              <button type="button" onClick={save} disabled={saving || !password}>
                {saving ? "Menyimpan..." : "Simpan"}
              </button>
              {adminMsg && <span className="ac-admin-msg">{adminMsg}</span>}
            </div>
          ) : (
            <p className="ac-note">
              Tanggal yang belum ditandai penuh tetap perlu dikonfirmasi via WhatsApp.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
