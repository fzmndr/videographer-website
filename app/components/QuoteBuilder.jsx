import { useState } from "react";

const WHATSAPP_NUMBER = "6285775355771";

// ISI HARGA ASLI DARI KLIEN (angka tanpa titik, contoh: 1500000).
// Selama ada pilihan yang harganya 0, estimasi tidak ditampilkan.
const PACKAGES = [
  { id: "wedding", name: "Wedding", price: 0 },
  { id: "engagement", name: "Engagement", price: 0 },
  { id: "event", name: "Event / Acara Perusahaan", price: 0 },
  { id: "brand", name: "Video Brand / Promosi", price: 0 },
];

const ADDONS = [
  { id: "drone", name: "Drone", price: 0 },
  { id: "same-day", name: "Same day edit", price: 0 },
  { id: "teaser", name: "Video teaser", price: 0 },
];

const rupiah = (n) => `Rp${n.toLocaleString("id-ID")}`;

export default function QuoteBuilder({ date }) {
  const [packageId, setPackageId] = useState("");
  const [addonIds, setAddonIds] = useState([]);
  const [location, setLocation] = useState("");

  const selected = PACKAGES.find((p) => p.id === packageId);
  const addons = ADDONS.filter((a) => addonIds.includes(a.id));
  const items = selected ? [selected, ...addons] : [];
  const total =
    items.length && items.every((i) => i.price > 0)
      ? items.reduce((sum, i) => sum + i.price, 0)
      : 0;

  const toggleAddon = (id) =>
    setAddonIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );

  const message = [
    "Halo Dika Doki, saya ingin minta penawaran:",
    `- Tanggal: ${date || "belum ditentukan"}`,
    `- Paket: ${selected?.name || "-"}`,
    `- Tambahan: ${addons.map((a) => a.name).join(", ") || "tidak ada"}`,
    `- Lokasi: ${location || "-"}`,
    total ? `- Estimasi: ${rupiah(total)}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <section className="ai-section" id="quote">
      <div className="container ai-container">
        <div className="ai-header">
          <span className="section-label">Penawaran</span>
          <h2>Susun Paket Videomu</h2>
          <p>Pilih kebutuhanmu, lalu kirim lewat WhatsApp.</p>
        </div>

        <div className="ai-card">
          <p>
            Tanggal: {date || <a href="#availability">pilih di kalender</a>}
          </p>

          <select
            aria-label="Paket"
            value={packageId}
            onChange={(e) => setPackageId(e.target.value)}
          >
            <option value="">Pilih paket</option>
            {PACKAGES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
                {p.price > 0 ? ` (${rupiah(p.price)})` : ""}
              </option>
            ))}
          </select>

          {ADDONS.map((a) => (
            <label key={a.id} style={{ display: "flex", gap: 8 }}>
              <input
                type="checkbox"
                style={{ width: "auto" }}
                checked={addonIds.includes(a.id)}
                onChange={() => toggleAddon(a.id)}
              />
              {a.name}
              {a.price > 0 ? ` (+${rupiah(a.price)})` : ""}
            </label>
          ))}

          <input
            placeholder="Lokasi acara"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />

          {total > 0 && <strong>Estimasi: {rupiah(total)}</strong>}

          {selected && (
            <a
              className="ac-cta"
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noreferrer"
            >
              Kirim ke WhatsApp
            </a>
          )}
        </div>
      </div>
    </section>
  );
}