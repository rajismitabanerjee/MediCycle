let toastTimer;
let pendingItems = [];

const state = {
  activePanel: "dashboard",
  donors: [],
  medicines: [],
  recipients: [],
  items: [],
  distributions: [],
  logs: [],
};

const ICONS = {
  userPlus: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><line x1="19" y1="8" x2="19" y2="14"></line><line x1="22" y1="11" x2="16" y2="11"></line></svg>`,
  users: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M22 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`,
  user: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`,
  pill: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"></path><path d="m8.5 8.5 7 7"></path></svg>`,
  box: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"></path><path d="m3.3 7 8.7 5 8.7-5"></path><path d="M12 22V12"></path></svg>`,
  layers: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"></polygon><polyline points="2 17 12 22 22 17"></polyline><polyline points="2 12 12 17 22 12"></polyline></svg>`,
  truck: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"></path><path d="M15 18H9"></path><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"></path><circle cx="17" cy="18" r="2"></circle><circle cx="7" cy="18" r="2"></circle></svg>`,
  download: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>`,
  alert: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
  alertLg: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>`,
  clipboard: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path><path d="M12 11h4"></path><path d="M12 16h4"></path><path d="M8 11h.01"></path><path d="M8 16h.01"></path></svg>`,
  plus: `<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`,
  edit: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>`,
  trash: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`,
  search: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`,
  check: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
  checkCircle: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>`,
  refresh: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"></path><path d="M21 3v5h-5"></path><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"></path><path d="M8 16H3v5"></path></svg>`,
  info: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>`,
  activity: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>`,
  x: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>`,
  send: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>`,
  circleAlert: `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>`,
  plusCircle: `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="16"></line><line x1="8" y1="12" x2="16" y2="12"></line></svg>`,
};

async function api(path, opts = {}) {
  const headers = {
    ...(opts.body ? { "Content-Type": "application/json" } : {}),
    ...(opts.headers || {}),
  };
  const res = await fetch(path, { ...opts, headers });
  let data = {};

  try {
    data = await res.json();
  } catch {
    data = {};
  }

  if (!res.ok) {
    const message = data && typeof data.error === "string"
      ? data.error
      : `HTTP ${res.status}`;
    throw new Error(message);
  }

  return data;
}

function toast(msg, kind = "success") {
  const element = document.getElementById("toast");
  element.innerHTML = `${kind === "success" ? ICONS.check : ICONS.circleAlert}<span>${esc(msg)}</span>`;
  element.className = `show ${kind}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    element.className = "";
  }, 3500);
}

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function tableHTML(rows, cols, actionsFn, emptyText = "No records found.") {
  if (!Array.isArray(rows) || rows.length === 0) {
    return `<p class="empty-msg">${esc(emptyText)}</p>`;
  }

  const headings = cols.map((column) => `<th>${esc(column.label)}</th>`).join("");
  const actionHeading = actionsFn ? "<th>Actions</th>" : "";
  const body = rows.map((row) => {
    const cells = cols.map((column) => {
      const value = row == null ? "" : row[column.key];
      const content = typeof column.fmt === "function"
        ? column.fmt(value, row)
        : esc(value);
      const cls = column.className ? ` class="${esc(column.className)}"` : "";
      return `<td${cls}>${content ?? ""}</td>`;
    }).join("");
    const actions = actionsFn
      ? `<td class="actions">${actionsFn(row) || ""}</td>`
      : "";
    return `<tr>${cells}${actions}</tr>`;
  }).join("");

  return `<div class="table-wrap"><table><thead><tr>${headings}${actionHeading}</tr></thead><tbody>${body}</tbody></table></div>`;
}

function badgeHTML(text, className, withDot = false) {
  const dot = withDot ? '<span class="badge-dot" aria-hidden="true"></span>' : "";
  return `<span class="badge ${esc(className)}">${dot}${esc(text)}</span>`;
}

function setHeadingPill(id, text, visible = true) {
  const el = document.getElementById(id);
  if (!el) {
    return;
  }
  el.textContent = text;
  el.hidden = !visible;
}

function setAlertsDot(count) {
  const dot = document.getElementById("nav-alerts-dot");
  if (dot) {
    dot.hidden = !(Number(count) > 0);
  }
}

function typeBadge(value) {
  const map = {
    "Individual": "badge-sky",
    "Hospital": "badge-indigo",
    "Pharmacy": "badge-teal",
    "NGO": "badge-amber",
    "Company": "badge-purple",
    "Patient": "badge-sky",
    "Clinic": "badge-blue",
    "Old Age Home": "badge-purple",
    "Shelter": "badge-orange",
  };
  return badgeHTML(value || "—", map[value] || "badge-neutral");
}

function dosageBadge(value) {
  const map = {
    "Tablet": "badge-blue",
    "Capsule": "badge-indigo",
    "Syrup": "badge-teal",
    "Injection": "badge-purple",
    "Ointment": "badge-amber",
    "Drops": "badge-sky",
    "Inhaler": "badge-orange",
  };
  return badgeHTML(value || "—", map[value] || "badge-neutral");
}

function donationStatusBadge(value) {
  const text = String(value || "");
  if (/complete|received|verified|active/i.test(text)) {
    return badgeHTML(text, "badge-success", true);
  }
  if (/pending|partial/i.test(text)) {
    return badgeHTML(text, "badge-amber", true);
  }
  if (/cancel|reject|expire/i.test(text)) {
    return badgeHTML(text, "badge-danger", true);
  }
  return badgeHTML(text || "—", "badge-neutral");
}

function logActionBadge(value) {
  const text = String(value || "");
  if (/donat|add|insert|in/i.test(text)) {
    return badgeHTML(text, "badge-success", true);
  }
  if (/distribut|out|update/i.test(text)) {
    return badgeHTML(text, "badge-blue", true);
  }
  if (/expir|alert|warn|low/i.test(text)) {
    return badgeHTML(text, "badge-amber", true);
  }
  if (/delet|remov/i.test(text)) {
    return badgeHTML(text, "badge-danger", true);
  }
  return badgeHTML(text || "—", "badge-neutral");
}

