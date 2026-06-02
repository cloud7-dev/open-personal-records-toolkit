const STORAGE_KEY = "home-memory-ledger:v1";

const icons = {
  dashboard: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13h7V4H4v9Zm9 7h7V4h-7v16ZM4 20h7v-5H4v5Z"/></svg>',
  assets: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm2 3v10h10V7H7Zm2 2h6v2H9V9Zm0 4h4v2H9v-2Z"/></svg>',
  repairs: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21 6-5.2 5.2-3-3L18 3a7 7 0 0 0-8.7 8.7L3 18v3h3l6.3-6.3A7 7 0 0 0 21 6Z"/></svg>',
  docs: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h9l5 5v13H6V3Zm8 1.8V9h4.2L14 4.8ZM8 12h8v2H8v-2Zm0 4h8v2H8v-2Z"/></svg>',
  contacts: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9a8 8 0 1 1 16 0H4Zm13.5-9.5 3-3 1.5 1.5-3 3 3 3-1.5 1.5-3-3-3 3L13 16l3-3-3-3 1.5-1.5 3 3Z"/></svg>',
  report: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14v18H5V3Zm3 4v2h8V7H8Zm0 4v2h8v-2H8Zm0 4v2h5v-2H8Z"/></svg>',
  plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6V5Z"/></svg>',
  export: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3v10.2l3.6-3.6L18 11l-6 6-6-6 1.4-1.4 3.6 3.6V3h2ZM5 19h14v2H5v-2Z"/></svg>',
  print: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10v5H7V3Zm-2 7h14a3 3 0 0 1 3 3v5h-4v3H6v-3H2v-5a3 3 0 0 1 3-3Zm3 7v2h8v-5H8v3Z"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m20 18.6-4.2-4.2a7 7 0 1 0-1.4 1.4l4.2 4.2L20 18.6ZM5 10a5 5 0 1 1 10 0 5 5 0 0 1-10 0Z"/></svg>',
  lock: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 10V8a5 5 0 0 1 10 0v2h2v11H5V10h2Zm2 0h6V8a3 3 0 0 0-6 0v2Z"/></svg>',
  camera: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4h6l1.5 2H21v14H3V6h4.5L9 4Zm3 14a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0-2.2a2.8 2.8 0 1 1 0-5.6 2.8 2.8 0 0 1 0 5.6Z"/></svg>',
  reset: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5a7 7 0 1 1-6.3 4H3l4-5 4 5H7.9A5 5 0 1 0 12 7V5Z"/></svg>'
};

