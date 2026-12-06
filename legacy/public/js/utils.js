// ── InvoiceFlow Utilities ──────────────────────────────────────────────────

// ── Currency formatter ─────────────────────────────────────────────────────
function fmtCurrency(val) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(Number(val) || 0);
}

// ── Date formatter ─────────────────────────────────────────────────────────
function fmtDate(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

// ── Status badge HTML ──────────────────────────────────────────────────────
function statusBadge(status = "") {
  const map = {
    paid:       "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
    pending:    "bg-amber-500/15 text-amber-400 border border-amber-500/30",
    overdue:    "bg-rose-500/15 text-rose-400 border border-rose-500/30",
    draft:      "bg-zinc-800 text-zinc-300 border border-zinc-700/60",
    cancelled:  "bg-red-500/15 text-red-400 border border-red-500/30",
  };
  const cls = map[status?.toLowerCase()] || map.draft;
  return `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${cls}">${status || "draft"}</span>`;
}

// ── Toast notification ─────────────────────────────────────────────────────
function showToast(msg, type = "success") {
  const colors = {
    success: "from-emerald-600 to-emerald-500 border-emerald-400/30",
    error:   "from-rose-600 to-rose-500 border-rose-400/30",
    info:    "from-zinc-800 to-zinc-900 border-zinc-700/80"
  };
  const icons = { success: "✓", error: "✕", info: "ℹ" };
  const el = document.createElement("div");
  el.className = `fixed top-5 right-5 z-[9999] flex items-center gap-3 px-5 py-3.5 rounded-xl text-white text-sm font-medium shadow-2xl border bg-gradient-to-r ${colors[type] || colors.info} transform translate-x-full transition-transform duration-300`;
  el.innerHTML = `<span class="text-base font-bold">${icons[type]}</span><span>${msg}</span>`;
  document.body.appendChild(el);
  requestAnimationFrame(() => { el.style.transform = "translateX(0)"; });
  setTimeout(() => {
    el.style.transform = "translateX(130%)";
    setTimeout(() => el.remove(), 350);
  }, 3200);
}

// ── Modal helpers ──────────────────────────────────────────────────────────
function openModal(id)  { document.getElementById(id)?.classList.remove("hidden"); }
function closeModal(id) { document.getElementById(id)?.classList.add("hidden"); }

// ── Skeleton row ──────────────────────────────────────────────────────────
function skeletonRows(cols = 5, rows = 4) {
  return Array.from({ length: rows }, () =>
    `<tr>${Array.from({ length: cols }, () =>
      `<td class="px-6 py-4"><div class="h-4 bg-zinc-800/80 rounded-md animate-pulse w-3/4"></div></td>`
    ).join("")}</tr>`
  ).join("");
}

// ── Confirm dialog ─────────────────────────────────────────────────────────
function confirmDelete(msg = "Are you sure you want to delete this?") {
  return new Promise(resolve => {
    const overlay = document.createElement("div");
    overlay.className = "fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm";
    overlay.innerHTML = `
      <div class="bg-[#121215] border border-zinc-800 rounded-2xl p-7 max-w-sm w-full mx-4 shadow-2xl shadow-black transform transition-all">
        <div class="flex items-center gap-4 mb-5">
          <div class="w-12 h-12 rounded-full bg-rose-500/15 border border-rose-500/20 flex items-center justify-center text-rose-400 text-2xl">⚠</div>
          <div>
            <h3 class="text-white font-bold text-lg">Confirm Delete</h3>
            <p class="text-zinc-400 text-sm mt-0.5">${msg}</p>
          </div>
        </div>
        <div class="flex gap-3 justify-end">
          <button id="cd-cancel" class="px-5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium transition-colors cursor-pointer">Cancel</button>
          <button id="cd-confirm" class="px-5 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-sm font-semibold transition-colors cursor-pointer">Delete</button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
    overlay.querySelector("#cd-cancel").onclick  = () => { overlay.remove(); resolve(false); };
    overlay.querySelector("#cd-confirm").onclick = () => { overlay.remove(); resolve(true); };
  });
}

// ── Generate & download invoice PDF ───────────────────────────────────────
function downloadInvoicePdf(invoice) {
  const btn = document.getElementById("dl-label");
  if (btn) btn.textContent = "Preparing…";

  const co   = invoice.Company || {};
  const cust = invoice.Customer || {};
  const items = invoice.InvoiceItems || [];

  const rows = items.length
    ? items.map((it, i) => `
      <tr style="border-bottom:1px solid #e4e4e7;">
        <td style="padding:10px 12px;color:#71717a;">${i + 1}</td>
        <td style="padding:10px 12px;color:#09090b;font-weight:600;">${it.name || "—"}</td>
        <td style="padding:10px 12px;color:#52525b;">${it.description || "—"}</td>
        <td style="padding:10px 12px;color:#52525b;text-align:center;">${it.quantity}</td>
        <td style="padding:10px 12px;color:#52525b;text-align:right;">${fmtCurrency(it.unitPrice)}</td>
        <td style="padding:10px 12px;color:#09090b;font-weight:700;text-align:right;">${fmtCurrency(it.total)}</td>
      </tr>`).join("")
    : `<tr><td colspan="6" style="padding:16px;text-align:center;color:#a1a1aa;">No line items.</td></tr>`;

  const html = `
    <div style="width:100%;max-width:720px;margin:0 auto;padding:40px;background:#ffffff;color:#09090b;font-family:'Plus Jakarta Sans',Inter,-apple-system,sans-serif;font-size:13px;line-height:1.5;">
      <table style="width:100%;border-collapse:collapse;">
        <tr>
          <td style="vertical-align:top;">
            <p style="font-size:24px;font-weight:800;color:#09090b;margin:0 0 6px;letter-spacing:-0.5px;">${co.name || "InvoiceFlow"}</p>
            <p style="margin:0;color:#52525b;">${co.address || ""}</p>
            <p style="margin:0;color:#52525b;">${co.email || ""}</p>
            <p style="margin:0;color:#52525b;">${co.phone || ""}</p>
            ${co.taxNumber ? `<p style="margin:0;color:#71717a;">Tax: ${co.taxNumber}</p>` : ""}
          </td>
          <td style="vertical-align:top;text-align:right;">
            <p style="font-size:28px;font-weight:800;margin:0 0 8px;color:#09090b;letter-spacing:-0.5px;">INVOICE</p>
            <p style="margin:0;color:#18181b;font-weight:600;">${invoice.invoiceNumber || "INV-" + invoice.id}</p>
            <p style="margin:2px 0 0;color:#71717a;">Issue: ${fmtDate(invoice.issueDate)}</p>
            <p style="margin:2px 0 0;color:#71717a;">Due: ${fmtDate(invoice.dueDate)}</p>
          </td>
        </tr>
      </table>
      <hr style="border:none;border-top:2px solid #09090b;margin:28px 0 24px;">
      <table style="width:100%;border-collapse:collapse;margin-bottom:24px;">
        <tr>
          <td style="vertical-align:top;width:50%;">
            <p style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#71717a;margin:0 0 6px;">Billed To</p>
            <p style="margin:0;font-weight:700;font-size:15px;color:#09090b;">${cust.name || "—"}</p>
            <p style="margin:2px 0 0;color:#52525b;">${cust.address || ""}</p>
            <p style="margin:2px 0 0;color:#52525b;">${cust.email || ""}</p>
            <p style="margin:2px 0 0;color:#52525b;">${cust.phone || ""}</p>
          </td>
          <td style="vertical-align:top;text-align:right;">
            <p style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:#71717a;margin:0 0 6px;">Status</p>
            <p style="margin:0;font-weight:700;color:#09090b;text-transform:uppercase;letter-spacing:0.5px;">${invoice.status || "draft"}</p>
          </td>
        </tr>
      </table>
      <table style="width:100%;border-collapse:collapse;border:1px solid #e4e4e7;border-radius:8px;overflow:hidden;">
        <thead>
          <tr style="background:#09090b;color:#ffffff;">
            <th style="padding:10px 12px;text-align:left;font-weight:600;font-size:11px;letter-spacing:0.5px;">#</th>
            <th style="padding:10px 12px;text-align:left;font-weight:600;font-size:11px;letter-spacing:0.5px;">ITEM</th>
            <th style="padding:10px 12px;text-align:left;font-weight:600;font-size:11px;letter-spacing:0.5px;">DESCRIPTION</th>
            <th style="padding:10px 12px;text-align:center;font-weight:600;font-size:11px;letter-spacing:0.5px;">QTY</th>
            <th style="padding:10px 12px;text-align:right;font-weight:600;font-size:11px;letter-spacing:0.5px;">UNIT PRICE</th>
            <th style="padding:10px 12px;text-align:right;font-weight:600;font-size:11px;letter-spacing:0.5px;">TOTAL</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <table style="width:100%;border-collapse:collapse;margin-top:20px;">
        <tr>
          <td style="width:60%;"></td>
          <td style="width:40%;">
            <table style="width:100%;border-collapse:collapse;font-size:13px;">
              <tr><td style="padding:6px 12px;color:#71717a;">Subtotal</td><td style="padding:6px 12px;text-align:right;color:#09090b;font-weight:500;">${fmtCurrency(invoice.subtotal)}</td></tr>
              <tr><td style="padding:6px 12px;color:#71717a;">Tax</td><td style="padding:6px 12px;text-align:right;color:#09090b;font-weight:500;">${fmtCurrency(invoice.tax)}</td></tr>
              <tr>
                <td style="padding:12px;color:#09090b;font-weight:800;font-size:16px;border-top:2px solid #09090b;">Total</td>
                <td style="padding:12px;text-align:right;color:#09090b;font-weight:800;font-size:16px;border-top:2px solid #09090b;">${fmtCurrency(invoice.total)}</td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </div>`;

  const el = document.createElement("div");
  el.style.position = "fixed";
  el.style.left = "-9999px";
  el.style.top = "0";
  el.style.background = "#ffffff";
  el.innerHTML = html;
  document.body.appendChild(el);

  return html2pdf().set({
    margin: [10, 10, 10, 10],
    filename: `${(invoice.invoiceNumber || "invoice-" + invoice.id)}.pdf`,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true, backgroundColor: "#ffffff" },
    jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
  }).from(el).save()
    .then(() => { showToast("Invoice PDF downloaded!", "success"); })
    .catch(err => { showToast("PDF generation failed: " + err.message, "error"); })
    .finally(() => {
      el.remove();
      if (btn) btn.textContent = "Download PDF";
    });
}

// ── Sidebar active link ────────────────────────────────────────────────────
function highlightNav() {
  const page = location.pathname.split("/").pop() || "index.html";
  document.querySelectorAll("[data-nav]").forEach(a => {
    if (a.dataset.nav === page) {
      a.classList.add("bg-zinc-800/90", "text-white", "border-l-2", "border-white");
      a.classList.remove("text-zinc-400", "text-slate-400");
      const icon = a.querySelector("svg");
      if (icon) {
        icon.classList.remove("text-zinc-400");
        icon.classList.add("text-white");
      }
    }
  });
}

// ── Render user name in nav ────────────────────────────────────────────────
function initNav() {
  highlightNav();
  const el = document.getElementById("nav-user-name");
  if (el) el.textContent = API.getUserName();
  document.getElementById("logout-btn")?.addEventListener("click", () => API.logout());
}

window.fmtCurrency = fmtCurrency;
window.fmtDate     = fmtDate;
window.statusBadge = statusBadge;
window.showToast   = showToast;
window.openModal   = openModal;
window.closeModal  = closeModal;
window.skeletonRows = skeletonRows;
window.confirmDelete = confirmDelete;
window.downloadInvoicePdf = downloadInvoicePdf;
window.initNav     = initNav;