function daysUntilBadge(dateStr) {
  const iso = fmtDate(dateStr);
  if (!iso) {
    return "";
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = iso.split("-").map(Number);
  const target = new Date(y, m - 1, d);
  const diffDays = Math.round((target - today) / 86400000);
  if (!Number.isFinite(diffDays)) {
    return "";
  }
  if (diffDays <= 0) {
    return badgeHTML("Expires today", "badge-danger", true);
  }
  const cls = diffDays <= 7 ? "badge-danger" : "badge-amber";
  return badgeHTML(`${diffDays} day${diffDays === 1 ? "" : "s"} left`, cls, true);
}

function todayISO() {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function tomorrowISO() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function requireText(value, fieldName) {
  if (!String(value ?? "").trim()) {
    throw new Error(`${fieldName} is required.`);
  }
  return true;
}

function requireDigits(value, min, max, fieldName) {
  const pattern = new RegExp(`^\\d{${min},${max}}$`);
  if (!pattern.test(String(value ?? "").trim())) {
    throw new Error(`${fieldName} must contain ${min}–${max} digits.`);
  }
  return true;
}

function requireInt(value, fieldName, minValue) {
  const text = String(value ?? "").trim();
  if (!/^\d+$/.test(text) || !Number.isSafeInteger(Number(text)) || Number(text) < minValue) {
    throw new Error(`${fieldName} must be an integer of at least ${minValue}.`);
  }
  return true;
}

function requireDate(value, fieldName) {
  const text = String(value ?? "").trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!match) {
    throw new Error(`${fieldName} must be a valid date.`);
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);

  if (
    month < 1
    || month > 12
    || day < 1
    || date.getFullYear() !== year
    || date.getMonth() !== month - 1
    || date.getDate() !== day
  ) {
    throw new Error(`${fieldName} must be a valid date.`);
  }
  return true;
}

function requireFutureDate(value, fieldName) {
  requireDate(value, fieldName);
  if (String(value) <= todayISO()) {
    throw new Error(`${fieldName} must be after today.`);
  }
  return true;
}

function optionalEmail(value) {
  const email = String(value ?? "").trim();
  if (!email) {
    return true;
  }
  const at = email.indexOf("@");
  if (at <= 0 || at !== email.lastIndexOf("@") || email.indexOf(".", at + 1) <= at + 1 || email.endsWith(".")) {
    throw new Error("Email must be valid.");
  }
  return true;
}

function validateDonorForm(data) {
  requireText(data.donor_name, "Name");
  requireDigits(data.contact_no, 10, 15, "Contact");
  optionalEmail(data.email);
  return true;
}

function validateMedicineForm(data) {
  requireText(data.medicine_name, "Name");
  requireText(data.category, "Category");
  return true;
}

function validateRecipientForm(data) {
  requireText(data.recipient_name, "Name");
  requireDigits(data.contact_no, 10, 15, "Contact");
  return true;
}

function fmtDate(value) {
  return value ? String(value).slice(0, 10) : "";
}

function fmtDateTime(value) {
  return value ? String(value).slice(0, 16).replace("T", " ") : "";
}

function optionHTML(value, label, selectedValue) {
  const selected = String(value) === String(selectedValue) ? " selected" : "";
  return `<option value="${esc(value)}"${selected}>${esc(label)}</option>`;
}

function formValue(form, name) {
  return form.elements.namedItem(name)?.value ?? "";
}

function setFormValue(form, name, value) {
  const field = form.elements.namedItem(name);
  if (field) {
    field.value = value ?? "";
  }
}

function restoreForm(form, titleId, title, cancelId) {
  form.reset();
  const titleElement = document.getElementById(titleId);
  const cancelButton = document.getElementById(cancelId);
  if (titleElement) {
    titleElement.textContent = title;
  }
  if (cancelButton) {
    cancelButton.hidden = true;
  }
}

function formDataObject(form) {
  return Object.fromEntries(new FormData(form));
}

function actionButtons(actionPrefix, rowId) {
  const id = esc(rowId);
  return `<button class="edit" type="button" data-action="edit-${actionPrefix}" data-id="${id}">${ICONS.edit}<span>Edit</span></button><button class="danger" type="button" data-action="delete-${actionPrefix}" data-id="${id}">${ICONS.trash}<span>Delete</span></button>`;
}

function delegatedButton(event) {
  if (!(event.target instanceof Element)) {
    return null;
  }
  return event.target.closest("button[data-action]");
}

function errorMessage(error) {
  return error instanceof Error && error.message
    ? error.message
    : "Something went wrong";
}

function showLoading(body) {
  body.innerHTML = '<div class="loading">Loading…</div>';
}

function showPanelError(body, error) {
  body.innerHTML = `<div class="error-card">${ICONS.circleAlert}<span>${esc(errorMessage(error))}</span></div>`;
}

function setApiStatus(online) {
  const badge = document.getElementById("api-status");
  const text = badge.querySelector(".status-text");
  if (text) {
    text.textContent = online ? "online" : "offline";
  } else {
    badge.textContent = online ? "online" : "offline";
  }
  badge.classList.remove("online", "offline");
  badge.classList.add(online ? "online" : "offline");
}

async function checkApi() {
  const badge = document.getElementById("api-status");
  const text = badge.querySelector(".status-text");
  if (text) {
    text.textContent = "checking…";
  } else {
    badge.textContent = "checking…";
  }
  badge.classList.remove("online", "offline");

  try {
    const stats = await api("/api/dashboard");
    setApiStatus(true);
    setAlertsDot(stats.expiring_soon);
  } catch {
    setApiStatus(false);
  }
}

function closeDrawer() {
  document.getElementById("sidebar").classList.remove("open");
  document.getElementById("drawer-overlay").classList.remove("open");
  const toggle = document.getElementById("menu-toggle");
  if (toggle) {
    toggle.setAttribute("aria-expanded", "false");
  }
}

function switchPanel(name) {
  const loaders = {
    dashboard: loadDashboard,
    donors: loadDonors,
    medicines: loadMedicines,
    donations: loadDonations,
    recipients: loadRecipients,
    distribution: loadDistribution,
    alerts: loadAlerts,
    logs: loadLogs,
  };
  if (!Object.prototype.hasOwnProperty.call(loaders, name)) {
    return;
  }

  document.querySelectorAll("#content .panel").forEach((panel) => {
    panel.classList.remove("active");
  });
  document.querySelectorAll("button[data-nav]").forEach((button) => {
    button.classList.remove("active");
    button.removeAttribute("aria-current");
  });

  document.getElementById(`panel-${name}`).classList.add("active");
  const navButton = document.querySelector(`button[data-nav="${name}"]`);
  if (navButton) {
    navButton.classList.add("active");
    navButton.setAttribute("aria-current", "page");
  }

  state.activePanel = name;
  closeDrawer();
  loaders[name]();
}

function attachDelegatedListener(bodyId, handler) {
  const body = document.getElementById(bodyId);
  if (body) {
    body.addEventListener("click", handler);
  }
}

function init() {
  document.querySelectorAll("button[data-nav]").forEach((button) => {
    button.addEventListener("click", () => switchPanel(button.dataset.nav));
  });

  const menuToggle = document.getElementById("menu-toggle");
  menuToggle.addEventListener("click", () => {
    const isOpen = document.getElementById("sidebar").classList.toggle("open");
    document.getElementById("drawer-overlay").classList.toggle("open", isOpen);
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });
  document.getElementById("drawer-overlay").addEventListener("click", closeDrawer);

  attachDelegatedListener("donors-body", handleDonorsAction);
  attachDelegatedListener("medicines-body", handleMedicinesAction);
  attachDelegatedListener("recipients-body", handleRecipientsAction);
  attachDelegatedListener("donations-body", handleDonationsAction);

  checkApi();
  loadDashboard();
}

/* ==========================================================================
   Dashboard Micro-Visuals & Pure SVG Activity Chart
   ========================================================================== */
function sparklineSVG(points, strokeColor, gradId) {
  const w = 82;
  const h = 32;
  const coords = points.map((p, i) => [
    Math.round((i / (points.length - 1)) * w * 10) / 10,
    Math.round((h - p * (h - 6) - 3) * 10) / 10,
  ]);
  const line = smoothPath(coords);
  const area = `${line} L ${w} ${h} L 0 ${h} Z`;
  return `
    <svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${strokeColor}" stop-opacity="0.28"></stop>
          <stop offset="100%" stop-color="${strokeColor}" stop-opacity="0.02"></stop>
        </linearGradient>
      </defs>
      <path d="${area}" fill="url(#${gradId})"></path>
      <path d="${line}" stroke="${strokeColor}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"></path>
    </svg>`;
}

function miniBarsSVG() {
  const heights = [10, 18, 12, 26, 15, 22];
  return `
    <svg viewBox="0 0 72 30" width="72" height="30" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="mini-bar-grad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3b82f6"></stop>
          <stop offset="100%" stop-color="#93c5fd"></stop>
        </linearGradient>
      </defs>
      ${heights.map((ht, i) => `<rect x="${i * 12}" y="${30 - ht}" width="7" height="${ht}" rx="3.5" fill="url(#mini-bar-grad)"></rect>`).join("")}
    </svg>`;
}

function segmentedGaugeSVG(count) {
  const total = 6;
  const filled = Math.min(total, Math.max(count > 0 ? 1 : 0, Math.ceil((count / 12) * total)));
  return `
    <svg viewBox="0 0 76 8" width="76" height="8" fill="none" aria-hidden="true">
      ${Array.from({ length: total }, (_, i) => `
        <rect x="${i * 13}" y="1.5" width="9" height="5" rx="2.5" fill="${i < filled ? "#6366f1" : "#e2e8f0"}"></rect>`).join("")}
    </svg>`;
}

function smoothPath(points) {
  if (points.length === 0) {
    return "";
  }
  if (points.length === 1) {
    return `M ${points[0][0]} ${points[0][1]}`;
  }
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const p0 = points[i === 0 ? i : i - 1];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2 < points.length ? i + 2 : i + 1];
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += ` C ${cp1x.toFixed(2)} ${cp1y.toFixed(2)}, ${cp2x.toFixed(2)} ${cp2y.toFixed(2)}, ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d;
}

function buildMonthlySeries(donations, items, distributions) {
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const now = new Date();
  const currentYear = now.getFullYear();

  const donationDateMap = new Map();
  if (Array.isArray(donations)) {
    donations.forEach((d) => {
      if (d && d.donation_id != null && d.donation_date) {
        donationDateMap.set(String(d.donation_id), String(d.donation_date).slice(0, 7));
      }
    });
  }

  const donatedByMonth = new Array(12).fill(0);
  const distributedByMonth = new Array(12).fill(0);
  let totalDonated = 0;
  let totalDistributed = 0;
  let usedItemsUnits = false;

  if (Array.isArray(items) && items.length > 0 && donationDateMap.size > 0) {
    items.forEach((item) => {
      const ym = donationDateMap.get(String(item.donation_id));
      if (!ym) {
        return;
      }
      const [y, m] = ym.split("-").map(Number);
      if (Number.isFinite(m) && m >= 1 && m <= 12 && (!Number.isFinite(y) || y <= currentYear)) {
        const qty = Number(item.quantity) || 0;
        donatedByMonth[m - 1] += qty;
        totalDonated += qty;
        usedItemsUnits = true;
      }
    });
  }

  if (!usedItemsUnits && Array.isArray(donations)) {
    donations.forEach((d) => {
      const ym = d && d.donation_date ? String(d.donation_date).slice(0, 7) : "";
      const [, m] = ym.split("-").map(Number);
      if (Number.isFinite(m) && m >= 1 && m <= 12) {
        donatedByMonth[m - 1] += 1;
        totalDonated += 1;
      }
    });
  }

  if (Array.isArray(distributions)) {
    distributions.forEach((dist) => {
      const ym = dist && dist.distribution_date ? String(dist.distribution_date).slice(0, 7) : "";
      const [, m] = ym.split("-").map(Number);
      if (Number.isFinite(m) && m >= 1 && m <= 12) {
        const qty = Number(dist.quantity_distributed) || 0;
        distributedByMonth[m - 1] += qty;
        totalDistributed += qty;
      }
    });
  }

  return {
    labels: monthNames,
    donated: donatedByMonth,
    distributed: distributedByMonth,
    totalDonated,
    totalDistributed,
    metricLabel: usedItemsUnits ? "units" : "donations",
  };
}

function renderActivityChart(series) {
  const width = 980;
  const height = 250;
  const padLeft = 44;
  const padRight = 24;
  const padTop = 22;
  const padBottom = 38;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const rawMax = Math.max(1, ...series.donated, ...series.distributed);
  const niceMax = Math.max(10, Math.ceil(rawMax / 5) * 5);
  const stepX = chartW / (series.labels.length - 1);

  const toCoords = (arr) => arr.map((val, idx) => [
    padLeft + idx * stepX,
    padTop + chartH - (Math.max(0, val) / niceMax) * chartH,
  ]);

  const donPts = toCoords(series.donated);
  const distPts = toCoords(series.distributed);

  const clampY = (val) => Math.max(padTop, Math.min(padTop + chartH, val));
  const donPath = smoothPath(donPts).replace(/C ([^ ]+) ([^,]+), ([^ ]+) ([^,]+), ([^ ]+) ([^ ]+)/g,
    (_, x1, y1, x2, y2, x, y) => `C ${x1} ${clampY(Number(y1)).toFixed(2)}, ${x2} ${clampY(Number(y2)).toFixed(2)}, ${x} ${clampY(Number(y)).toFixed(2)}`);
  const distPath = smoothPath(distPts).replace(/C ([^ ]+) ([^,]+), ([^ ]+) ([^,]+), ([^ ]+) ([^ ]+)/g,
    (_, x1, y1, x2, y2, x, y) => `C ${x1} ${clampY(Number(y1)).toFixed(2)}, ${x2} ${clampY(Number(y2)).toFixed(2)}, ${x} ${clampY(Number(y)).toFixed(2)}`);

  const baseY = padTop + chartH;
  const donArea = `${donPath} L ${(padLeft + chartW).toFixed(2)} ${baseY} L ${padLeft} ${baseY} Z`;
  const distArea = `${distPath} L ${(padLeft + chartW).toFixed(2)} ${baseY} L ${padLeft} ${baseY} Z`;

  const gridLines = 4;
  const grids = Array.from({ length: gridLines + 1 }, (_, i) => {
    const ratio = i / gridLines;
    const y = padTop + chartH * (1 - ratio);
    const val = Math.round(niceMax * ratio);
    return `
      <line x1="${padLeft}" y1="${y.toFixed(1)}" x2="${width - padRight}" y2="${y.toFixed(1)}" stroke="${i === 0 ? "#cbd5e1" : "#e8eef6"}" stroke-width="1" stroke-dasharray="${i === 0 ? "none" : "4 4"}"></line>
      <text x="${padLeft - 12}" y="${(y + 4).toFixed(1)}" text-anchor="end" fill="#94a3b8" font-size="11" font-weight="500">${val}</text>`;
  }).join("");

  const xLabels = series.labels.map((label, i) => `
    <text x="${(padLeft + i * stepX).toFixed(1)}" y="${height - 12}" text-anchor="middle" fill="#64748b" font-size="12" font-weight="500">${label}</text>`).join("");

  const dots = series.labels.map((_, i) => `
    <g class="chart-dots" data-idx="${i}">
      ${series.donated[i] > 0 ? `<circle cx="${donPts[i][0].toFixed(1)}" cy="${donPts[i][1].toFixed(1)}" r="4.5" fill="#2563eb" stroke="#ffffff" stroke-width="2"></circle>` : ""}
      ${series.distributed[i] > 0 ? `<circle cx="${distPts[i][0].toFixed(1)}" cy="${distPts[i][1].toFixed(1)}" r="4.5" fill="#0d9488" stroke="#ffffff" stroke-width="2"></circle>` : ""}
    </g>`).join("");

  const hitBands = series.labels.map((label, i) => {
    const x = padLeft + i * stepX;
    const bandW = stepX;
    return `
      <g class="chart-hit-col" data-month="${esc(label)}" data-don="${esc(series.donated[i])}" data-dist="${esc(series.distributed[i])}" data-x="${(x / width * 100).toFixed(2)}">
        <rect class="chart-hover-band" x="${(x - bandW / 2).toFixed(1)}" y="${padTop}" width="${bandW.toFixed(1)}" height="${chartH}" rx="8"></rect>
      </g>`;
  }).join("");

  return `
    <div class="activity-chart-wrap" id="activity-chart-wrap">
      <div class="chart-tooltip" id="chart-tooltip" aria-hidden="true"></div>
      <svg class="activity-chart-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="Monthly donations and distributions chart">
        <defs>
          <linearGradient id="area-donations" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2563eb" stop-opacity="0.24"></stop>
            <stop offset="100%" stop-color="#2563eb" stop-opacity="0.01"></stop>
          </linearGradient>
          <linearGradient id="area-distributions" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#0d9488" stop-opacity="0.22"></stop>
            <stop offset="100%" stop-color="#0d9488" stop-opacity="0.01"></stop>
          </linearGradient>
          <linearGradient id="stroke-donations" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#1d4ed8"></stop>
            <stop offset="100%" stop-color="#3b82f6"></stop>
          </linearGradient>
          <linearGradient id="stroke-distributions" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#0f766e"></stop>
            <stop offset="100%" stop-color="#14b8a6"></stop>
          </linearGradient>
        </defs>
        ${grids}
        <path d="${donArea}" fill="url(#area-donations)"></path>
        <path d="${distArea}" fill="url(#area-distributions)"></path>
        <path d="${donPath}" fill="none" stroke="url(#stroke-donations)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></path>
        <path d="${distPath}" fill="none" stroke="url(#stroke-distributions)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"></path>
        ${dots}
        ${xLabels}
        ${hitBands}
      </svg>
    </div>
    <div class="chart-footnote">
      <span>Live monthly breakdown aggregated from recorded donations and distributions.</span>
      <span><strong>${esc(series.totalDonated)}</strong> ${esc(series.metricLabel)} donated · <strong>${esc(series.totalDistributed)}</strong> units distributed</span>
    </div>`;
}

function wireChartTooltips() {
  const wrap = document.getElementById("activity-chart-wrap");
  const tooltip = document.getElementById("chart-tooltip");
  if (!wrap || !tooltip) {
    return;
  }
  wrap.querySelectorAll(".chart-hit-col").forEach((col) => {
    col.addEventListener("mouseenter", () => {
      const month = col.dataset.month;
      const don = col.dataset.don;
      const dist = col.dataset.dist;
      const pct = Number(col.dataset.x);
      const clampedPct = Math.max(10, Math.min(90, pct));
      tooltip.style.left = `${clampedPct}%`;
      tooltip.innerHTML = `
        <div class="chart-tooltip-title">${esc(month)} Activity</div>
        <div class="chart-tooltip-row"><span><span class="chart-tooltip-dot" style="background:#3b82f6"></span>Donations</span><span>${esc(don)}</span></div>
        <div class="chart-tooltip-row"><span><span class="chart-tooltip-dot" style="background:#14b8a6"></span>Distributions</span><span>${esc(dist)}</span></div>`;
      tooltip.classList.add("visible");
    });
    col.addEventListener("mouseleave", () => {
      tooltip.classList.remove("visible");
    });
  });
}

async function loadDashboard() {
  const body = document.getElementById("dashboard-body");
  const meta = document.getElementById("dashboard-meta");
  if (meta) {
    meta.innerHTML = `<button class="ghost btn-icon-sm" type="button" id="dashboard-refresh-btn">${ICONS.refresh}<span>Refresh</span></button>`;
    const refreshBtn = document.getElementById("dashboard-refresh-btn");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => {
        checkApi();
        loadDashboard();
      });
    }
  }
  showLoading(body);

  try {
    const [stats, donations, items, distributions] = await Promise.all([
      api("/api/dashboard"),
      api("/api/donations").catch(() => []),
      api("/api/items").catch(() => []),
      api("/api/distributions").catch(() => []),
    ]);

    setAlertsDot(stats.expiring_soon);

    const batchesTotal = Math.max(1, Number(stats.batches) || 1);
    const expiringPct = Math.min(100, Math.round(((Number(stats.expiring_soon) || 0) / batchesTotal) * 100));
    const lowStockPct = Math.min(100, Math.round(((Number(stats.low_stock) || 0) / batchesTotal) * 100));
    const series = buildMonthlySeries(donations, items, distributions);

    body.innerHTML = `
      <div class="stats">
        <div class="stat stat-emerald">
          <div class="stat-top">
            <div class="num">${esc(stats.donors)}</div>
            <div class="stat-icon">${ICONS.user}</div>
          </div>
          <div class="stat-bottom">
            <div class="lbl">Donors</div>
            <div class="stat-visual">${sparklineSVG([0.2, 0.35, 0.3, 0.55, 0.5, 0.82], "#10b981", "sg-emerald")}</div>
          </div>
        </div>

        <div class="stat stat-blue">
          <div class="stat-top">
            <div class="num">${esc(stats.medicines)}</div>
            <div class="stat-icon">${ICONS.pill}</div>
          </div>
          <div class="stat-bottom">
            <div class="lbl">Medicines</div>
            <div class="stat-visual">${miniBarsSVG()}</div>
          </div>
        </div>

        <div class="stat stat-indigo">
          <div class="stat-top">
            <div class="num">${esc(stats.batches)}</div>
            <div class="stat-icon">${ICONS.box}</div>
          </div>
          <div class="stat-bottom">
            <div class="lbl">Stock Batches</div>
            <div class="stat-visual">${segmentedGaugeSVG(Number(stats.batches) || 0)}</div>
          </div>
        </div>

        <div class="stat stat-teal">
          <div class="stat-top">
            <div class="num">${esc(stats.units_available)}</div>
            <div class="stat-icon">${ICONS.layers}</div>
          </div>
          <div class="stat-bottom">
            <div class="lbl">Units Available</div>
            <div class="stat-visual">${sparklineSVG([0.35, 0.65, 0.42, 0.78, 0.52, 0.7], "#0d9488", "sg-teal")}</div>
          </div>
        </div>

        <div class="stat stat-amber stat-clickable" id="stat-expiring-card" role="button" tabindex="0" title="View expiry alerts">
          <div class="stat-top">
            <div class="num">${esc(stats.expiring_soon)}</div>
            <span class="stat-pill ${Number(stats.expiring_soon) > 0 ? "stat-pill-warn" : "stat-pill-ok"}">${Number(stats.expiring_soon) > 0 ? `${ICONS.alert} Alert` : "All clear"}</span>
          </div>
          <div class="stat-bottom">
            <div class="lbl">Expiring ≤ 30 days</div>
            <div class="stat-visual">
              <div class="stat-progress-track"><div class="stat-progress-fill" style="width:${Math.max(stats.expiring_soon > 0 ? 18 : 0, expiringPct)}%"></div></div>
            </div>
          </div>
        </div>

        <div class="stat stat-rose">
          <div class="stat-top">
            <div class="num">${esc(stats.expired)}</div>
            <span class="stat-pill ${Number(stats.expired) > 0 ? "stat-pill-danger" : "stat-pill-ok"}">${Number(stats.expired) > 0 ? `${ICONS.circleAlert} Soft alert` : "None"}</span>
          </div>
          <div class="stat-bottom">
            <div class="lbl">Expired</div>
            <div class="stat-visual">
              <div class="stat-progress-track"><div class="stat-progress-fill" style="width:${Number(stats.expired) > 0 ? Math.min(100, Math.max(16, Math.round((stats.expired / batchesTotal) * 100))) : 0}%"></div></div>
            </div>
          </div>
        </div>

        <div class="stat stat-orange">
          <div class="stat-top">
            <div class="num">${esc(stats.low_stock)}</div>
            <div class="stat-icon">${ICONS.alertLg}</div>
          </div>
          <div class="stat-bottom">
            <div class="lbl">Low Stock</div>
            <div class="stat-visual">
              <div class="stat-progress-track"><div class="stat-progress-fill" style="width:${Math.max(stats.low_stock > 0 ? 18 : 0, lowStockPct)}%"></div></div>
            </div>
          </div>
        </div>

        <div class="stat stat-sky">
          <div class="stat-top">
            <div class="num">${esc(stats.distributed_units)}</div>
            <div class="stat-icon">${ICONS.truck}</div>
          </div>
          <div class="stat-bottom">
            <div class="lbl">Units Distributed</div>
            <div class="stat-visual">${sparklineSVG([0.18, 0.3, 0.36, 0.56, 0.72, 0.88], "#0284c7", "sg-sky")}</div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="card-title-icon icon-teal">${ICONS.activity}</span>
            <div>
              <h2>Donation &amp; Distribution Activity</h2>
              <p class="card-subtitle">Monthly comparison across the year</p>
            </div>
          </div>
          <div class="chart-legend">
            <span class="legend-item"><span class="legend-dot legend-dot-donations"></span>Donations</span>
            <span class="legend-item"><span class="legend-dot legend-dot-distributions"></span>Distributions</span>
          </div>
        </div>
        ${renderActivityChart(series)}
      </div>

      <div class="card info-card">
        <div class="card-header" style="margin-bottom:14px">
          <div class="card-title-group">
            <span class="card-title-icon">${ICONS.info}</span>
            <h2>How this app works</h2>
          </div>
        </div>
        <p class="app-explanation">
          This is a 3-tier application: the browser (HTML/CSS/JS) calls
          <code>/api/*</code> JSON endpoints, the Python backend runs SQL against
          MySQL (where triggers enforce business rules), and the response is
          rendered back into the DOM. Open DevTools → Network tab to watch each
          request.
        </p>
        <div class="tier-flow">
          <span class="tier-chip"><span class="tier-chip-dot" style="background:#2563eb"></span>Browser · HTML / CSS / JS</span>
          <span class="tier-arrow" aria-hidden="true">→</span>
          <span class="tier-chip"><span class="tier-chip-dot" style="background:#0d9488"></span>Python Backend · /api/*</span>
          <span class="tier-arrow" aria-hidden="true">→</span>
          <span class="tier-chip"><span class="tier-chip-dot" style="background:#6366f1"></span>MySQL · Views &amp; Triggers</span>
        </div>
      </div>`;

    wireChartTooltips();

    const expiringCard = document.getElementById("stat-expiring-card");
    if (expiringCard) {
      const goAlerts = () => switchPanel("alerts");
      expiringCard.addEventListener("click", goAlerts);
      expiringCard.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          goAlerts();
        }
      });
    }
  } catch (error) {
    showPanelError(body, error);
  }
}