const makeId = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 9)}`;

const image = (label, a, b, c) => {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
    <defs>
      <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
        <stop stop-color="${a}" offset="0"/>
        <stop stop-color="${b}" offset="0.58"/>
        <stop stop-color="${c}" offset="1"/>
      </linearGradient>
    </defs>
    <rect width="640" height="420" rx="28" fill="url(#g)"/>
    <rect x="46" y="52" width="548" height="316" rx="18" fill="rgba(255,255,255,.82)"/>
    <rect x="78" y="86" width="220" height="18" rx="9" fill="rgba(15,23,42,.22)"/>
    <rect x="78" y="124" width="420" height="12" rx="6" fill="rgba(15,23,42,.18)"/>
    <rect x="78" y="154" width="366" height="12" rx="6" fill="rgba(15,23,42,.14)"/>
    <rect x="78" y="214" width="144" height="96" rx="12" fill="rgba(255,255,255,.9)"/>
    <rect x="250" y="214" width="144" height="96" rx="12" fill="rgba(255,255,255,.9)"/>
    <rect x="422" y="214" width="96" height="96" rx="12" fill="rgba(255,255,255,.9)"/>
    <text x="80" y="354" fill="#0f172a" font-family="Inter,Arial,sans-serif" font-size="30" font-weight="700">${label}</text>
  </svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
};

const seedState = () => ({
  activeView: "dashboard",
  query: "",
  filter: "all",
  selectedAssetId: "asset-fridge",
  home: {
    name: "Maple Street Home",
    alias: "Primary residence",
    yearBuilt: "1998",
    addressNote: "Private local record",
    privacy: "No account. No upload. Data is stored in this browser."
  },
  assets: [
    {
      id: "asset-fridge",
      name: "Kitchen refrigerator",
      category: "Appliance",
      room: "Kitchen",
      system: "Appliances",
      brand: "Northstar",
      model: "NSR-4820SS",
      serial: "RF-24-90018",
      installed: "2024-03-18",
      warranty: "2028-03-18",
      status: "Healthy",
      notes: "Compressor service completed. Water filter cartridge is WF-80."
    },
    {
      id: "asset-hvac",
      name: "Heat pump",
      category: "System",
      room: "Utility Room",
      system: "HVAC",
      brand: "AeroTherm",
      model: "ATX-3100",
      serial: "HV-88219",
      installed: "2022-10-04",
      warranty: "2032-10-04",
      status: "Watch",
      notes: "Filter size 20x25x1. Last inspection found normal pressure."
    },
    {
      id: "asset-tile",
      name: "Bathroom tile package",
      category: "Finish",
      room: "Bathroom",
      system: "Interior",
      brand: "Stonefield",
      model: "SF-Quiet-Gray",
      serial: "",
      installed: "2025-08-22",
      warranty: "2027-08-22",
      status: "Healthy",
      notes: "Tile batch and grout color documented in the renovation photo set."
    }
  ],
  repairs: [
    {
      id: "repair-fridge",
      assetId: "asset-fridge",
      title: "Refrigerator compressor service",
      type: "Repair",
      date: "2026-04-12",
      cost: 286,
      status: "Done",
      contractorId: "contact-cool",
      notes: "Technician replaced start relay, tested compressor draw, and confirmed cooling cycle."
    },
    {
      id: "repair-bath",
      assetId: "asset-tile",
      title: "Bathroom tile replacement",
      type: "Renovation",
      date: "2025-08-22",
      cost: 4120,
      status: "Done",
      contractorId: "contact-tile",
      notes: "Before, during, and after photos attached. Waterproofing layer photographed before tile."
    },
    {
      id: "repair-hvac",
      assetId: "asset-hvac",
      title: "HVAC seasonal inspection",
      type: "Maintenance",
      date: "2026-05-15",
      cost: 149,
      status: "Follow-up",
      contractorId: "contact-cool",
      notes: "Replace air filter in 60 days. Keep capacitor readings in next service note."
    }
  ],
  documents: [
    {
      id: "doc-warranty",
      title: "Refrigerator warranty",
      kind: "Warranty",
      linkedId: "asset-fridge",
      date: "2024-03-18",
      filename: "northstar-warranty.pdf",
      dataUrl: image("Warranty PDF", "#dbeafe", "#ecfeff", "#f8fafc")
    },
    {
      id: "doc-invoice",
      title: "Compressor service invoice",
      kind: "Receipt",
      linkedId: "repair-fridge",
      date: "2026-04-12",
      filename: "compressor-service-invoice.pdf",
      dataUrl: image("Service Invoice", "#e0f2fe", "#f0fdf4", "#ffffff")
    },
    {
      id: "doc-photo",
      title: "Bathroom tile after photo",
      kind: "Photo",
      linkedId: "repair-bath",
      date: "2025-08-22",
      filename: "bathroom-tile-after.jpg",
      dataUrl: image("After Photo", "#c7d2fe", "#fef3c7", "#f8fafc")
    }
  ],
  contacts: [
    {
      id: "contact-cool",
      name: "CoolAir Service Co.",
      trade: "HVAC and appliance repair",
      phone: "(555) 018-2400",
      email: "service@coolair.example",
      notes: "Good response time. Ask for Mira."
    },
    {
      id: "contact-tile",
      name: "Stone & Seal Works",
      trade: "Bathroom renovation",
      phone: "(555) 014-8831",
      email: "quotes@stone-seal.example",
      notes: "Keeps waterproofing photos and material receipts."
    }
  ]
});

let state = loadState();

function loadState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) return { ...seedState(), ...JSON.parse(saved) };
  } catch (error) {
    console.warn("Unable to load local ledger state", error);
  }
  return seedState();
}

function saveState() {
  const toSave = { ...state };
  delete toSave.activeView;
  delete toSave.query;
  delete toSave.filter;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
}

const byId = (items, id) => items.find((item) => item.id === id);
const currency = (value) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(Number(value || 0));
const dateLabel = (value) => value ? new Date(`${value}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "Not set";
const today = () => new Date("2026-06-02T00:00:00");

