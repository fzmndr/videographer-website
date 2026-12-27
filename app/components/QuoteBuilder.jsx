import { useState } from "react";

const WHATSAPP_NUMBER = "6285775355771";

// ISI HARGA ASLI DARI KLIEN (angka tanpa titik, contoh: 1500000).
// Selama ada pilihan yang harganya 0, estimasi tidak ditampilkan.
const PACKAGES = [
  { id: "wedding", name: "Wedding", price: 0 },
  { id: "engagement", name: "Engagement", price: 0 },
  { id: "event", name: "Corporate / Private Event", price: 0 },
  { id: "brand", name: "Brand / Promotional Video", price: 0 },
];

const ADDONS = [
  { id: "drone", name: "Drone", price: 0 },
  { id: "same-day", name: "Same day edit", price: 0 },
  { id: "teaser", name: "Teaser video", price: 0 },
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
    "Hello Dika Doki, I would like to request a quote:",
    `- Date: ${date || "not decided yet"}`,
    `- Package: ${selected?.name || "-"}`,
    `- Add-ons: ${addons.map((a) => a.name).join(", ") || "none"}`,
    `- Location: ${location || "-"}`,
    total ? `- Estimate: ${rupiah(total)}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <section className="ai-section" id="quote">
      <div className="container ai-container">
        <div className="ai-header">
          <span className="section-label">Quote</span>
          <h2>Build Your Video Package</h2>
          <p>Choose what you need, then send it on WhatsApp.</p>
        </div>

        <div className="ai-card">
          <p>
            Date: {date || <a href="#availability">pick one on the calendar</a>}
          </p>

          <select
            aria-label="Package"
            value={packageId}
            onChange={(e) => setPackageId(e.target.value)}
          >
            <option value="">Choose a package</option>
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
            placeholder="Event location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />

          {total > 0 && <strong>Estimate: {rupiah(total)}</strong>}

          {selected && (
            <a
              className="ac-cta"
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noreferrer"
            >
              Send to WhatsApp
            </a>
          )}
        </div>
      </div>
    </section>
  );
}