/* ==========================================================================
   Donors
   ========================================================================== */
function renderDonorsTable(rows) {
  return tableHTML(rows, [
    { key: "donor_id", label: "ID", className: "cell-id" },
    { key: "donor_name", label: "Name", className: "cell-primary" },
    { key: "donor_type", label: "Type", fmt: typeBadge },
    { key: "contact_no", label: "Contact", className: "cell-num" },
    { key: "city", label: "City", fmt: (v) => esc(v || "—") },
  ], (donor) => actionButtons("donor", donor.donor_id), "No donors match your filter.");
}

async function loadDonors() {
  const body = document.getElementById("donors-body");
  showLoading(body);

  try {
    state.donors = await api("/api/donors");
    setHeadingPill("donors-count-pill", `${state.donors.length} registered donor${state.donors.length === 1 ? "" : "s"}`);

    body.innerHTML = `
      <div class="card card-accent">
        <div class="card-header">
          <div class="card-title-group">
            <span class="card-title-icon">${ICONS.userPlus}</span>
            <h2 id="donor-form-title">Add New Donor</h2>
          </div>
        </div>
        <form id="donor-form">
          <input type="hidden" name="donor_id">
          <label><span class="label-text">Name <span class="req-star">*</span></span><input name="donor_name" placeholder="Enter full name or organization" required></label>
          <label><span class="label-text">Type</span>
            <select name="donor_type">
              <option>Individual</option><option>Hospital</option><option>Pharmacy</option><option>NGO</option><option>Company</option>
            </select>
          </label>
          <label><span class="label-text">Contact <span class="req-star">*</span></span><input name="contact_no" placeholder="Phone number" required minlength="10" maxlength="15"></label>
          <label><span class="label-text">Email</span><input name="email" type="email" placeholder="email@example.com"></label>
          <label><span class="label-text">Address</span><input name="address" placeholder="Street address"></label>
          <label><span class="label-text">City</span><input name="city" placeholder="City"></label>
          <div class="form-actions">
            <button class="primary" type="submit">${ICONS.plus}<span>Save Donor</span></button>
            <button class="ghost" type="button" id="donor-cancel" hidden>Cancel</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2>All Donors</h2>
            <span class="card-count-pill" id="donors-total-pill">${state.donors.length} Total</span>
          </div>
          <div class="table-toolbar">
            <div class="search-box">
              ${ICONS.search}
              <input class="search-input" id="donor-search" type="search" placeholder="Search donors..." aria-label="Search donors">
            </div>
            <select class="filter-select" id="donor-type-filter" aria-label="Filter donors by type">
              <option value="">All Types</option>
              <option>Individual</option><option>Hospital</option><option>Pharmacy</option><option>NGO</option><option>Company</option>
            </select>
          </div>
        </div>
        <div id="donors-table-container">${renderDonorsTable(state.donors)}</div>
      </div>`;

    const applyFilter = () => {
      const q = (document.getElementById("donor-search")?.value || "").trim().toLowerCase();
      const type = document.getElementById("donor-type-filter")?.value || "";
      const filtered = state.donors.filter((d) => {
        if (type && d.donor_type !== type) {
          return false;
        }
        if (!q) {
          return true;
        }
        return [d.donor_id, d.donor_name, d.donor_type, d.contact_no, d.email, d.city]
          .some((val) => String(val ?? "").toLowerCase().includes(q));
      });
      document.getElementById("donors-table-container").innerHTML = renderDonorsTable(filtered);
      const pill = document.getElementById("donors-total-pill");
      if (pill) {
        pill.textContent = filtered.length === state.donors.length
          ? `${state.donors.length} Total`
          : `${filtered.length} of ${state.donors.length}`;
      }
    };
    document.getElementById("donor-search").addEventListener("input", applyFilter);
    document.getElementById("donor-type-filter").addEventListener("change", applyFilter);

    const form = document.getElementById("donor-form");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = formDataObject(form);
      const id = data.donor_id;

      try {
        validateDonorForm(data);
        delete data.donor_id;
        await api(id ? `/api/donors/${encodeURIComponent(id)}` : "/api/donors", {
          method: id ? "PUT" : "POST",
          body: JSON.stringify(data),
        });
        toast(id ? "Donor updated" : "Donor added");
        await loadDonors();
      } catch (error) {
        toast(errorMessage(error), "error");
      }
    });

    document.getElementById("donor-cancel").addEventListener("click", () => {
      restoreForm(form, "donor-form-title", "Add New Donor", "donor-cancel");
    });
  } catch (error) {
    showPanelError(body, error);
  }
}