function daysUntil(dateValue) {
  if (!dateValue) return Number.POSITIVE_INFINITY;
  return Math.ceil((new Date(`${dateValue}T00:00:00`) - today()) / 86400000);
}

function warrantyTone(asset) {
  const days = daysUntil(asset.warranty);
  if (days < 0) return "danger";
  if (days < 180) return "warn";
  return "good";
}

function navItems() {
  return [
    ["dashboard", "Dashboard", icons.dashboard],
    ["assets", "Assets", icons.assets],
    ["repairs", "Repairs", icons.repairs],
    ["documents", "Documents", icons.docs],
    ["contacts", "Contacts", icons.contacts],
    ["report", "Report", icons.report]
  ];
}

function matchesQuery(item) {
  const q = state.query.trim().toLowerCase();
  if (!q) return true;
  return JSON.stringify(item).toLowerCase().includes(q);
}

function filteredAssets() {
  return state.assets.filter((asset) => {
    if (!matchesQuery(asset)) return false;
    if (state.filter === "expiring") return daysUntil(asset.warranty) < 365;
    if (state.filter === "missing") return !asset.model || !asset.serial;
    if (state.filter === "watch") return asset.status !== "Healthy";
    return true;
  });
}

function filteredRepairs() {
  return state.repairs.filter((repair) => {
    if (!matchesQuery(repair)) return false;
    if (state.filter === "watch") return repair.status !== "Done";
    return true;
  });
}

function appShell() {
  const activeAsset = byId(state.assets, state.selectedAssetId) || state.assets[0];
  return `
    <aside class="sidebar">
      <div class="brand">
        <div class="brand-mark">H</div>
        <div>
          <strong>Home Memory Ledger</strong>
          <span>Local home history</span>
        </div>
      </div>
      <nav class="nav">
        ${navItems().map(([id, label, icon]) => `
          <button class="nav-item ${state.activeView === id ? "active" : ""}" data-view="${id}">
            ${icon}<span>${label}</span>
          </button>
        `).join("")}
      </nav>
      <div class="privacy-box">
        ${icons.lock}
        <div>
          <strong>Local-only mode</strong>
          <p>No account, telemetry, or upload path is included in this MVP.</p>
        </div>
      </div>
    </aside>
    <main class="workspace">
      <header class="topbar">
        <div>
          <h1>${state.home.name}</h1>
          <p>${state.home.alias} · Built ${state.home.yearBuilt} · ${state.home.addressNote}</p>
        </div>
        <label class="search">
          ${icons.search}
          <input data-action="search" value="${escapeHtml(state.query)}" placeholder="Search model, contractor, room, warranty, repair note..." />
        </label>
        <div class="topbar-actions">
          <button class="icon-button" data-action="export-json" title="Export JSON">${icons.export}</button>
          <label class="icon-button file-button" title="Import JSON">
            ${icons.docs}<input type="file" accept="application/json" data-action="import-json" />
          </label>
          <button class="icon-button" data-action="reset-demo" title="Reset demo data">${icons.reset}</button>
        </div>
      </header>
      <section class="filter-row">
        ${[
          ["all", "All"],
          ["expiring", "Expiring warranties"],
          ["missing", "Missing model/serial"],
          ["watch", "Watch list"]
        ].map(([id, label]) => `<button class="seg ${state.filter === id ? "active" : ""}" data-filter="${id}">${label}</button>`).join("")}
      </section>
      <section class="content-grid">
        <div class="primary-panel">
          ${viewContent(activeAsset)}
        </div>
        <aside class="report-panel">
          ${reportPreview(activeAsset)}
        </aside>
      </section>
    </main>
    <section class="print-report" aria-hidden="true">
      ${fullReport()}
    </section>
  `;
}