async function handleDonorsAction(event) {
  const button = delegatedButton(event);
  if (!button) {
    return;
  }

  const id = button.dataset.id;
  if (button.dataset.action === "delete-donor") {
    if (!window.confirm("Delete this donor?")) {
      return;
    }
    try {
      await api(`/api/donors/${encodeURIComponent(id)}`, { method: "DELETE" });
      toast("Deleted");
      await loadDonors();
    } catch (error) {
      toast(errorMessage(error), "error");
    }
  } else if (button.dataset.action === "edit-donor") {
    const donor = state.donors.find((entry) => String(entry.donor_id) === String(id));
    const form = document.getElementById("donor-form");
    if (!donor || !form) {
      return;
    }
    setFormValue(form, "donor_id", donor.donor_id);
    setFormValue(form, "donor_name", donor.donor_name);
    setFormValue(form, "donor_type", donor.donor_type);
    setFormValue(form, "contact_no", donor.contact_no);
    setFormValue(form, "email", donor.email);
    setFormValue(form, "address", donor.address);
    setFormValue(form, "city", donor.city);
    document.getElementById("donor-form-title").textContent = "Edit Donor";
    const cancelButton = document.getElementById("donor-cancel");
    cancelButton.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

/* ==========================================================================
   Medicines
   ========================================================================== */
function renderMedicinesTable(rows) {
  return tableHTML(rows, [
    { key: "medicine_id", label: "ID", className: "cell-id" },
    { key: "medicine_name", label: "Name", className: "cell-primary" },
    { key: "category", label: "Category", fmt: (v) => badgeHTML(v || "—", "badge-neutral") },
    { key: "dosage_form", label: "Form", fmt: dosageBadge },
    { key: "strength", label: "Strength", fmt: (v) => esc(v || "—") },
  ], (medicine) => actionButtons("medicine", medicine.medicine_id), "No medicines match your filter.");
}

async function loadMedicines() {
  const body = document.getElementById("medicines-body");
  showLoading(body);

  try {
    state.medicines = await api("/api/medicines");
    setHeadingPill("medicines-count-pill", `${state.medicines.length} medicine${state.medicines.length === 1 ? "" : "s"}`);

    body.innerHTML = `
      <div class="card card-accent">
        <div class="card-header">
          <div class="card-title-group">
            <span class="card-title-icon icon-indigo">${ICONS.pill}</span>
            <h2 id="medicine-form-title">Add New Medicine</h2>
          </div>
        </div>
        <form id="medicine-form">
          <input type="hidden" name="medicine_id">
          <label><span class="label-text">Name <span class="req-star">*</span></span><input name="medicine_name" placeholder="e.g. Amoxicillin" required></label>
          <label><span class="label-text">Category <span class="req-star">*</span></span><input name="category" placeholder="e.g. Antibiotic" required></label>
          <label><span class="label-text">Manufacturer</span><input name="manufacturer" placeholder="Pharmaceutical company"></label>
          <label><span class="label-text">Dosage Form</span>
            <select name="dosage_form">
              <option>Tablet</option><option>Capsule</option><option>Syrup</option><option>Injection</option><option>Ointment</option><option>Drops</option><option>Inhaler</option>
            </select>
          </label>
          <label><span class="label-text">Strength</span><input name="strength" placeholder="e.g. 500 mg"></label>
          <label><span class="label-text">Unit</span><input name="unit" value="Strip" placeholder="Strip, Bottle, Vial"></label>
          <div class="form-actions">
            <button class="primary" type="submit">${ICONS.plus}<span>Save Medicine</span></button>
            <button class="ghost" type="button" id="medicine-cancel" hidden>Cancel</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2>All Medicines</h2>
            <span class="card-count-pill" id="medicines-total-pill">${state.medicines.length} Total</span>
          </div>
          <div class="table-toolbar">
            <div class="search-box">
              ${ICONS.search}
              <input class="search-input" id="medicine-search" type="search" placeholder="Search medicines..." aria-label="Search medicines">
            </div>
            <select class="filter-select" id="medicine-form-filter" aria-label="Filter medicines by dosage form">
              <option value="">All Forms</option>
              <option>Tablet</option><option>Capsule</option><option>Syrup</option><option>Injection</option><option>Ointment</option><option>Drops</option><option>Inhaler</option>
            </select>
          </div>
        </div>
        <div id="medicines-table-container">${renderMedicinesTable(state.medicines)}</div>
      </div>`;

    const applyFilter = () => {
      const q = (document.getElementById("medicine-search")?.value || "").trim().toLowerCase();
      const formFilter = document.getElementById("medicine-form-filter")?.value || "";
      const filtered = state.medicines.filter((m) => {
        if (formFilter && m.dosage_form !== formFilter) {
          return false;
        }
        if (!q) {
          return true;
        }
        return [m.medicine_id, m.medicine_name, m.category, m.manufacturer, m.dosage_form, m.strength]
          .some((val) => String(val ?? "").toLowerCase().includes(q));
      });
      document.getElementById("medicines-table-container").innerHTML = renderMedicinesTable(filtered);
      const pill = document.getElementById("medicines-total-pill");
      if (pill) {
        pill.textContent = filtered.length === state.medicines.length
          ? `${state.medicines.length} Total`
          : `${filtered.length} of ${state.medicines.length}`;
      }
    };
    document.getElementById("medicine-search").addEventListener("input", applyFilter);
    document.getElementById("medicine-form-filter").addEventListener("change", applyFilter);

    const form = document.getElementById("medicine-form");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = formDataObject(form);
      const id = data.medicine_id;

      try {
        validateMedicineForm(data);
        delete data.medicine_id;
        await api(id ? `/api/medicines/${encodeURIComponent(id)}` : "/api/medicines", {
          method: id ? "PUT" : "POST",
          body: JSON.stringify(data),
        });
        toast(id ? "Medicine updated" : "Medicine added");
        await loadMedicines();
      } catch (error) {
        toast(errorMessage(error), "error");
      }
    });

    document.getElementById("medicine-cancel").addEventListener("click", () => {
      restoreForm(form, "medicine-form-title", "Add New Medicine", "medicine-cancel");
    });
  } catch (error) {
    showPanelError(body, error);
  }
}

async function handleMedicinesAction(event) {
  const button = delegatedButton(event);
  if (!button) {
    return;
  }

  const id = button.dataset.id;
  if (button.dataset.action === "delete-medicine") {
    if (!window.confirm("Delete this medicine?")) {
      return;
    }
    try {
      await api(`/api/medicines/${encodeURIComponent(id)}`, { method: "DELETE" });
      toast("Deleted");
      await loadMedicines();
    } catch (error) {
      toast(errorMessage(error), "error");
    }
  } else if (button.dataset.action === "edit-medicine") {
    const medicine = state.medicines.find((entry) => String(entry.medicine_id) === String(id));
    const form = document.getElementById("medicine-form");
    if (!medicine || !form) {
      return;
    }
    setFormValue(form, "medicine_id", medicine.medicine_id);
    setFormValue(form, "medicine_name", medicine.medicine_name);
    setFormValue(form, "category", medicine.category);
    setFormValue(form, "manufacturer", medicine.manufacturer);
    setFormValue(form, "dosage_form", medicine.dosage_form);
    setFormValue(form, "strength", medicine.strength);
    setFormValue(form, "unit", medicine.unit);
    document.getElementById("medicine-form-title").textContent = "Edit Medicine";
    document.getElementById("medicine-cancel").hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

/* ==========================================================================
   Recipients
   ========================================================================== */
function renderRecipientsTable(rows) {
  return tableHTML(rows, [
    { key: "recipient_id", label: "ID", className: "cell-id" },
    { key: "recipient_name", label: "Name", className: "cell-primary" },
    { key: "recipient_type", label: "Type", fmt: typeBadge },
    { key: "contact_no", label: "Contact", className: "cell-num" },
  ], (recipient) => actionButtons("recipient", recipient.recipient_id), "No recipients match your filter.");
}

async function loadRecipients() {
  const body = document.getElementById("recipients-body");
  showLoading(body);

  try {
    state.recipients = await api("/api/recipients");
    setHeadingPill("recipients-count-pill", `${state.recipients.length} recipient${state.recipients.length === 1 ? "" : "s"}`);

    body.innerHTML = `
      <div class="card card-accent">
        <div class="card-header">
          <div class="card-title-group">
            <span class="card-title-icon icon-teal">${ICONS.users}</span>
            <h2 id="recipient-form-title">Add New Recipient</h2>
          </div>
        </div>
        <form id="recipient-form" class="form-cols-2">
          <input type="hidden" name="recipient_id">
          <label><span class="label-text">Name <span class="req-star">*</span></span><input name="recipient_name" placeholder="Patient or organization name" required></label>
          <label><span class="label-text">Type</span>
            <select name="recipient_type">
              <option>Patient</option><option>Clinic</option><option>NGO</option><option>Old Age Home</option><option>Shelter</option>
            </select>
          </label>
          <label><span class="label-text">Contact <span class="req-star">*</span></span><input name="contact_no" placeholder="Phone number" required minlength="10" maxlength="15"></label>
          <label><span class="label-text">Address</span><input name="address" placeholder="Street address or location"></label>
          <div class="form-actions">
            <button class="primary" type="submit">${ICONS.plus}<span>Save Recipient</span></button>
            <button class="ghost" type="button" id="recipient-cancel" hidden>Cancel</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2>All Recipients</h2>
            <span class="card-count-pill" id="recipients-total-pill">${state.recipients.length} Total</span>
          </div>
          <div class="table-toolbar">
            <div class="search-box">
              ${ICONS.search}
              <input class="search-input" id="recipient-search" type="search" placeholder="Search recipients..." aria-label="Search recipients">
            </div>
            <select class="filter-select" id="recipient-type-filter" aria-label="Filter recipients by type">
              <option value="">All Types</option>
              <option>Patient</option><option>Clinic</option><option>NGO</option><option>Old Age Home</option><option>Shelter</option>
            </select>
          </div>
        </div>
        <div id="recipients-table-container">${renderRecipientsTable(state.recipients)}</div>
      </div>`;

    const applyFilter = () => {
      const q = (document.getElementById("recipient-search")?.value || "").trim().toLowerCase();
      const type = document.getElementById("recipient-type-filter")?.value || "";
      const filtered = state.recipients.filter((r) => {
        if (type && r.recipient_type !== type) {
          return false;
        }
        if (!q) {
          return true;
        }
        return [r.recipient_id, r.recipient_name, r.recipient_type, r.contact_no, r.address]
          .some((val) => String(val ?? "").toLowerCase().includes(q));
      });
      document.getElementById("recipients-table-container").innerHTML = renderRecipientsTable(filtered);
      const pill = document.getElementById("recipients-total-pill");
      if (pill) {
        pill.textContent = filtered.length === state.recipients.length
          ? `${state.recipients.length} Total`
          : `${filtered.length} of ${state.recipients.length}`;
      }
    };
    document.getElementById("recipient-search").addEventListener("input", applyFilter);
    document.getElementById("recipient-type-filter").addEventListener("change", applyFilter);

    const form = document.getElementById("recipient-form");
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = formDataObject(form);
      const id = data.recipient_id;

      try {
        validateRecipientForm(data);
        delete data.recipient_id;
        await api(id ? `/api/recipients/${encodeURIComponent(id)}` : "/api/recipients", {
          method: id ? "PUT" : "POST",
          body: JSON.stringify(data),
        });
        toast(id ? "Recipient updated" : "Recipient added");
        await loadRecipients();
      } catch (error) {
        toast(errorMessage(error), "error");
      }
    });

    document.getElementById("recipient-cancel").addEventListener("click", () => {
      restoreForm(form, "recipient-form-title", "Add New Recipient", "recipient-cancel");
    });
  } catch (error) {
    showPanelError(body, error);
  }
}