function viewContent(activeAsset) {
  if (state.activeView === "assets") return assetsView();
  if (state.activeView === "repairs") return repairsView();
  if (state.activeView === "documents") return documentsView();
  if (state.activeView === "contacts") return contactsView();
  if (state.activeView === "report") return reportBuilder();
  return dashboardView(activeAsset);
}

function dashboardView(activeAsset) {
  const totalSpend = state.repairs.reduce((sum, repair) => sum + Number(repair.cost || 0), 0);
  const expiring = state.assets.filter((asset) => daysUntil(asset.warranty) < 365).length;
  const missing = state.assets.filter((asset) => !asset.serial || !asset.model).length;
  return `
    <div class="section-title">
      <div>
        <h2>Home history dashboard</h2>
        <p>Track the proof trail behind every appliance, repair, warranty, photo, and contractor.</p>
      </div>
      <button class="primary-button" data-view="report">${icons.print} Export Home History PDF</button>
    </div>
    <div class="metric-row">
      ${metric("Assets tracked", state.assets.length, "Appliances, systems, finishes")}
      ${metric("Repair spend", currency(totalSpend), "Across service records")}
      ${metric("Warranties soon", expiring, "Due within 12 months")}
      ${metric("Data gaps", missing, "Missing model or serial")}
    </div>
    <div class="split">
      <section class="panel">
        <div class="panel-head">
          <h3>Repair timeline</h3>
          <button class="text-button" data-view="repairs">View all</button>
        </div>
        <div class="timeline">
          ${state.repairs.slice().sort((a, b) => b.date.localeCompare(a.date)).map(repairTimelineItem).join("")}
        </div>
      </section>
      <section class="panel active-asset">
        <div class="panel-head">
          <h3>Selected asset</h3>
          <button class="text-button" data-view="assets">Edit assets</button>
        </div>
        ${assetDetail(activeAsset)}
      </section>
    </div>
    <section class="panel">
      <div class="panel-head">
        <h3>Warranty and model table</h3>
        <button class="text-button" data-view="documents">Documents</button>
      </div>
      ${assetTable(filteredAssets())}
    </section>
  `;
}

function metric(label, value, note) {
  return `
    <article class="metric">
      <span>${label}</span>
      <strong>${value}</strong>
      <p>${note}</p>
    </article>
  `;
}

function repairTimelineItem(repair) {
  const asset = byId(state.assets, repair.assetId);
  const contact = byId(state.contacts, repair.contractorId);
  return `
    <article class="timeline-item">
      <time>${dateLabel(repair.date)}</time>
      <div>
        <strong>${escapeHtml(repair.title)}</strong>
        <p>${escapeHtml(asset?.name || "Unlinked asset")} · ${escapeHtml(contact?.name || "No contractor")} · ${currency(repair.cost)}</p>
      </div>
      <span class="status ${repair.status === "Done" ? "good" : "warn"}">${repair.status}</span>
    </article>
  `;
}

function assetDetail(asset) {
  if (!asset) return `<div class="empty">No asset selected.</div>`;
  const docs = state.documents.filter((doc) => doc.linkedId === asset.id);
  return `
    <div class="asset-detail-card">
      <div class="asset-badge">${asset.room}</div>
      <h3>${escapeHtml(asset.name)}</h3>
      <dl>
        <div><dt>Brand</dt><dd>${escapeHtml(asset.brand)}</dd></div>
        <div><dt>Model</dt><dd>${escapeHtml(asset.model || "Missing")}</dd></div>
        <div><dt>Serial</dt><dd>${escapeHtml(asset.serial || "Missing")}</dd></div>
        <div><dt>Warranty</dt><dd><span class="status ${warrantyTone(asset)}">${dateLabel(asset.warranty)}</span></dd></div>
      </dl>
      <p>${escapeHtml(asset.notes)}</p>
      <div class="thumb-row">${docs.map(documentThumb).join("") || `<span class="muted">No linked documents yet.</span>`}</div>
    </div>
  `;
}