async function handleRecipientsAction(event) {
  const button = delegatedButton(event);
  if (!button) {
    return;
  }

  const id = button.dataset.id;
  if (button.dataset.action === "delete-recipient") {
    if (!window.confirm("Delete this recipient?")) {
      return;
    }
    try {
      await api(`/api/recipients/${encodeURIComponent(id)}`, { method: "DELETE" });
      toast("Deleted");
      await loadRecipients();
    } catch (error) {
      toast(errorMessage(error), "error");
    }
  } else if (button.dataset.action === "edit-recipient") {
    const recipient = state.recipients.find((entry) => String(entry.recipient_id) === String(id));
    const form = document.getElementById("recipient-form");
    if (!recipient || !form) {
      return;
    }
    setFormValue(form, "recipient_id", recipient.recipient_id);
    setFormValue(form, "recipient_name", recipient.recipient_name);
    setFormValue(form, "recipient_type", recipient.recipient_type);
    setFormValue(form, "contact_no", recipient.contact_no);
    setFormValue(form, "address", recipient.address);
    document.getElementById("recipient-form-title").textContent = "Edit Recipient";
    document.getElementById("recipient-cancel").hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

/* ==========================================================================
   Donations & Stock Batches
   ========================================================================== */
function pendingItemsHTML() {
  if (pendingItems.length === 0) {
    return "";
  }
  const rows = pendingItems.map((item, index) => `
    <tr>
      <td class="cell-primary">${esc(item.medicine_name)}</td>
      <td class="cell-num">${esc(item.batch_no)}</td>
      <td class="cell-num">${esc(item.quantity)}</td>
      <td>${esc(item.expiry_date)}</td>
      <td class="actions"><button class="danger btn-remove-pending" type="button" data-pending-remove="${index}" aria-label="Remove item">${ICONS.x}</button></td>
    </tr>`).join("");

  return `
    <div class="pending-wrap">
      <div class="pending-heading">
        <span>Pending Items (${pendingItems.length})</span>
        <span>Ready to save with this donation</span>
      </div>
      <div class="table-wrap">
        <table class="pending-table">
          <thead><tr><th>Medicine</th><th>Batch</th><th>Qty</th><th>Expiry</th><th></th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>`;
}

function renderPendingItems() {
  const container = document.getElementById("pending-items-container");
  if (container) {
    container.innerHTML = pendingItemsHTML();
  }
}

function stockStatusBadge(value) {
  const classes = {
    "Available": "badge-available",
    "Low Stock": "badge-low",
    "Depleted": "badge-depleted",
  };
  return badgeHTML(value, classes[value] || "badge-depleted", true);
}

function expiryStatusBadge(value) {
  const classes = {
    "Valid": "badge-valid",
    "Expiring Soon": "badge-expiring",
    "Expired": "badge-expired",
  };
  return badgeHTML(value, classes[value] || "badge-depleted", true);
}

function renderStockTable(items) {
  return tableHTML(items, [
    { key: "item_id", label: "ID", className: "cell-id" },
    { key: "medicine_name", label: "Medicine", className: "cell-primary" },
    { key: "batch_no", label: "Batch", className: "cell-num" },
    { key: "quantity", label: "Qty", className: "cell-num" },
    { key: "remaining_qty", label: "Remaining", className: "cell-num" },
    { key: "expiry_date", label: "Expiry", fmt: fmtDate },
    { key: "stock_status", label: "Stock Status", fmt: stockStatusBadge },
    { key: "expiry_status", label: "Expiry Status", fmt: expiryStatusBadge },
  ], null, "No stock batches match your filter.");
}

async function refreshItemsTable() {
  const container = document.getElementById("stock-batches-table");
  if (!container) {
    return;
  }
  try {
    const items = await api("/api/items");
    state.items = items;
    container.innerHTML = renderStockTable(items);
  } catch (error) {
    container.innerHTML = `<div class="error-card">${ICONS.circleAlert}<span>${esc(errorMessage(error))}</span></div>`;
  }
}

async function loadDonations() {
  const body = document.getElementById("donations-body");
  pendingItems = [];
  showLoading(body);

  try {
    const [donors, medicines, items, donations] = await Promise.all([
      api("/api/donors"),
      api("/api/medicines"),
      api("/api/items"),
      api("/api/donations"),
    ]);
    state.donors = donors;
    state.medicines = medicines;
    state.items = items;

    setHeadingPill("donations-count-pill", `${donations.length} donation${donations.length === 1 ? "" : "s"}`);

    const donorOptions = donors.map((donor) => optionHTML(
      donor.donor_id,
      `${donor.donor_name} (${donor.donor_type})`,
      "",
    )).join("");
    const medicineOptions = medicines.map((medicine) => optionHTML(
      medicine.medicine_id,
      `${medicine.medicine_name} ${medicine.strength || ""}`.trim(),
      "",
    )).join("");

    body.innerHTML = `
      <div class="card card-accent">
        <div class="card-header">
          <div class="card-title-group">
            <span class="card-title-icon">${ICONS.download}</span>
            <h2>New Donation</h2>
          </div>
        </div>
        <form id="donation-header-form" class="form-cols-4">
          <label><span class="label-text">Donor <span class="req-star">*</span></span>
            <select name="donor_id" required>
              <option value="">Select donor</option>${donorOptions}
            </select>
          </label>
          <label><span class="label-text">Donation Date <span class="req-star">*</span></span>
            <input name="donation_date" type="date" required value="${todayISO()}">
          </label>
          <label><span class="label-text">Received By</span><input name="received_by" placeholder="Staff member name"></label>
          <label><span class="label-text">Notes</span><input name="notes" placeholder="Optional remarks"></label>
        </form>
        <hr>
        <h3>${ICONS.plusCircle}<span>Items in this donation</span></h3>
        <form id="item-form">
          <label><span class="label-text">Medicine <span class="req-star">*</span></span>
            <select name="medicine_id" required>
              <option value="">Select medicine</option>${medicineOptions}
            </select>
          </label>
          <label><span class="label-text">Batch No <span class="req-star">*</span></span><input name="batch_no" placeholder="e.g. BATCH-2026-A" required></label>
          <label><span class="label-text">Quantity <span class="req-star">*</span></span><input name="quantity" type="number" min="1" placeholder="Units" required></label>
          <label><span class="label-text">Manufacture Date</span><input name="manufacture_date" type="date"></label>
          <label><span class="label-text">Expiry Date <span class="req-star">*</span></span>
            <input name="expiry_date" type="date" required min="${tomorrowISO()}">
          </label>
          <div class="form-actions">
            <button class="primary" type="submit">${ICONS.plus}<span>Add Item</span></button>
          </div>
        </form>
        <div id="pending-items-container"></div>
        <div class="form-actions donation-save-actions">
          <button class="primary btn-save-donation" id="save-donation-btn" type="button">${ICONS.check}<span>Save Entire Donation</span></button>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2>All Stock Batches</h2>
            <span class="card-count-pill" id="batches-total-pill">${items.length} Batches</span>
          </div>
          <div class="table-toolbar">
            <div class="search-box">
              ${ICONS.search}
              <input class="search-input" id="batch-search" type="search" placeholder="Search batches..." aria-label="Search stock batches">
            </div>
            <select class="filter-select" id="batch-status-filter" aria-label="Filter stock batches by status">
              <option value="">All Statuses</option>
              <option value="Available">Available</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Depleted">Depleted</option>
              <option value="Expiring Soon">Expiring Soon</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
        </div>
        <div id="stock-batches-table">${renderStockTable(items)}</div>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2>Donations List</h2>
            <span class="card-count-pill">${donations.length} Total</span>
          </div>
        </div>
        ${tableHTML(donations, [
          { key: "donation_id", label: "ID", className: "cell-id" },
          { key: "donor_name", label: "Donor", className: "cell-primary" },
          { key: "donor_type", label: "Type", fmt: typeBadge },
          { key: "donation_date", label: "Date", fmt: fmtDate },
          { key: "donation_status", label: "Status", fmt: donationStatusBadge },
        ], (donation) => `<button class="danger" type="button" data-action="delete-donation" data-id="${esc(donation.donation_id)}">${ICONS.trash}<span>Delete</span></button>`)}
      </div>`;

    const applyBatchFilter = () => {
      const q = (document.getElementById("batch-search")?.value || "").trim().toLowerCase();
      const status = document.getElementById("batch-status-filter")?.value || "";
      const filtered = state.items.filter((item) => {
        if (status && item.stock_status !== status && item.expiry_status !== status) {
          return false;
        }
        if (!q) {
          return true;
        }
        return [item.item_id, item.medicine_name, item.batch_no, item.stock_status, item.expiry_status]
          .some((val) => String(val ?? "").toLowerCase().includes(q));
      });
      document.getElementById("stock-batches-table").innerHTML = renderStockTable(filtered);
      const pill = document.getElementById("batches-total-pill");
      if (pill) {
        pill.textContent = filtered.length === state.items.length
          ? `${state.items.length} Batches`
          : `${filtered.length} of ${state.items.length}`;
      }
    };
    document.getElementById("batch-search").addEventListener("input", applyBatchFilter);
    document.getElementById("batch-status-filter").addEventListener("change", applyBatchFilter);

    const itemForm = document.getElementById("item-form");
    itemForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = formDataObject(itemForm);
      try {
        requireText(data.medicine_id, "Medicine");
        requireText(data.batch_no, "Batch No");
        requireInt(data.quantity, "Quantity", 1);
        requireFutureDate(data.expiry_date, "Expiry Date");
        if (data.manufacture_date) {
          requireDate(data.manufacture_date, "Manufacture Date");
          if (data.manufacture_date >= data.expiry_date) {
            throw new Error("Manufacture Date must be before Expiry Date.");
          }
        }

        const medicine = state.medicines.find(
          (entry) => String(entry.medicine_id) === String(data.medicine_id),
        );
        pendingItems.push({
          medicine_id: data.medicine_id,
          medicine_name: medicine ? medicine.medicine_name : data.medicine_id,
          batch_no: data.batch_no.trim(),
          quantity: Number(data.quantity),
          manufacture_date: data.manufacture_date,
          expiry_date: data.expiry_date,
        });
        itemForm.reset();
        renderPendingItems();
        toast("Item added to pending list");
      } catch (error) {
        toast(errorMessage(error), "error");
      }
    });

    document.getElementById("pending-items-container").addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) {
        return;
      }
      const button = event.target.closest("[data-pending-remove]");
      if (!button) {
        return;
      }
      const index = Number(button.dataset.pendingRemove);
      if (Number.isInteger(index) && index >= 0 && index < pendingItems.length) {
        pendingItems.splice(index, 1);
        renderPendingItems();
      }
    });

    document.getElementById("save-donation-btn").addEventListener("click", async () => {
      const headerForm = document.getElementById("donation-header-form");
      const header = formDataObject(headerForm);

      try {
        requireText(header.donor_id, "Donor");
        requireDate(header.donation_date, "Donation Date");
        if (pendingItems.length === 0) {
          throw new Error("Add at least one item");
        }

        const payload = {
          ...header,
          items: pendingItems.map(({ medicine_name, ...item }) => item),
        };
        const result = await api("/api/donations", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast(`Donation #${result.donation_id} saved with ${result.items_inserted} items`);
        pendingItems = [];
        await loadDonations();
      } catch (error) {
        toast(errorMessage(error), "error");
        await refreshItemsTable();
      }
    });
  } catch (error) {
    showPanelError(body, error);
  }
}