function assetTable(assets) {
  return `
    <div class="table-wrap">
      <table>
        <thead>
          <tr><th>Asset</th><th>Room</th><th>Model</th><th>Warranty</th><th>Status</th></tr>
        </thead>
        <tbody>
          ${assets.map(asset => `
            <tr data-select-asset="${asset.id}" class="${state.selectedAssetId === asset.id ? "selected" : ""}">
              <td><strong>${escapeHtml(asset.name)}</strong><span>${escapeHtml(asset.brand)}</span></td>
              <td>${escapeHtml(asset.room)}</td>
              <td>${escapeHtml(asset.model || "Missing")}</td>
              <td><span class="status ${warrantyTone(asset)}">${dateLabel(asset.warranty)}</span></td>
              <td>${escapeHtml(asset.status)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>
    </div>
  `;
}

function assetsView() {
  return `
    <div class="section-title">
      <div><h2>Assets and appliances</h2><p>Model numbers, serials, rooms, warranty dates, and notes.</p></div>
    </div>
    <section class="panel form-panel">
      ${assetForm()}
    </section>
    <section class="panel">
      <div class="panel-head"><h3>Tracked assets</h3><span>${filteredAssets().length} shown</span></div>
      ${assetTable(filteredAssets())}
    </section>
  `;
}

function repairsView() {
  return `
    <div class="section-title">
      <div><h2>Repairs and service events</h2><p>Link each repair to the exact asset, contractor, cost, notes, and files.</p></div>
    </div>
    <section class="panel form-panel">
      ${repairForm()}
    </section>
    <div class="repair-grid">
      ${filteredRepairs().map(repairCard).join("")}
    </div>
  `;
}

function documentsView() {
  return `
    <div class="section-title">
      <div><h2>Documents and photos</h2><p>Attach warranties, receipts, manuals, invoices, and construction photos locally.</p></div>
    </div>
    <section class="panel form-panel">
      ${documentForm()}
    </section>
    <div class="document-grid">
      ${state.documents.filter(matchesQuery).map(documentCard).join("")}
    </div>
  `;
}

function contactsView() {
  return `
    <div class="section-title">
      <div><h2>Contractor directory</h2><p>Keep service providers linked to the work they performed.</p></div>
    </div>
    <section class="panel form-panel">
      ${contactForm()}
    </section>
    <section class="panel">
      ${state.contacts.filter(matchesQuery).map(contactCard).join("")}
    </section>
  `;
}

function reportBuilder() {
  return `
    <div class="section-title">
      <div><h2>Home History PDF</h2><p>Review the report, then print or save as PDF from the browser print dialog.</p></div>
      <button class="primary-button" data-action="print-report">${icons.print} Print or save PDF</button>
    </div>
    <section class="panel report-live">
      ${fullReport()}
    </section>
  `;
}

function assetForm() {
  return `
    <form data-form="asset" class="form-grid">
      <label>Name<input name="name" required placeholder="Water heater" /></label>
      <label>Room<input name="room" required placeholder="Utility Room" /></label>
      <label>Brand<input name="brand" placeholder="AeroTherm" /></label>
      <label>Model<input name="model" placeholder="ATX-3100" /></label>
      <label>Serial<input name="serial" placeholder="Serial number" /></label>
      <label>Warranty expiry<input name="warranty" type="date" /></label>
      <label class="wide">Notes<textarea name="notes" placeholder="Filter size, paint color, service memo, or warranty detail"></textarea></label>
      <button class="primary-button" type="submit">${icons.plus} Add asset</button>
    </form>
  `;
}

function repairForm() {
  return `
    <form data-form="repair" class="form-grid">
      <label>Title<input name="title" required placeholder="Water heater inspection" /></label>
      <label>Asset<select name="assetId">${state.assets.map(a => `<option value="${a.id}">${escapeHtml(a.name)}</option>`).join("")}</select></label>
      <label>Contractor<select name="contractorId">${state.contacts.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("")}</select></label>
      <label>Date<input name="date" type="date" required /></label>
      <label>Cost<input name="cost" type="number" min="0" step="1" placeholder="0" /></label>
      <label>Status<select name="status"><option>Done</option><option>Follow-up</option><option>Scheduled</option></select></label>
      <label class="wide">Notes<textarea name="notes" placeholder="What happened, parts used, follow-up date, or warranty claim detail"></textarea></label>
      <button class="primary-button" type="submit">${icons.plus} Add repair</button>
    </form>
  `;
}

function documentForm() {
  return `
    <form data-form="document" class="form-grid">
      <label>Title<input name="title" required placeholder="Water heater warranty" /></label>
      <label>Kind<select name="kind"><option>Warranty</option><option>Receipt</option><option>Manual</option><option>Photo</option><option>Invoice</option></select></label>
      <label>Linked item<select name="linkedId">
        ${state.assets.map(a => `<option value="${a.id}">Asset: ${escapeHtml(a.name)}</option>`).join("")}
        ${state.repairs.map(r => `<option value="${r.id}">Repair: ${escapeHtml(r.title)}</option>`).join("")}
      </select></label>
      <label>Date<input name="date" type="date" /></label>
      <label class="wide">Local file<input name="file" type="file" accept="image/*,.pdf" /></label>
      <button class="primary-button" type="submit">${icons.plus} Add document</button>
    </form>
  `;
}

function contactForm() {
  return `
    <form data-form="contact" class="form-grid">
      <label>Name<input name="name" required placeholder="Company or person" /></label>
      <label>Trade<input name="trade" placeholder="HVAC, plumbing, tile..." /></label>
      <label>Phone<input name="phone" placeholder="(555) 012-3456" /></label>
      <label>Email<input name="email" type="email" placeholder="service@example.com" /></label>
      <label class="wide">Notes<textarea name="notes" placeholder="Who to ask for, service quality, warranty terms"></textarea></label>
      <button class="primary-button" type="submit">${icons.plus} Add contact</button>
    </form>
  `;
}

function repairCard(repair) {
  const asset = byId(state.assets, repair.assetId);
  const contact = byId(state.contacts, repair.contractorId);
  const docs = state.documents.filter((doc) => doc.linkedId === repair.id);
  return `
    <article class="panel repair-card">
      <div class="panel-head">
        <span class="status ${repair.status === "Done" ? "good" : "warn"}">${repair.status}</span>
        <time>${dateLabel(repair.date)}</time>
      </div>
      <h3>${escapeHtml(repair.title)}</h3>
      <p>${escapeHtml(repair.notes)}</p>
      <dl>
        <div><dt>Asset</dt><dd>${escapeHtml(asset?.name || "Unlinked")}</dd></div>
        <div><dt>Contractor</dt><dd>${escapeHtml(contact?.name || "None")}</dd></div>
        <div><dt>Cost</dt><dd>${currency(repair.cost)}</dd></div>
      </dl>
      <div class="thumb-row">${docs.map(documentThumb).join("") || `<span class="muted">No linked documents.</span>`}</div>
    </article>
  `;
}

function documentThumb(doc) {
  return `<img src="${doc.dataUrl}" alt="${escapeHtml(doc.title)}" title="${escapeHtml(doc.filename)}" />`;
}

function documentCard(doc) {
  const linked = byId(state.assets, doc.linkedId) || byId(state.repairs, doc.linkedId);
  return `
    <article class="document-card">
      <img src="${doc.dataUrl}" alt="${escapeHtml(doc.title)} preview" />
      <div>
        <span>${escapeHtml(doc.kind)}</span>
        <strong>${escapeHtml(doc.title)}</strong>
        <p>${escapeHtml(linked?.name || linked?.title || "Unlinked")} · ${dateLabel(doc.date)}</p>
      </div>
    </article>
  `;
}

function contactCard(contact) {
  const linkedRepairs = state.repairs.filter((repair) => repair.contractorId === contact.id);
  return `
    <article class="contact-row">
      <div>
        <strong>${escapeHtml(contact.name)}</strong>
        <span>${escapeHtml(contact.trade)}</span>
      </div>
      <div>${escapeHtml(contact.phone)}</div>
      <div>${escapeHtml(contact.email)}</div>
      <div>${linkedRepairs.length} linked events</div>
    </article>
  `;
}

function reportPreview(activeAsset) {
  return `
    <div class="report-card">
      <div class="report-paper">
        <span class="paper-kicker">Home History Report</span>
        <h2>${escapeHtml(state.home.name)}</h2>
        <p>${state.assets.length} assets · ${state.repairs.length} repair events · ${state.documents.length} files</p>
        <div class="mini-table">
          ${state.assets.slice(0, 3).map((asset) => `<div><span>${escapeHtml(asset.name)}</span><strong>${escapeHtml(asset.model || "Missing")}</strong></div>`).join("")}
        </div>
        <div class="mini-photo-row">${state.documents.slice(0, 3).map(documentThumb).join("")}</div>
      </div>
      <button class="primary-button wide-button" data-action="print-report">${icons.print} Print or save PDF</button>
      <button class="secondary-button wide-button" data-action="download-report-html">${icons.export} Download report HTML</button>
      <div class="report-note">
        <strong>Next report focus</strong>
        <p>${escapeHtml(activeAsset?.name || "Selected asset")} with warranties, linked service notes, photos, and contractor details.</p>
      </div>
    </div>
  `;
}

function fullReport() {
  const sortedRepairs = state.repairs.slice().sort((a, b) => b.date.localeCompare(a.date));
  return `
    <article class="report-document">
      <header>
        <p>Home History Report</p>
        <h1>${escapeHtml(state.home.name)}</h1>
        <span>Generated June 2, 2026 · ${escapeHtml(state.home.privacy)}</span>
      </header>
      <section>
        <h2>Property summary</h2>
        <div class="report-summary">
          <div><strong>${escapeHtml(state.home.alias)}</strong><span>Home profile</span></div>
          <div><strong>${escapeHtml(state.home.yearBuilt)}</strong><span>Year built</span></div>
          <div><strong>${state.assets.length}</strong><span>Assets tracked</span></div>
          <div><strong>${state.repairs.length}</strong><span>Service events</span></div>
        </div>
      </section>
      <section>
        <h2>Appliance and asset ledger</h2>
        <table>
          <thead><tr><th>Asset</th><th>Room</th><th>Model</th><th>Serial</th><th>Warranty</th></tr></thead>
          <tbody>${state.assets.map(asset => `<tr><td>${escapeHtml(asset.name)}</td><td>${escapeHtml(asset.room)}</td><td>${escapeHtml(asset.model || "Missing")}</td><td>${escapeHtml(asset.serial || "Missing")}</td><td>${dateLabel(asset.warranty)}</td></tr>`).join("")}</tbody>
        </table>
      </section>
      <section>
        <h2>Repair and service timeline</h2>
        ${sortedRepairs.map((repair) => {
          const asset = byId(state.assets, repair.assetId);
          const contact = byId(state.contacts, repair.contractorId);
          return `<div class="report-event"><time>${dateLabel(repair.date)}</time><strong>${escapeHtml(repair.title)}</strong><p>${escapeHtml(asset?.name || "Unlinked")} · ${escapeHtml(contact?.name || "No contractor")} · ${currency(repair.cost)}</p><p>${escapeHtml(repair.notes)}</p></div>`;
        }).join("")}
      </section>
      <section>
        <h2>Contractor directory</h2>
        ${state.contacts.map(contact => `<div class="report-contact"><strong>${escapeHtml(contact.name)}</strong><span>${escapeHtml(contact.trade)} · ${escapeHtml(contact.phone)} · ${escapeHtml(contact.email)}</span><p>${escapeHtml(contact.notes)}</p></div>`).join("")}
      </section>
      <section>
        <h2>Document and photo appendix</h2>
        <div class="report-photos">${state.documents.map(doc => `<figure><img src="${doc.dataUrl}" alt="${escapeHtml(doc.title)}"/><figcaption>${escapeHtml(doc.title)} · ${escapeHtml(doc.kind)}</figcaption></figure>`).join("")}</div>
      </section>
    </article>
  `;
}

function bindEvents(root) {
  root.querySelectorAll("[data-view]").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeView = button.dataset.view;
      render();
    });
  });
  root.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      state.filter = button.dataset.filter;
      render();
    });
  });
  root.querySelector('[data-action="search"]')?.addEventListener("input", (event) => {
    state.query = event.target.value;
    render();
  });
  root.querySelectorAll("[data-select-asset]").forEach((row) => {
    row.addEventListener("click", () => {
      state.selectedAssetId = row.dataset.selectAsset;
      state.activeView = "dashboard";
      render();
    });
  });
  root.querySelector('[data-form="asset"]')?.addEventListener("submit", addAsset);
  root.querySelector('[data-form="repair"]')?.addEventListener("submit", addRepair);
  root.querySelector('[data-form="document"]')?.addEventListener("submit", addDocument);
  root.querySelector('[data-form="contact"]')?.addEventListener("submit", addContact);
  root.querySelectorAll('[data-action="print-report"]').forEach((button) => button.addEventListener("click", () => window.print()));
  root.querySelector('[data-action="export-json"]')?.addEventListener("click", exportJson);
  root.querySelector('[data-action="download-report-html"]')?.addEventListener("click", downloadReportHtml);
  root.querySelector('[data-action="import-json"]')?.addEventListener("change", importJson);
  root.querySelector('[data-action="reset-demo"]')?.addEventListener("click", () => {
    if (confirm("Reset local data to the demo home?")) {
      localStorage.removeItem(STORAGE_KEY);
      state = seedState();
      render();
    }
  });
}

function addAsset(event) {
  event.preventDefault();
  const data = formData(event.target);
  const asset = {
    id: makeId("asset"),
    name: data.name,
    category: "Asset",
    room: data.room,
    system: "General",
    brand: data.brand,
    model: data.model,
    serial: data.serial,
    installed: "",
    warranty: data.warranty,
    status: data.model && data.serial ? "Healthy" : "Watch",
    notes: data.notes
  };
  state.assets.unshift(asset);
  state.selectedAssetId = asset.id;
  saveState();
  render();
}

function addRepair(event) {
  event.preventDefault();
  const data = formData(event.target);
  state.repairs.unshift({
    id: makeId("repair"),
    assetId: data.assetId,
    title: data.title,
    type: "Repair",
    date: data.date,
    cost: Number(data.cost || 0),
    status: data.status,
    contractorId: data.contractorId,
    notes: data.notes
  });
  saveState();
  render();
}

async function addDocument(event) {
  event.preventDefault();
  const data = formData(event.target);
  const file = event.target.elements.file.files[0];
  const dataUrl = file ? await fileToDataUrl(file) : image(data.kind, "#e2e8f0", "#f8fafc", "#ffffff");
  state.documents.unshift({
    id: makeId("doc"),
    title: data.title,
    kind: data.kind,
    linkedId: data.linkedId,
    date: data.date,
    filename: file?.name || `${data.title.toLowerCase().replace(/\s+/g, "-")}.local`,
    dataUrl
  });
  saveState();
  render();
}

function addContact(event) {
  event.preventDefault();
  const data = formData(event.target);
  state.contacts.unshift({
    id: makeId("contact"),
    name: data.name,
    trade: data.trade,
    phone: data.phone,
    email: data.email,
    notes: data.notes
  });
  saveState();
  render();
}

function formData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function exportJson() {
  const blob = new Blob([JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2)], { type: "application/json" });
  downloadBlob(blob, "home-memory-ledger-backup.json");
}

function downloadReportHtml() {
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>Home History Report</title><link rel="stylesheet" href="./src/styles.css"></head><body>${fullReport()}</body></html>`;
  downloadBlob(new Blob([html], { type: "text/html" }), "home-history-report.html");
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

function importJson(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(reader.result);
      state = { ...seedState(), ...parsed, activeView: "dashboard", query: "", filter: "all" };
      saveState();
      render();
    } catch (error) {
      alert("Unable to import this JSON backup.");
    }
  };
  reader.readAsText(file);
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function render() {
  const root = document.getElementById("app");
  root.innerHTML = appShell();
  bindEvents(root);
}

render();