async function handleDonationsAction(event) {
  const button = delegatedButton(event);
  if (!button || button.dataset.action !== "delete-donation") {
    return;
  }
  if (!window.confirm("Delete this donation?")) {
    return;
  }

  try {
    await api(`/api/donations/${encodeURIComponent(button.dataset.id)}`, { method: "DELETE" });
    toast("Deleted");
    await loadDonations();
  } catch (error) {
    toast(errorMessage(error), "error");
  }
}

/* ==========================================================================
   Distribution
   ========================================================================== */
function renderDistributionsTable(rows) {
  return tableHTML(rows, [
    { key: "distribution_id", label: "ID", className: "cell-id" },
    { key: "recipient_name", label: "Recipient", className: "cell-primary" },
    { key: "medicine_name", label: "Medicine" },
    { key: "batch_no", label: "Batch", className: "cell-num" },
    { key: "quantity_distributed", label: "Qty", className: "cell-num", fmt: (v) => badgeHTML(`${v} units`, "badge-teal") },
    { key: "distribution_date", label: "Date", fmt: fmtDateTime },
  ], null, "No distributions match your search.");
}

async function loadDistribution() {
  const body = document.getElementById("distribution-body");
  showLoading(body);

  try {
    const [items, recipients, distributions] = await Promise.all([
      api("/api/items/available"),
      api("/api/recipients"),
      api("/api/distributions"),
    ]);
    state.recipients = recipients;
    state.distributions = distributions;

    setHeadingPill("distribution-count-pill", `${distributions.length} distribution${distributions.length === 1 ? "" : "s"}`);

    const recipientOptions = recipients.map((recipient) => optionHTML(
      recipient.recipient_id,
      `${recipient.recipient_name} (${recipient.recipient_type})`,
      "",
    )).join("");
    const itemOptions = items.map((item) => `
      <option value="${esc(item.item_id)}" data-remaining="${esc(item.remaining_qty)}">
        ${esc(item.medicine_name)} — Batch ${esc(item.batch_no)} — ${esc(item.remaining_qty)} left (exp ${esc(fmtDate(item.expiry_date))})
      </option>`).join("");
    const noBatches = items.length === 0;

    body.innerHTML = `
      <div class="card card-accent">
        <div class="card-header">
          <div class="card-title-group">
            <span class="card-title-icon icon-teal">${ICONS.truck}</span>
            <h2>Distribute Medicine</h2>
          </div>
          <span class="card-count-pill">${items.length} valid batch${items.length === 1 ? "" : "es"} available</span>
        </div>
        <form id="distribution-form">
          <label><span class="label-text">Recipient <span class="req-star">*</span></span>
            <select name="recipient_id" required>
              <option value="">Select recipient</option>${recipientOptions}
            </select>
          </label>
          <label><span class="label-text">Available Batch <span class="req-star">*</span></span>
            <select name="item_id" id="dist-item-select" required>
              ${noBatches ? '<option value="">No available batches</option>' : `<option value="">Select batch</option>${itemOptions}`}
            </select>
          </label>
          <label><span class="label-text">Quantity <span class="req-star">*</span></span>
            <input name="quantity_distributed" type="number" min="1" required id="dist-qty-input" placeholder="Units to distribute">
            <span class="form-hint" id="dist-qty-hint"></span>
          </label>
          <label><span class="label-text">Distributed By</span><input name="distributed_by" placeholder="Staff member name"></label>
          <label><span class="label-text">Remarks</span><input name="remarks" placeholder="Optional delivery note"></label>
          <div class="form-actions">
            <button class="primary" type="submit"${noBatches ? " disabled" : ""}>${ICONS.send}<span>Distribute</span></button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <h2>Distribution History</h2>
            <span class="card-count-pill" id="dist-total-pill">${distributions.length} Total</span>
          </div>
          <div class="table-toolbar">
            <div class="search-box">
              ${ICONS.search}
              <input class="search-input" id="dist-search" type="search" placeholder="Search distributions..." aria-label="Search distribution history">
            </div>
          </div>
        </div>
        <div id="dist-table-container">${renderDistributionsTable(distributions)}</div>
      </div>`;

    document.getElementById("dist-search").addEventListener("input", (e) => {
      const q = (e.target.value || "").trim().toLowerCase();
      const filtered = state.distributions.filter((d) => !q || [d.distribution_id, d.recipient_name, d.medicine_name, d.batch_no, d.distribution_date]
        .some((val) => String(val ?? "").toLowerCase().includes(q)));
      document.getElementById("dist-table-container").innerHTML = renderDistributionsTable(filtered);
      const pill = document.getElementById("dist-total-pill");
      if (pill) {
        pill.textContent = filtered.length === state.distributions.length
          ? `${state.distributions.length} Total`
          : `${filtered.length} of ${state.distributions.length}`;
      }
    });

    const form = document.getElementById("distribution-form");
    const select = document.getElementById("dist-item-select");
    const quantity = document.getElementById("dist-qty-input");
    const hint = document.getElementById("dist-qty-hint");
    const syncMax = () => {
      const option = select.options[select.selectedIndex];
      const remaining = option ? option.dataset.remaining : "";
      if (remaining) {
        quantity.max = remaining;
        quantity.title = `Max ${remaining}`;
        if (hint) {
          hint.textContent = `Maximum ${remaining} units available in this batch.`;
        }
      } else {
        quantity.removeAttribute("max");
        quantity.removeAttribute("title");
        if (hint) {
          hint.textContent = "";
        }
      }
    };
    select.addEventListener("change", syncMax);
    syncMax();

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = formDataObject(form);
      try {
        requireText(data.recipient_id, "Recipient");
        requireText(data.item_id, "Available Batch");
        requireInt(data.quantity_distributed, "Quantity", 1);
        const selected = select.options[select.selectedIndex];
        const remaining = selected ? Number(selected.dataset.remaining) : NaN;
        const quantityValue = Number(data.quantity_distributed);
        if (Number.isFinite(remaining) && quantityValue > remaining) {
          throw new Error(`Only ${remaining} units available for this batch`);
        }

        await api("/api/distributions", {
          method: "POST",
          body: JSON.stringify(data),
        });
        toast("Distributed ✓");
        await loadDistribution();
      } catch (error) {
        toast(errorMessage(error), "error");
        await loadDistribution();
      }
    });
  } catch (error) {
    showPanelError(body, error);
  }
}

/* ==========================================================================
   Expiry Alerts
   ========================================================================== */
async function loadAlerts() {
  const body = document.getElementById("alerts-body");
  showLoading(body);

  try {
    const alerts = await api("/api/alerts/expiring");
    setAlertsDot(alerts.length);
    setHeadingPill("alerts-count-pill", `${alerts.length} expiring soon`);
    const pill = document.getElementById("alerts-count-pill");
    if (pill) {
      pill.className = alerts.length > 0 ? "heading-pill heading-pill-warn" : "heading-pill heading-pill-success";
    }

    body.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="card-title-icon ${alerts.length > 0 ? "icon-amber" : "icon-emerald"}">${alerts.length > 0 ? ICONS.alertLg : ICONS.check}</span>
            <div>
              <h2>Batches expiring within 30 days</h2>
              <p class="card-subtitle">Distribute these stock batches first to avoid medicine waste</p>
            </div>
          </div>
          <span class="card-count-pill">${alerts.length} Alert${alerts.length === 1 ? "" : "s"}</span>
        </div>
        ${alerts.length === 0
          ? `<div class="empty-state">
              <span class="empty-state-icon">${ICONS.checkCircle}</span>
              <div class="empty-state-title">No batches expiring soon</div>
              <div class="empty-state-sub">All active medicine stock has more than 30 days of shelf life remaining.</div>
            </div>`
          : tableHTML(alerts, [
            { key: "medicine_name", label: "Medicine", className: "cell-primary" },
            { key: "batch_no", label: "Batch", className: "cell-num" },
            { key: "remaining_qty", label: "Remaining", className: "cell-num", fmt: (v) => badgeHTML(`${v} units`, "badge-neutral") },
            { key: "expiry_date", label: "Expiry Date", fmt: fmtDate },
            { key: "expiry_date", label: "Urgency", fmt: daysUntilBadge },
          ])}
      </div>`;
  } catch (error) {
    showPanelError(body, error);
  }
}

/* ==========================================================================
   Inventory Log
   ========================================================================== */
function renderLogsTable(rows) {
  return tableHTML(rows, [
    { key: "log_id", label: "ID", className: "cell-id" },
    { key: "item_id", label: "Item", className: "cell-num" },
    { key: "action_type", label: "Action", fmt: logActionBadge },
    { key: "message", label: "Message" },
    { key: "logged_at", label: "When", fmt: fmtDateTime },
  ], null, "No log entries match your search.");
}

async function loadLogs() {
  const body = document.getElementById("logs-body");
  showLoading(body);

  try {
    const logs = await api("/api/logs");
    state.logs = logs;
    setHeadingPill("logs-count-pill", `${logs.length} entr${logs.length === 1 ? "y" : "ies"}`);

    body.innerHTML = `
      <div class="card">
        <div class="card-header">
          <div class="card-title-group">
            <span class="card-title-icon icon-indigo">${ICONS.clipboard}</span>
            <div>
              <h2>Inventory Log</h2>
              <p class="card-subtitle">Auto-filled by database triggers whenever stock changes</p>
            </div>
          </div>
          <div class="table-toolbar">
            <div class="search-box">
              ${ICONS.search}
              <input class="search-input" id="log-search" type="search" placeholder="Search logs..." aria-label="Search inventory logs">
            </div>
            <span class="card-count-pill" id="logs-total-pill">${logs.length} Total</span>
          </div>
        </div>
        <div id="logs-table-container">${logs.length === 0
          ? '<p class="empty-msg">No log entries yet.</p>'
          : renderLogsTable(logs)}</div>
      </div>`;

    document.getElementById("log-search").addEventListener("input", (e) => {
      const q = (e.target.value || "").trim().toLowerCase();
      const filtered = state.logs.filter((l) => !q || [l.log_id, l.item_id, l.action_type, l.message, l.logged_at]
        .some((val) => String(val ?? "").toLowerCase().includes(q)));
      document.getElementById("logs-table-container").innerHTML = renderLogsTable(filtered);
      const pill = document.getElementById("logs-total-pill");
      if (pill) {
        pill.textContent = filtered.length === state.logs.length
          ? `${state.logs.length} Total`
          : `${filtered.length} of ${state.logs.length}`;
      }
    });
  } catch (error) {
    showPanelError(body, error);
  }
}

document.addEventListener("DOMContentLoaded", init);
