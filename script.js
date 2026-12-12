const STORAGE_KEY = "gastromate-demo-v1";
const menuItems = [
  { id: "classic", name: "Firemní klasika", price: 690, emoji: "🥗", tag: "NEJOBLÍBENĚJŠÍ", description: "Sezónní menu, welcome drink a sladká tečka.", standard: true, recipe: { maso: .18, zelenina: .25, pecivo: .12, smetana: .04 } },
  { id: "garden", name: "Zahradní stůl", price: 790, emoji: "🥑", tag: "VEGETARIÁNSKÉ", description: "Lehké vegetariánské menu z lokálních surovin.", standard: true, recipe: { zelenina: .36, pecivo: .14, smetana: .05, ovoce: .1 } },
  { id: "chef", name: "Chef's selection", price: 1190, emoji: "🍽️", tag: "PREMIUM", description: "Degustační večer připravený naším šéfkuchařem.", standard: false, recipe: { maso: .22, zelenina: .2, pecivo: .1, smetana: .06, ovoce: .12 } },
  { id: "breakfast", name: "Ranní setkání", price: 420, emoji: "🥐", tag: "SNÍDANĚ", description: "Čerstvé pečivo, ovoce, káva a domácí pomazánky.", standard: true, recipe: { pecivo: .2, ovoce: .15, smetana: .04 } },
  { id: "bbq", name: "Letní zahradní party", price: 950, emoji: "🍢", tag: "VENKOVNÍ AKCE", description: "Grilované speciality a osvěžující sezonní přílohy.", standard: false, recipe: { maso: .28, zelenina: .3, pecivo: .1 } }
];
const initialStock = [
  { id: "maso", name: "Maso a ryby", emoji: "🥩", amount: 18, unit: "kg", surplus: 0 },
  { id: "zelenina", name: "Čerstvá zelenina", emoji: "🥬", amount: 24, unit: "kg", surplus: 0 },
  { id: "pecivo", name: "Pečivo", emoji: "🥖", amount: 12, unit: "kg", surplus: 0 },
  { id: "smetana", name: "Mléčné výrobky", emoji: "🥛", amount: 6, unit: "kg", surplus: 0 },
  { id: "ovoce", name: "Sezonní ovoce", emoji: "🍓", amount: 9, unit: "kg", surplus: 0 }
];
const roleOptions = [
  { id: "customer", name: "Klientský portál", short: "Zákazník", initials: "AK" },
  { id: "manager", name: "Manažer / Provozní", short: "Manažer", initials: "MN" },
  { id: "warehouse", name: "Skladník", short: "Skladník", initials: "SK" },
  { id: "chef", name: "Šéfkuchař", short: "Šéfkuchař", initials: "ŠK" },
  { id: "waiter", name: "Číšník / Realizace", short: "Číšník", initials: "ČR" }
];
const navByRole = {
  customer: [{ id: "overview", label: "Můj přehled", icon: "⌂" }, { id: "orders", label: "Moje poptávky", icon: "▤" }, { id: "menu", label: "Nabídka menu", icon: "♨" }],
  manager: [{ id: "overview", label: "Přehled", icon: "⌂" }, { id: "orders", label: "Zakázky", icon: "▤" }, { id: "calendar", label: "Kalendář", icon: "▦" }, { id: "finance", label: "Finance", icon: "◉" }],
  warehouse: [{ id: "overview", label: "Přehled skladu", icon: "⌂" }, { id: "orders", label: "Objednávky surovin", icon: "▤" }, { id: "stock", label: "Skladové zásoby", icon: "▦" }],
  chef: [{ id: "overview", label: "Kuchyně", icon: "⌂" }, { id: "orders", label: "Příprava akcí", icon: "♨" }, { id: "stock", label: "Skladové zásoby", icon: "▦" }],
  waiter: [{ id: "overview", label: "Realizace", icon: "⌂" }, { id: "orders", label: "Program akcí", icon: "▤" }, { id: "feedback", label: "Zpětná vazba", icon: "☆" }]
};
const pageNames = { overview: "Přehled", orders: "Zakázky", menu: "Nabídka menu", calendar: "Kalendář", finance: "Finance", stock: "Skladové zásoby", feedback: "Zpětná vazba" };
let state = loadState();
let activeRole = localStorage.getItem("gastromate-role") || "manager";
let activePage = "overview";
let currentRating = 0;
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (saved && Array.isArray(saved.orders) && Array.isArray(saved.stock)) return saved;
  } catch (error) {
    console.warn("Uložená data nelze načíst; aplikace se spustí s prázdným stavem.", error);
  }
  return { orders: [], stock: initialStock.map(item => ({ ...item })), activity: [] };
}
function persist() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
  catch (error) { notify("Změny se nepodařilo uložit. Zkontrolujte úložiště prohlížeče."); console.error(error); }
}
function money(value) { return new Intl.NumberFormat("cs-CZ", { style: "currency", currency: "CZK", maximumFractionDigits: 0 }).format(value || 0); }
function dateText(value, options = { day: "numeric", month: "short", year: "numeric" }) {
  return value ? new Intl.DateTimeFormat("cs-CZ", options).format(new Date(value + (value.length === 10 ? "T12:00:00" : ""))) : "—";
}
function nowDateInput(days = 0) { const date = new Date(); date.setDate(date.getDate() + days); return date.toISOString().slice(0, 10); }
function escapeHtml(value = "") { return String(value).replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char])); }
function activeUser() { return roleOptions.find(role => role.id === activeRole) || roleOptions[1]; }
function getMenu(id) { return menuItems.find(item => item.id === id); }
function logActivity(title, detail = "") {
  state.activity.unshift({ title, detail, at: new Date().toISOString() });
  state.activity = state.activity.slice(0, 12);
}
function notify(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  $("#toastRegion").append(toast);
  setTimeout(() => toast.remove(), 3600);
}
function getOrderStatus(order) {
  const status = {
    new: ["Nová poptávka", "orange"], manager_review: ["Vyžaduje nacenění", "orange"],
    offer_sent: ["Nabídka odeslána", "blue"], rejected: ["Nabídka odmítnuta", "red"],
    cancelled: ["Zrušeno", "red"], deposit_due: ["Čeká na zálohu", "orange"],
    ingredients: ["Objednat suroviny", "orange"], preparing: ["Příprava", "blue"],
    ready: ["Připraveno k realizaci", "green"], event_done: ["Čeká na vyúčtování", "blue"],
    final_due: ["Čeká na doplatek", "orange"], closed: ["Uzavřeno", "green"]
  };
  return status[order.status] || ["V procesu", "blue"];
}
function statusPill(order) {
  const [label, color] = getOrderStatus(order);
  return `<span class="status-pill ${color}">${label}</span>`;
}
function setupShell() {
  const select = $("#roleSelect");
  select.innerHTML = roleOptions.map(role => `<option value="${role.id}">${role.name}</option>`).join("");
  select.value = activeRole;
  const user = activeUser();
  $("#userAvatar").textContent = user.initials;
  $("#topAvatar").textContent = user.initials;
  $("#userName").textContent = activeRole === "customer" ? "Alexandra Křížová" : user.name;
  $("#userRole").textContent = activeRole === "customer" ? "Klientský účet" : "Gastromate · interní tým";
  $("#todayLabel").textContent = new Intl.DateTimeFormat("cs-CZ", { weekday: "short", day: "numeric", month: "long" }).format(new Date());
  const nav = navByRole[activeRole];
  if (!nav.some(item => item.id === activePage)) activePage = "overview";
  $("#breadcrumbCurrent").textContent = pageNames[activePage] || nav.find(item => item.id === activePage)?.label || "Přehled";
  $("#mainNav").innerHTML = nav.map(item => `<button class="nav-link ${activePage === item.id ? "active" : ""}" data-page="${item.id}"><span class="nav-icon">${item.icon}</span><span>${item.label}</span>${item.id === "orders" && activeRole !== "customer" && pendingCount() ? `<span class="nav-count">${pendingCount()}</span>` : ""}</button>`).join("");
}
function pendingCount() { return state.orders.filter(order => ["new", "manager_review", "ingredients", "event_done", "final_due"].includes(order.status)).length; }
function render() {
  setupShell();
  const pages = {
    overview: renderOverview, orders: renderOrders, menu: renderMenu,
    calendar: renderCalendar, finance: renderFinance, stock: renderStock, feedback: renderFeedback
  };
  $("#view").innerHTML = (pages[activePage] || renderOverview)();
  bindViewEvents();
}
function heading(kicker, title, subtitle, action = "") {
  return `<div class="page-heading"><div><div class="eyebrow">${kicker}</div><h1>${title}</h1><p class="subtitle">${subtitle}</p></div>${action}</div>`;
}
function metric(label, value, note, icon) {
  return `<div class="metric-card"><div class="metric-top"><span>${label}</span><span class="metric-icon">${icon}</span></div><div class="metric-value">${value}</div><div class="metric-note">${note}</div></div>`;
}
function emptyState(icon, title, text, action = "") {
  return `<div class="empty-state"><div class="empty-icon">${icon}</div><strong>${title}</strong><p>${text}</p>${action ? `<div class="spacer-top">${action}</div>` : ""}</div>`;
}
function listPanel(title, subtitle, orders, linkPage = "orders") {
  const body = orders.length ? `<div class="activity-list">${orders.slice(0, 4).map(order => `<div class="activity-item"><span class="activity-dot"></span><div style="flex:1"><strong>${escapeHtml(order.clientName || order.company)}</strong><span>${dateText(order.date)} · ${order.guests} osob · ${escapeHtml(getMenu(order.menuId)?.name || "Menu")}</span></div>${statusPill(order)}</div>`).join("")}</div>` : emptyState("▤", "Zatím tu nic není", "Nové akce se zobrazí hned po vytvoření.");
  return `<section class="panel"><div class="panel-heading"><div><h2>${title}</h2><p>${subtitle}</p></div><button class="text-button" data-page="${linkPage}">Zobrazit vše →</button></div>${body}</section>`;
}
function renderOverview() {
  if (activeRole === "customer") return renderCustomerHome();
  if (activeRole === "warehouse") return renderWarehouseHome();
  if (activeRole === "chef") return renderChefHome();
  if (activeRole === "waiter") return renderWaiterHome();
  return renderManagerHome();
}
function renderManagerHome() {
  const monthOrders = state.orders.filter(order => order.status !== "cancelled" && new Date(order.date).getMonth() === new Date().getMonth());
  const value = monthOrders.reduce((sum, order) => sum + order.total, 0);
  const needsAction = state.orders.filter(order => ["new", "manager_review", "event_done", "final_due"].includes(order.status));
  const today = new Intl.DateTimeFormat("cs-CZ", { weekday: "long", day: "numeric", month: "long" }).format(new Date()).toLocaleUpperCase("cs-CZ");
  const headingHtml = heading(today, "Dobrý den, týme 👋", "Tady je dnešní přehled vašich firemních akcí.", `<button class="primary-button" data-action="new-order">＋ Nová poptávka</button>`);
  const hero = `<section class="hero"><div class="hero-content"><div class="eyebrow">ŘÍZENÍ FIREMNÍCH AKCÍ</div><h2>Každá akce. Bez jediného zádrhelu.</h2><p>Od první poptávky až po závěrečné poděkování — vše přehledně na jednom místě.</p><button class="primary-button" data-page="orders">Přejít na zakázky <span>→</span></button></div><div class="hero-visual"><span>🍽️</span></div></section>`;
  const metrics = `<div class="metric-grid">${metric("Akce tento měsíc", monthOrders.length, "aktivní i dokončené zakázky", "▦")}${metric("Čeká na vaši akci", needsAction.length, "poptávky a kroky k vyřízení", "◷")}${metric("Hodnota zakázek", money(value), "celková hodnota tento měsíc", "↗")}${metric("Uzavřené akce", state.orders.filter(order => order.status === "closed").length, "úspěšně vypořádané zakázky", "✓")}</div>`;
  const actionsBody = needsAction.length ? `<div class="activity-list">${needsAction.slice(0, 4).map(order => `<div class="activity-item"><span class="activity-dot"></span><div style="flex:1"><strong>${escapeHtml(order.company)}</strong><span>${escapeHtml(order.clientName)} · ${dateText(order.date)}</span></div>${statusPill(order)}</div>`).join("")}</div>` : emptyState("✓", "Vše je vyřízeno", "Jakmile přijde nová poptávka nebo bude potřeba váš zásah, uvidíte ji zde.", `<button class="secondary-button small-button" data-page="orders">Zobrazit zakázky</button>`);
  const rightPanel = `<section class="panel"><div class="panel-heading"><div><h2>Vyžaduje pozornost</h2><p>Úkoly, které čekají na další krok</p></div></div>${actionsBody}</section>`;
  const progress = `<section class="panel progress-panel"><div class="panel-heading"><div><h2>Průběh zakázek</h2><p>Aktuální stav všech poptávek</p></div></div>${progressBars()}</section>`;
  return headingHtml + hero + metrics + `<div class="content-grid">${listPanel("Nedávné zakázky", "Přehled vašich posledních akcí", [...state.orders].sort((a,b) => b.createdAt.localeCompare(a.createdAt)))}<div>${rightPanel}${progress}</div></div>`;
}
function progressBars() {
  const total = state.orders.filter(order => order.status !== "cancelled" && order.status !== "rejected").length;
  const steps = [["Poptávka a nabídka", ["new", "manager_review", "offer_sent", "deposit_due"]], ["Příprava a realizace", ["ingredients", "preparing", "ready", "event_done"]], ["Vyúčtování a uzavření", ["final_due", "closed"]]];
  return steps.map(([label, statuses]) => {
    const count = state.orders.filter(order => statuses.includes(order.status)).length;
    return `<div class="progress-row"><span>${label}</span><strong>${count} ${total ? `z ${total}` : ""}</strong></div><div class="progress-track"><div class="progress-fill" style="width:${total ? count / total * 100 : 0}%"></div></div>`;
  }).join("");
}
function renderCustomerHome() {
  const mine = state.orders.filter(order => order.email.toLowerCase() === "alexandra@novafirma.cz" || order.customerAccount);
  const outstanding = mine.filter(order => !["closed", "cancelled", "rejected"].includes(order.status));
  const active = outstanding[0];
  const feedbackPending = mine.find(order => order.status === "closed" && !order.feedback && !order.feedbackExpired);
  const hero = `<section class="hero"><div class="hero-content"><div class="eyebrow">VÁŠ KLIENTSKÝ PORTÁL</div><h2>Plánujte příjemné chvíle. Zbytek nechte na nás.</h2><p>Vyberte si termín a menu. Nabídku i další kroky najdete pohodlně na jednom místě.</p><button class="primary-button" data-action="new-order">＋ Poptat firemní akci</button></div><div class="hero-visual"><span>🥂</span></div></section>`;
  const metrics = `<div class="metric-grid">${metric("Moje poptávky", mine.length, "všechny vaše akce", "▤")}${metric("Probíhající akce", outstanding.length, "poptávky a potvrzené akce", "◷")}${metric("Další termín", active ? dateText(active.date, { day: "numeric", month: "short" }) : "—", active ? escapeHtml(active.company) : "zatím žádná akce", "▦")}${metric("Otevřená platba", money(mine.filter(order => ["deposit_due", "final_due"].includes(order.status)).reduce((sum, order) => sum + (order.status === "deposit_due" ? order.deposit : order.total - order.deposit), 0)), "čeká na úhradu", "◉")}</div>`;
  const action = active ? `<section class="panel"><div class="panel-heading"><div><h2>Další krok</h2><p>Vaše akce je v dobrých rukou</p></div>${statusPill(active)}</div>${customerOrderAction(active)}</section>` :
    feedbackPending ? `<section class="panel"><div class="panel-heading"><div><h2>Jak se vám akce líbila?</h2><p>Pomozte nám připravit ještě lepší zážitek.</p></div>${statusPill(feedbackPending)}</div><p class="subtitle">${escapeHtml(feedbackPending.company)} · ${dateText(feedbackPending.date)}</p><button type="button" class="soft-button small-button spacer-top" data-action="feedback" data-id="${feedbackPending.id}">Ohodnotit akci</button></section>` :
    `<section class="panel">${emptyState("🥂", "Pojďme naplánovat vaši akci", "Zvolte termín a menu. Ozveme se s cenovou nabídkou.", `<button class="primary-button" data-action="new-order">Vytvořit poptávku</button>`)}</section>`;
  return heading("KLIENTSKÝ PORTÁL", "Vítejte zpět, Alexandro", "Sledujte své poptávky a plánujte další nezapomenutelnou akci.") + hero + metrics + `<div class="content-grid">${listPanel("Moje akce", "Přehled vašich poptávek a objednávek", mine)}${action}</div>`;
}
function customerOrderAction(order) {
  const buttons = order.status === "offer_sent" ? `<div class="action-row spacer-top"><button type="button" class="primary-button small-button" data-action="accept-offer" data-id="${order.id}">Potvrdit nabídku</button><button type="button" class="secondary-button small-button" data-action="reject-offer" data-id="${order.id}">Odmítnout</button></div>` :
    order.status === "deposit_due" ? `<p class="subtitle spacer-top">Záloha 50 %: <strong>${money(order.deposit)}</strong></p><button type="button" class="primary-button small-button spacer-top" data-action="pay-deposit" data-id="${order.id}">Uhradit zálohu</button>` :
    order.status === "final_due" ? `<p class="subtitle spacer-top">Doplatek: <strong>${money(order.total - order.deposit)}</strong></p><button type="button" class="primary-button small-button spacer-top" data-action="pay-final" data-id="${order.id}">Uhradit doplatek</button>` :
    order.status === "closed" ? `<button type="button" class="soft-button small-button spacer-top" data-action="feedback" data-id="${order.id}">Ohodnotit akci</button>` : `<p class="subtitle spacer-top">O dalším kroku vás budeme informovat. Vše zařizujeme za vás.</p>`;
  return `<div><strong style="font-size:12px">${escapeHtml(order.company)}</strong><p class="subtitle" style="margin-top:5px">${dateText(order.date)} · ${order.guests} osob · ${money(order.total)}</p>${buttons}<div class="timeline">${timeline(order)}</div></div>`;
}
function timeline(order) {
  const stages = [["Poptávka odeslána", true], ["Nabídka a potvrzení", ["deposit_due", "ingredients", "preparing", "ready", "event_done", "final_due", "closed"].includes(order.status)], ["Záloha a příprava", ["ingredients", "preparing", "ready", "event_done", "final_due", "closed"].includes(order.status)], ["Vaše akce", ["event_done", "final_due", "closed"].includes(order.status)], ["Vyúčtování a zpětná vazba", order.status === "closed"]];
  return stages.map(([label, done]) => `<div class="timeline-step ${done ? "done" : ""}"><span class="timeline-marker"></span><div><strong>${label}</strong><span>${done ? "Dokončeno" : "Další krok"}</span></div></div>`).join("");
}
function renderWarehouseHome() {
  const needs = state.orders.filter(order => order.status === "ingredients");
  const totalLow = state.stock.filter(item => item.amount < 8).length;
  return heading("SKLAD A DODÁVKY", "Přehled skladu", "Suroviny, které je potřeba objednat, a stav zásob.") +
    `<div class="metric-grid">${metric("Čeká na objednání", needs.length, "akce s nedostatkem surovin", "▤")}${metric("Položky s nízkou zásobou", totalLow, "doporučujeme doplnit", "◷")}${metric("Aktuální zásoby", state.stock.length, "sledovaných kategorií", "▦")}${metric("Doručení k převzetí", needs.filter(order => order.deliveryOrdered).length, "čeká na příjemku", "↗")}</div>` +
    `<div class="content-grid">${renderReorderPanel(needs)}${renderStockPreview()}</div>`;
}
function renderReorderPanel(needs) {
  const body = needs.length ? needs.map(order => `<div class="task-card"><h3>${escapeHtml(order.company)} · ${dateText(order.date)}</h3><p>${missingIngredients(order).map(item => `${item.name}: ${item.missing.toFixed(1)} kg`).join(" · ") || "Suroviny jsou dostupné, rezervace čeká na potvrzení."}</p><div class="action-row">${order.deliveryOrdered ? `<span class="status-pill blue">Objednáno · čeká na dodání</span><button class="soft-button small-button" data-action="receive-delivery" data-id="${order.id}">Potvrdit příjemku</button>` : `<button class="primary-button small-button" data-action="order-ingredients" data-id="${order.id}">Odeslat objednávku</button>`}</div></div>`).join("") : emptyState("✓", "Všechny objednávky jsou vyřízené", "Nové požadavky na suroviny se zobrazí zde.");
  return `<section class="panel"><div class="panel-heading"><div><h2>Návrhy objednávek</h2><p>Suroviny vypočítané podle receptur a počtu hostů</p></div></div>${body}</section>`;
}
function renderStockPreview() {
  return `<section class="panel"><div class="panel-heading"><div><h2>Stav zásob</h2><p>Aktuální množství ve skladu</p></div><button class="text-button" data-page="stock">Detail →</button></div>${stockList().slice(0, 4).join("")}</section>`;
}
function renderChefHome() {
  const queue = state.orders.filter(order => ["ingredients", "preparing", "ready"].includes(order.status));
  const upcoming = state.orders.filter(order => ["ingredients", "preparing", "ready"].includes(order.status)).sort((a,b) => a.date.localeCompare(b.date));
  return heading("KUCHYNĚ A RECEPTURY", "Dobré ráno, šéfkuchaři 👨‍🍳", "Přehled přípravy a spotřeby surovin pro nadcházející akce.") +
    `<div class="metric-grid">${metric("Ve frontě kuchyně", queue.length, "potvrzené akce k přípravě", "♨")}${metric("Nejbližší akce", upcoming[0] ? dateText(upcoming[0].date, { day: "numeric", month: "short" }) : "—", upcoming[0]?.company || "žádná naplánovaná", "▦")}${metric("Rezervované suroviny", upcoming.length, "receptury přepočítány", "▤")}${metric("Dokončená příprava", state.orders.filter(order => order.status === "ready").length, "připraveno k servisu", "✓")}</div>` +
    `<section class="panel"><div class="panel-heading"><div><h2>Fronta přípravy</h2><p>Přepočítané receptury podle potvrzených zakázek</p></div></div>${queue.length ? `<div class="kitchen-list">${queue.map(order => `<div class="task-card"><h3>${escapeHtml(order.company)}</h3><p>${dateText(order.date)} · ${order.guests} osob · ${escapeHtml(getMenu(order.menuId)?.name || "")}</p><p>${ingredientSummary(order)}</p><div class="action-row">${order.status === "ingredients" && missingIngredients(order).length ? `<span class="status-pill orange">Čeká na suroviny</span>` : order.status === "ingredients" ? `<button class="primary-button small-button" data-action="start-prep" data-id="${order.id}">Zahájit přípravu</button>` : order.status === "preparing" ? `<button class="primary-button small-button" data-action="mark-ready" data-id="${order.id}">Příprava dokončena</button>` : `<span class="status-pill green">Připraveno k servisu</span>`}</div></div>`).join("")}</div>` : emptyState("♨", "Kuchyně je zatím bez úkolů", "Příprava se zařadí po přijetí zálohy a zajištění surovin.")}</section>`;
}
function renderWaiterHome() {
  const events = state.orders.filter(order => ["ready", "event_done"].includes(order.status)).sort((a,b) => a.date.localeCompare(b.date));
  return heading("SERVIS A REALIZACE", "Přehled realizace", "Akce připravené k servisu a předání k vyúčtování.") +
    `<div class="metric-grid">${metric("Připravené akce", events.filter(order => order.status === "ready").length, "čekají na dokončení servisu", "♨")}${metric("Dokončené akce", state.orders.filter(order => ["event_done", "final_due", "closed"].includes(order.status)).length, "předané k vyúčtování", "✓")}${metric("Nejbližší termín", events[0] ? dateText(events[0].date, { day: "numeric", month: "short" }) : "—", events[0]?.company || "žádná akce", "▦")}${metric("Zpětná vazba", state.orders.filter(order => order.status === "closed" && !order.feedback).length, "čeká na odpověď klienta", "☆")}</div>` +
    `<section class="panel"><div class="panel-heading"><div><h2>Program akcí</h2><p>Ověřte připravenost a po skončení předejte zakázku k vyúčtování</p></div><button class="text-button" data-page="orders">Všechny akce →</button></div>${events.length ? events.map(order => `<div class="order-card"><div class="order-main"><strong>${escapeHtml(order.company)}</strong><span>${dateText(order.date)} · ${order.guests} hostů · ${escapeHtml(order.venue)}</span></div>${statusPill(order)}<div class="action-row">${order.status === "ready" ? `<button class="primary-button small-button" data-action="complete-event" data-id="${order.id}">Akce dokončena</button>` : `<span class="muted" style="font-size:9px">Čeká na vyúčtování</span>`}</div></div>`).join("") : emptyState("♧", "Zatím žádné akce k realizaci", "Potvrzené akce se zobrazí po zajištění všech surovin.")}</section>`;
}
function renderOrders() {
  const orders = activeRole === "customer" ? state.orders.filter(order => order.email.toLowerCase() === "alexandra@novafirma.cz" || order.customerAccount) : state.orders;
  const title = activeRole === "customer" ? "Moje poptávky" : activeRole === "chef" ? "Příprava akcí" : activeRole === "waiter" ? "Program akcí" : activeRole === "warehouse" ? "Objednávky surovin" : "Přehled zakázek";
  const subtitle = activeRole === "customer" ? "Sledujte stav nabídek, záloh a realizace vašich akcí." : "Všechny firemní akce od první poptávky až po uzavření.";
  const action = activeRole === "customer" ? `<button class="primary-button" data-action="new-order">＋ Nová poptávka</button>` : "";
  let visibleOrders = orders;
  if (activeRole === "chef") visibleOrders = orders.filter(order => ["ingredients", "preparing", "ready"].includes(order.status));
  if (activeRole === "waiter") visibleOrders = orders.filter(order => ["ready", "event_done", "final_due", "closed"].includes(order.status));
  if (activeRole === "warehouse") visibleOrders = orders.filter(order => order.status === "ingredients");
  const rows = visibleOrders.map(order => `<tr><td><strong>${escapeHtml(order.company)}</strong><br><span class="muted">${escapeHtml(order.clientName)}</span></td><td>${dateText(order.date)}</td><td>${order.guests} osob</td><td>${escapeHtml(getMenu(order.menuId)?.name || "—")}</td><td>${statusPill(order)}</td><td>${money(order.total)}</td><td><button class="secondary-button small-button" data-action="order-detail" data-id="${order.id}">Detail</button></td></tr>`).join("");
  const table = visibleOrders.length ? `<div class="table-card"><div class="table-toolbar"><div style="font-size:11px;font-weight:600">${visibleOrders.length} ${visibleOrders.length === 1 ? "zakázka" : "zakázek"}</div><div class="search-box"><input type="search" id="orderSearch" placeholder="Hledat zakázku…" aria-label="Hledat zakázku"></div></div><div class="table-wrap"><table><thead><tr><th>CLIENT / FIRMA</th><th>TERMÍN</th><th>HOSTÉ</th><th>MENU</th><th>STAV</th><th>HODNOTA</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>` : `<section class="panel">${emptyState("▤", "Zatím tu nejsou žádné zakázky", activeRole === "customer" ? "Zadejte poptávku a nabídku vám připravíme co nejdříve." : "Nové poptávky a úkoly se zobrazí automaticky.")}</section>`;
  return heading(activeRole === "customer" ? "KLIENTSKÝ PORTÁL" : "SPRÁVA AKCÍ", title, subtitle, action) + table;
}
function renderMenu() {
  return heading("KATALOG SLUŽEB", "Menu pro každou příležitost", "Vyberte si z našich ověřených balíčků. Cena je uvedena za osobu.", activeRole === "customer" ? `<button class="primary-button" data-action="new-order">Poptat akci →</button>` : "") +
    `<div class="catalog-grid">${menuItems.map(item => `<article class="menu-card"><div class="menu-art"><span class="menu-label">${item.tag}</span>${item.emoji}</div><div class="menu-info"><h3>${item.name}</h3><p>${item.description}</p><div class="menu-price"><strong>${money(item.price)}<span class="muted"> / osoba</span></strong><span>${item.standard ? "Standardní nabídka" : "Individuální nabídka"}</span></div></div></article>`).join("")}</div>`;
}
function renderCalendar() {
  const month = new Intl.DateTimeFormat("cs-CZ", { month: "long", year: "numeric" }).format(new Date());
  const dates = state.orders.filter(order => !["cancelled", "rejected"].includes(order.status)).sort((a,b) => a.date.localeCompare(b.date));
  return heading("KAPACITY A TERMÍNY", "Kalendář akcí", `Přehled potvrzených termínů · ${month}`, `<button class="primary-button" data-action="new-order">＋ Nová poptávka</button>`) +
    `<section class="panel"><div class="panel-heading"><div><h2>Naplánované akce</h2><p>Termíny s aktivní rezervací</p></div><span class="status-pill green">${dates.length} rezervací</span></div>${dates.length ? dates.map(order => `<div class="order-card"><div class="metric-icon">${new Date(order.date + "T12:00:00").getDate()}</div><div class="order-main"><strong>${escapeHtml(order.company)}</strong><span>${dateText(order.date)} · ${order.guests} hostů · ${escapeHtml(order.venue)}</span></div>${statusPill(order)}<span class="order-price">${money(order.total)}</span></div>`).join("") : emptyState("▦", "Kalendář je zatím volný", "Vytvořte poptávku a rezervovaný termín se zobrazí zde.")}</section>`;
}
function renderFinance() {
  const docs = state.orders.filter(order => order.depositPaid || order.finalPaid || order.depositDue || order.status === "deposit_due" || order.status === "final_due");
  const revenue = state.orders.reduce((sum, order) => sum + (order.depositPaid ? order.deposit : 0) + (order.finalPaid ? order.total - order.deposit : 0), 0);
  return heading("FAKTURACE A PLATBY", "Finance", "Přehled zálohových faktur, doplatků a uzavřených zakázek.") +
    `<div class="metric-grid">${metric("Přijaté platby", money(revenue), "zálohy a uhrazené doplatky", "↗")}${metric("Čeká na zálohu", state.orders.filter(order => order.status === "deposit_due").length, "lhůta úhrady 3 dny", "◷")}${metric("Čeká na doplatek", state.orders.filter(order => order.status === "final_due").length, "po dokončení akce", "◉")}${metric("Uzavřené zakázky", state.orders.filter(order => order.status === "closed").length, "účetní a skladová uzávěrka", "✓")}</div>` +
    `<section class="panel"><div class="panel-heading"><div><h2>Doklady a platby</h2><p>Automaticky generované faktury a evidence hotovostních plateb</p></div></div>${docs.length ? docs.map(order => `<div class="order-card"><div class="order-main"><strong>${escapeHtml(order.company)} · ${order.invoiceType || "Zálohová faktura"}</strong><span>VS ${order.variableSymbol || "—"} · ${dateText(order.date)} · ${order.paymentMethod || "Bankovní převod"}</span></div><div class="order-card-right"><span>${money(order.status === "final_due" ? order.total - order.deposit : order.deposit)}</span>${statusPill(order)}</div>${order.status === "final_due" ? `<button class="soft-button small-button" data-action="register-cash" data-id="${order.id}">Zaevidovat hotovost</button>` : ""}</div>`).join("") : emptyState("◉", "Zatím žádné vystavené doklady", "Faktury se vytvoří po potvrzení nabídky a po realizaci akce.")}</section>`;
}
function stockList() {
  return state.stock.map(item => {
    const low = item.amount < 8;
    const percent = Math.max(4, Math.min(100, item.amount / 30 * 100));
    return `<div class="stock-card"><div class="stock-card-top"><span class="stock-emoji">${item.emoji}</span>${low ? `<span class="status-pill orange">Nízký stav</span>` : `<span class="status-pill green">Skladem</span>`}</div><strong>${item.name}</strong><div class="stock-amount">${item.amount.toFixed(1)} ${item.unit} <small>skladem</small></div><div class="stock-bar ${low ? "low" : ""}"><span style="width:${percent}%"></span></div></div>`;
  });
}
function renderStock() {
  return heading("SKLADOVÉ HOSPODÁŘSTVÍ", "Skladové zásoby", "Aktuální množství a dostupnost surovin pro plánované akce.") +
    `<div class="stock-grid">${stockList().join("")}</div><section class="panel spacer-top"><div class="panel-heading"><div><h2>Normy receptur</h2><p>Spotřeba na jednu porci · automatický propočet při potvrzení zálohy</p></div></div>${menuItems.map(item => `<div class="activity-item"><span class="activity-dot"></span><div style="flex:1"><strong>${item.name}</strong><span>${Object.entries(item.recipe).map(([id, amount]) => `${state.stock.find(stock => stock.id === id)?.name}: ${amount} kg`).join(" · ")}</span></div><span class="muted" style="font-size:9px">${money(item.price)} / osoba</span></div>`).join("")}</section>`;
}
function renderFeedback() {
  const closed = state.orders.filter(order => order.status === "closed");
  return heading("ZÁKAZNICKÁ ZKUŠENOST", "Zpětná vazba", "Ohlédnutí za akcemi a hodnocení od vašich klientů.") +
    `<div class="metric-grid">${metric("Uzavřené akce", closed.length, "dokončené zakázky", "✓")}${metric("Odeslané dotazníky", closed.length, "klientské žádosti o hodnocení", "☆")}${metric("Vyplněné dotazníky", closed.filter(order => order.feedback).length, "odpovědi klientů", "✎")}${metric("Průměrné hodnocení", averageRating(closed), "z 5 hvězdiček", "★")}</div>` +
    `<section class="panel"><div class="panel-heading"><div><h2>Hodnocení klientů</h2><p>Odpovědi a komentáře po realizaci</p></div></div>${closed.length ? closed.map(order => `<div class="activity-item"><span class="activity-dot"></span><div style="flex:1"><strong>${escapeHtml(order.company)} ${order.feedback ? "· " + "★".repeat(order.feedback.rating) : ""}</strong><span>${order.feedback ? escapeHtml(order.feedback.comment || "Bez komentáře") : "Čeká na zpětnou vazbu · " + escapeHtml(order.email)}</span></div><span class="muted" style="font-size:9px">${dateText(order.date)}</span></div>`).join("") : emptyState("☆", "Zpětná vazba se objeví po akci", "Po zaplacení doplatku systém odešle klientovi dotazník.")}</section>`;
}
function averageRating(orders) {
  const ratings = orders.filter(order => order.feedback).map(order => order.feedback.rating);
  return ratings.length ? (ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length).toFixed(1) : "—";
}
function missingIngredients(order) {
  const item = getMenu(order.menuId);
  if (!item) return [];
  return Object.entries(item.recipe).map(([id, perPerson]) => {
    const stock = state.stock.find(entry => entry.id === id);
    const reserved = state.orders.filter(other => other.id !== order.id && ["ingredients", "preparing", "ready"].includes(other.status)).reduce((sum, other) => sum + ((getMenu(other.menuId)?.recipe[id] || 0) * other.guests), 0);
    const available = Math.max(0, (stock?.amount || 0) - reserved);
    const needed = perPerson * order.guests;
    return { id, name: stock?.name || id, needed, missing: Math.max(0, needed - available), unit: stock?.unit || "kg" };
  }).filter(item => item.missing > 0);
}
function ingredientSummary(order) {
  const item = getMenu(order.menuId);
  return item ? Object.entries(item.recipe).map(([id, amount]) => `${state.stock.find(stock => stock.id === id)?.name || id} ${(amount * order.guests).toFixed(1)} kg`).join(" · ") : "Receptura není dostupná";
}
function bindViewEvents() {
  $$("[data-page]").forEach(button => button.addEventListener("click", () => { activePage = button.dataset.page; render(); }));
  $$("[data-action]").forEach(button => button.addEventListener("click", () => handleAction(button.dataset.action, button.dataset.id)));
  const search = $("#orderSearch");
  if (search) search.addEventListener("input", () => {
    const query = search.value.toLowerCase();
    $$("#view tbody tr").forEach(row => row.hidden = !row.textContent.toLowerCase().includes(query));
  });
}
function openModal(title, subtitle, body, onSubmit, submitLabel = "Potvrdit") {
  const root = $("#modalRoot");
  root.innerHTML = `<div class="modal-backdrop"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><header class="modal-header"><div><h2 id="modalTitle">${title}</h2><p>${subtitle}</p></div><button class="modal-close" type="button" aria-label="Zavřít">×</button></header><form class="modal-body" id="modalForm">${body}<div class="modal-actions"><button type="button" class="secondary-button" data-close>Zrušit</button><button class="primary-button" type="submit">${submitLabel}</button></div></form></section></div>`;
  const close = () => { root.innerHTML = ""; };
  $(".modal-close", root).addEventListener("click", close);
  $("[data-close]", root).addEventListener("click", close);
  $(".modal-backdrop", root).addEventListener("click", event => { if (event.target.classList.contains("modal-backdrop")) close(); });
  $("#modalForm", root).addEventListener("submit", event => { event.preventDefault(); if (onSubmit(new FormData(event.currentTarget)) !== false) close(); });
  const first = $("input,select,textarea", root);
  if (first) first.focus();
}
function modalField(label, name, type, options = {}) {
  const required = options.required === false ? "" : "required";
  const cls = options.full ? " full" : "";
  const hint = options.hint ? `<span class="field-hint">${options.hint}</span>` : "";
  const id = `field-${name}`;
  let control;
  if (type === "select") control = `<select id="${id}" name="${name}" ${required}>${options.items.map(item => `<option value="${item.id}">${item.label}</option>`).join("")}</select>`;
  else if (type === "textarea") control = `<textarea id="${id}" name="${name}" ${required} placeholder="${options.placeholder || ""}"></textarea>`;
  else control = `<input id="${id}" name="${name}" type="${type}" ${required} ${options.min ? `min="${options.min}"` : ""} ${options.max ? `max="${options.max}"` : ""} ${options.value ? `value="${options.value}"` : ""} placeholder="${options.placeholder || ""}">`;
  return `<div class="field${cls}"><label for="${id}">${label}</label>${control}${hint}</div>`;
}
function newOrderModal() {
  const availableMenus = menuItems.map(item => ({ id: item.id, label: `${item.name} · ${money(item.price)} / osoba${item.standard ? "" : " · individuální nabídka"}` }));
  const defaultDate = nowDateInput(10);
  const defaultDateMax = nowDateInput(365);
  const occupiedDates = state.orders.filter(order => !["cancelled", "rejected"].includes(order.status)).map(order => dateText(order.date, { day: "numeric", month: "long" })).join(", ");
  const body = `<div class="form-grid">${modalField("Jméno a příjmení", "clientName", "text", { placeholder: "Alexandra Křížová" })}${modalField("Firma", "company", "text", { placeholder: "Název společnosti" })}${modalField("E-mail", "email", "email", { placeholder: "jmeno@firma.cz" })}${modalField("Telefon", "phone", "tel", { placeholder: "+420 700 000 000" })}${modalField("Termín akce", "date", "date", { value: defaultDate, min: nowDateInput(7), max: defaultDateMax, hint: "Termín je možné poptat nejdříve za 7 dní." })}${modalField("Počet hostů", "guests", "number", { value: "30", min: "1", max: "500" })}${modalField("Menu", "menuId", "select", { items: availableMenus, full: true })}${modalField("Místo konání", "venue", "text", { placeholder: "Adresa nebo název prostoru", full: true })}${modalField("Poznámka k akci", "note", "textarea", { required: false, placeholder: "Speciální přání, alergie nebo další informace", full: true })}</div><div class="inline-note spacer-top">${occupiedDates ? `Již rezervované termíny: ${occupiedDates}. ` : ""}Standardní nabídku připravíme automaticky. U větších a individuálních akcí ji zpracuje náš manažer.</div>`;
  openModal("Poptat firemní akci", "Vyplňte základní informace. Nabídku vám připravíme obratem.", body, form => {
    const data = Object.fromEntries(form.entries());
    if (!data.email || !data.email.includes("@")) { notify("Zadejte platnou e-mailovou adresu."); return false; }
    const date = new Date(data.date + "T12:00:00");
    const guests = Number(data.guests);
    if (!Number.isFinite(date.getTime()) || date < new Date(nowDateInput(7) + "T00:00:00")) { notify("Vybraný termín musí být alespoň 7 dní od dneška."); return false; }
    if (state.orders.some(order => order.date === data.date && !["cancelled", "rejected"].includes(order.status))) { notify("Tento termín je již rezervovaný. Vyberte prosím jiný volný termín."); return false; }
    if (!Number.isInteger(guests) || guests < 1 || guests > 500) { notify("Počet hostů musí být celé číslo od 1 do 500."); return false; }
    const selected = getMenu(data.menuId);
    const standard = guests <= 50 && selected.standard && date >= new Date(nowDateInput(7) + "T00:00:00");
    const order = {
      id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      clientName: data.clientName.trim(), company: data.company.trim(), email: data.email.trim(),
      phone: data.phone.trim(), date: data.date, guests, menuId: data.menuId, venue: data.venue.trim(),
      note: data.note.trim(), standard, total: selected.price * guests, deposit: Math.round(selected.price * guests * .5),
      status: standard ? "offer_sent" : "manager_review", createdAt: new Date().toISOString(),
      customerAccount: activeRole === "customer", offerSentAt: standard ? new Date().toISOString() : null,
      variableSymbol: String(Date.now()).slice(-8), feedback: null
    };
    state.orders.unshift(order);
    logActivity(standard ? "Automaticky vytvořená cenová nabídka" : "Poptávka předána manažerovi k nacenění", `${order.company} · ${order.guests} hostů`);
    persist();
    activePage = activeRole === "customer" ? "orders" : "orders";
    render();
    if (standard) notify(`Poptávka zaevidována. Nabídka ${money(order.total)} byla připravena automaticky.`);
    else notify("Poptávka je v manažerské frontě pro individuální nacenění.");
  }, "Odeslat poptávku");
}
function findOrder(id) { return state.orders.find(order => order.id === id); }
function handleAction(action, id) {
  const order = id ? findOrder(id) : null;
  if (action === "new-order") return newOrderModal();
  if (action === "order-detail" && order) return showOrderDetail(order);
  if (!order) return;
  if (action === "download-offer") return printDocument(order, "offer");
  if (action === "download-invoice") return printDocument(order, "invoice");
  if (action === "accept-offer" && order.status === "offer_sent") {
    order.status = "deposit_due"; order.offerAcceptedAt = new Date().toISOString(); order.depositDueAt = new Date(Date.now() + 3 * 86400000).toISOString();
    logActivity("Klient potvrdil nabídku", order.company);
    persist(); render(); notify(`Nabídka potvrzena. Zálohová faktura ${money(order.deposit)} je připravena.`);
  } else if (action === "reject-offer" && ["offer_sent", "manager_review"].includes(order.status)) {
    order.status = "rejected"; logActivity("Klient odmítl nabídku", order.company); persist(); render(); notify("Nabídka byla odmítnuta a termín uvolněn.");
  } else if (action === "manager-quote" && order.status === "manager_review") {
    individualQuoteModal(order);
  } else if (action === "pay-deposit" && order.status === "deposit_due") {
    order.depositPaid = true; order.status = "ingredients"; order.depositPaidAt = new Date().toISOString();
    const missing = missingIngredients(order);
    order.missingIngredients = missing;
    if (!missing.length) order.status = "preparing";
    logActivity("Spárována úhrada zálohy", `${order.company} · ${money(order.deposit)}`);
    persist(); render(); notify(missing.length ? "Záloha uhrazena. Systém vytvořil návrh objednávky surovin." : "Záloha uhrazena. Suroviny jsou rezervovány a akce byla zařazena do kuchyně.");
  } else if (action === "order-ingredients" && order.status === "ingredients") {
    order.deliveryOrdered = true; order.deliveryOrderedAt = new Date().toISOString();
    logActivity("Odeslána objednávka surovin", order.company); persist(); render(); notify("Objednávka surovin byla odeslána dodavateli.");
  } else if (action === "receive-delivery" && order.status === "ingredients" && order.deliveryOrdered) {
    const missing = missingIngredients(order);
    missing.forEach(item => { const stock = state.stock.find(entry => entry.id === item.id); if (stock) stock.amount += item.missing; });
    order.deliveryOrdered = false; order.deliveryReceivedAt = new Date().toISOString(); order.status = "preparing";
    logActivity("Přijata příjemka a doplněny zásoby", order.company); persist(); render(); notify("Příjemka zaevidována. Receptura je připravena pro kuchyni.");
  } else if (action === "start-prep" && order.status === "ingredients" && !missingIngredients(order).length) {
    order.status = "preparing"; logActivity("Zahájena příprava", order.company); persist(); render(); notify("Akce byla zařazena do kuchyňské přípravy.");
  } else if (action === "mark-ready" && order.status === "preparing") {
    order.status = "ready"; order.readyAt = new Date().toISOString(); logActivity("Kuchyně dokončila přípravu", order.company); persist(); render(); notify("Akce je připravena k servisu.");
  } else if (action === "complete-event" && order.status === "ready") {
    completeEvent(order);
  } else if (action === "pay-final" && order.status === "final_due") {
    closeOrder(order, "Online platba");
  } else if (action === "register-cash" && order.status === "final_due") {
    openModal("Zaevidovat hotovostní platbu", `Doplatek k zakázce ${escapeHtml(order.company)}.`, `<div class="price-summary"><div class="price-line"><span>Celková cena</span><strong>${money(order.total)}</strong></div><div class="price-line"><span>Uhrazená záloha</span><strong>− ${money(order.deposit)}</strong></div><div class="price-line total"><span>Doplatek v hotovosti</span><strong>${money(order.total - order.deposit)}</strong></div></div><div class="field spacer-top"><label>Číslo pokladního dokladu</label><input name="receipt" type="text" required placeholder="Např. POK-2026-001"></div>`, form => {
      const receipt = form.get("receipt").toString().trim();
      if (!receipt) return false;
      closeOrder(order, "Hotovost · " + receipt);
    }, "Potvrdit platbu");
  } else if (action === "feedback" && order.status === "closed") {
    feedbackModal(order);
  }
}
function individualQuoteModal(order) {
  const suggested = getMenu(order.menuId).price * order.guests;
  const body = `<div class="inline-note">Individuální nabídka pro ${escapeHtml(order.company)} · ${order.guests} osob · ${escapeHtml(getMenu(order.menuId).name)}.</div><div class="field spacer-top"><label>Celková cena (Kč)</label><input type="number" name="total" min="1" step="1" value="${suggested}" required></div><div class="field spacer-top"><label>Poznámka k nabídce</label><textarea name="note" placeholder="Co nabídka zahrnuje"></textarea></div>`;
  openModal("Individuální cenová nabídka", "Zkontrolujte cenu a odešlete nabídku klientovi.", body, form => {
    const total = Number(form.get("total"));
    if (!Number.isFinite(total) || total < 1) { notify("Zadejte platnou cenu nabídky."); return false; }
    order.total = total; order.deposit = Math.round(total * .5); order.managerNote = form.get("note").toString().trim();
    order.status = "offer_sent"; order.offerSentAt = new Date().toISOString(); order.variableSymbol = String(Date.now()).slice(-8);
    logActivity("Manažer odeslal individuální nabídku", `${order.company} · ${money(total)}`);
    persist(); render(); notify(`Individuální nabídka ${money(total)} byla odeslána klientovi.`);
  }, "Odeslat nabídku");
}
function completeEvent(order) {
  const item = getMenu(order.menuId);
  if (!item) { notify("Nelze dokončit akci: receptura menu nebyla nalezena."); return; }
  const needed = Object.entries(item.recipe).map(([id, perPerson]) => ({ id, amount: perPerson * order.guests, stock: state.stock.find(entry => entry.id === id) }));
  const shortage = needed.filter(entry => !entry.stock || entry.stock.amount < entry.amount);
  if (shortage.length) { notify("Akci nelze uzavřít: některé suroviny nejsou skladem."); return; }
  needed.forEach(entry => { entry.stock.amount = Number((entry.stock.amount - entry.amount).toFixed(2)); });
  order.status = "final_due"; order.eventCompletedAt = new Date().toISOString(); order.invoiceType = "Finální faktura";
  order.finalInvoice = { total: order.total, depositDeducted: order.deposit, balance: order.total - order.deposit };
  logActivity("Dokončena akce a vystavena finální faktura", `${order.company} · doplatek ${money(order.total - order.deposit)}`);
  persist(); render(); notify(`Suroviny odepsány. Finální faktura na ${money(order.total - order.deposit)} byla vystavena.`);
}
function closeOrder(order, method) {
  order.status = "closed"; order.finalPaid = true; order.paymentMethod = method; order.paidAt = new Date().toISOString();
  order.feedbackRequestedAt = new Date().toISOString(); order.invoiceType = "Uhrazeno";
  logActivity("Platba přijata · účetní a skladová uzávěrka", `${order.company} · ${method}`);
  persist(); render(); notify("Platba potvrzena. Zakázka uzavřena a klientovi byla odeslána žádost o zpětnou vazbu.");
}
function printDocument(order, type) {
  const invoice = type === "invoice";
  const title = invoice ? "Finální faktura" : "Cenová nabídka";
  const total = invoice ? order.total - order.deposit : order.total;
  const rows = invoice
    ? `<tr><td>Celková cena akce</td><td>${money(order.total)}</td></tr><tr><td>Uhrazená záloha</td><td>− ${money(order.deposit)}</td></tr><tr class="total"><td>Doplatek k úhradě</td><td>${money(total)}</td></tr>`
    : `<tr><td>${escapeHtml(getMenu(order.menuId)?.name || "Menu")} × ${order.guests} osob</td><td>${money(total)}</td></tr><tr class="total"><td>Celková cena</td><td>${money(total)}</td></tr><tr><td>Záloha 50 %</td><td>${money(order.deposit)}</td></tr>`;
  const printWindow = window.open("", "_blank");
  if (!printWindow) { notify("Pro tisk dokladu povolte vyskakovací okna."); return; }
  printWindow.document.write(`<!doctype html><html lang="cs"><head><meta charset="utf-8"><title>${title} · ${escapeHtml(order.company)}</title><style>body{font:15px Arial,sans-serif;color:#243128;max-width:760px;margin:48px auto;padding:0 24px}header{display:flex;justify-content:space-between;border-bottom:3px solid #27754f;padding-bottom:20px}h1{font-size:28px;margin:0 0 8px}h2{font-size:17px;margin:30px 0 12px}.brand{font-size:22px;font-weight:bold;color:#27754f}small,.muted{color:#718076}table{width:100%;border-collapse:collapse;margin:22px 0}td{padding:13px;border-bottom:1px solid #e8ede8}.total{font-weight:bold;font-size:17px;background:#f2f7f3}.amount{text-align:right}.footer{margin-top:42px;padding-top:14px;border-top:1px solid #e8ede8;color:#718076;font-size:12px}@media print{body{margin:0 auto}}</style></head><body><header><div><h1>${title}</h1><div class="muted">${escapeHtml(order.company)}</div></div><div class="brand">gastromate<span style="color:#e4a344">.</span><br><small>${invoice ? "Variabilní symbol" : "Nabídka"}: ${escapeHtml(order.variableSymbol || order.id.slice(0, 8))}</small></div></header><h2>Údaje o akci</h2><p><strong>Klient:</strong> ${escapeHtml(order.clientName)} · ${escapeHtml(order.email)}<br><strong>Termín:</strong> ${dateText(order.date)}<br><strong>Místo:</strong> ${escapeHtml(order.venue)}<br><strong>Počet hostů:</strong> ${order.guests}</p><table>${rows}</table><div class="footer">Vygenerováno systémem Gastromate · Tento doklad byl vytvořen elektronicky.</div><script>window.onload=()=>setTimeout(()=>window.print(),250)<\/script></body></html>`);
  printWindow.document.close();
}
function feedbackModal(order) {
  currentRating = 0;
  const body = `<div class="field"><label>Jak jste byli s akcí spokojeni?</label><div class="stars">${[1,2,3,4,5].map(value => `<button type="button" class="star-button" data-rating="${value}" aria-label="${value} hvězdiček">★</button>`).join("")}</div></div><div class="field spacer-top"><label>Co se vám líbilo nebo co můžeme zlepšit?</label><textarea name="comment" placeholder="Napište nám svůj názor…" required></textarea></div>`;
  openModal("Jak se vám akce líbila?", `Vaše zpětná vazba k akci ${escapeHtml(order.company)} nám pomůže být ještě lepší.`, body, form => {
    if (!currentRating) { notify("Vyberte prosím hodnocení hvězdičkami."); return false; }
    order.feedback = { rating: currentRating, comment: form.get("comment").toString().trim(), submittedAt: new Date().toISOString() };
    logActivity("Klient vyplnil zpětnou vazbu", `${order.company} · ${currentRating}/5`);
    persist(); render(); notify("Děkujeme za zpětnou vazbu!");
  }, "Odeslat hodnocení");
  $$(".star-button", $("#modalRoot")).forEach(button => button.addEventListener("click", () => {
    currentRating = Number(button.dataset.rating);
    $$(".star-button", $("#modalRoot")).forEach(star => star.classList.toggle("selected", Number(star.dataset.rating) <= currentRating));
  }));
}
function showOrderDetail(order) {
  const actions = activeRole === "manager" && order.status === "manager_review" ? `<button class="primary-button small-button" data-action="manager-quote" data-id="${order.id}">Zpracovat nabídku</button>` :
    activeRole === "manager" && order.status === "final_due" ? `<button class="primary-button small-button" data-action="register-cash" data-id="${order.id}">Zaevidovat hotovost</button>` :
    activeRole === "chef" && order.status === "ingredients" && !missingIngredients(order).length ? `<button class="primary-button small-button" data-action="start-prep" data-id="${order.id}">Zahájit přípravu</button>` :
    activeRole === "chef" && order.status === "preparing" ? `<button class="primary-button small-button" data-action="mark-ready" data-id="${order.id}">Příprava dokončena</button>` :
    activeRole === "waiter" && order.status === "ready" ? `<button class="primary-button small-button" data-action="complete-event" data-id="${order.id}">Akce dokončena</button>` :
    activeRole === "customer" ? customerOrderAction(order) : "";
  const download = order.status === "offer_sent" ? `<button type="button" class="secondary-button small-button" data-action="download-offer" data-id="${order.id}">Stáhnout nabídku · tisk/PDF</button>` : order.status === "final_due" || order.status === "closed" ? `<button type="button" class="secondary-button small-button" data-action="download-invoice" data-id="${order.id}">Stáhnout fakturu · tisk/PDF</button>` : "";
  const body = `<div class="form-grid"><div><span class="field-hint">FIRMA</span><p style="font-size:12px;font-weight:600;margin:4px 0 12px">${escapeHtml(order.company)}</p></div><div><span class="field-hint">KONTAKT</span><p style="font-size:11px;margin:4px 0 12px">${escapeHtml(order.clientName)}<br>${escapeHtml(order.email)}</p></div><div><span class="field-hint">TERMÍN A MÍSTO</span><p style="font-size:11px;margin:4px 0 12px">${dateText(order.date)}<br>${escapeHtml(order.venue)}</p></div><div><span class="field-hint">MENU A HOSTÉ</span><p style="font-size:11px;margin:4px 0 12px">${escapeHtml(getMenu(order.menuId)?.name || "—")} · ${order.guests} osob</p></div><div><span class="field-hint">CENA / ZÁLOHA</span><p style="font-size:11px;margin:4px 0 12px">${money(order.total)} / ${money(order.deposit)}</p></div><div><span class="field-hint">STAV</span><p style="margin:5px 0 12px">${statusPill(order)}</p></div></div>${order.note ? `<div class="inline-note spacer-top">Poznámka: ${escapeHtml(order.note)}</div>` : ""}${download ? `<div class="action-row spacer-top">${download}</div>` : ""}${order.status === "ingredients" && activeRole === "warehouse" ? `<div class="inline-note warn spacer-top">${missingIngredients(order).map(item => `${item.name}: chybí ${item.missing.toFixed(1)} ${item.unit}`).join(" · ") || "Suroviny jsou dostupné."}</div>` : ""}${actions && activeRole !== "customer" ? `<div class="action-row spacer-top">${actions}</div>` : ""}${activeRole === "customer" && actions ? `<div class="spacer-top">${actions}</div>` : ""}`;
  openModal(`Zakázka ${order.id.slice(0, 8)}`, `${escapeHtml(order.company)} · ${getStatusLabel(order)}`, body, () => {}, "Zavřít");
  const form = $("#modalForm");
  form.querySelector(".modal-actions").innerHTML = `<button type="button" class="secondary-button" data-close>Zavřít</button>`;
  const close = () => { $("#modalRoot").innerHTML = ""; };
  $("[data-close]", form).addEventListener("click", close);
  $$("[data-action]", form).forEach(button => button.addEventListener("click", event => { event.preventDefault(); close(); handleAction(button.dataset.action, button.dataset.id); }));
}
function getStatusLabel(order) { return getOrderStatus(order)[0]; }
function runTimers() {
  const now = Date.now();
  let changed = false;
  state.orders.forEach(order => {
    if (order.status === "offer_sent" && order.offerSentAt && now - Date.parse(order.offerSentAt) >= 48 * 3600000) {
      order.status = "cancelled"; order.cancelReason = "Nabídka nebyla potvrzena do 48 hodin.";
      logActivity("Nabídka automaticky expirovala", order.company); changed = true;
    } else if (order.status === "deposit_due" && order.depositDueAt && now >= Date.parse(order.depositDueAt)) {
      order.status = "cancelled"; order.cancelReason = "Záloha nebyla uhrazena do 3 dnů.";
      logActivity("Zakázka automaticky stornována · neuhrazená záloha", order.company); changed = true;
    } else if (order.deliveryOrdered && order.deliveryOrderedAt && now - Date.parse(order.deliveryOrderedAt) >= 4 * 86400000 && !order.deliveryOverdue) {
      order.deliveryOverdue = true; logActivity("Dodávka surovin překročila lhůtu 4 dnů", order.company); changed = true;
    } else if (order.status === "closed" && order.feedbackRequestedAt && !order.feedback && !order.feedbackExpired && now - Date.parse(order.feedbackRequestedAt) >= 3 * 86400000) {
      order.feedbackExpired = true; logActivity("Lhůta pro zpětnou vazbu uplynula", order.company); changed = true;
    }
  });
  if (changed) { persist(); render(); }
}
function bindShellEvents() {
  $("#roleSelect").addEventListener("change", event => {
    activeRole = event.target.value; localStorage.setItem("gastromate-role", activeRole); activePage = "overview"; render();
    notify(`Přepnuto do rozhraní: ${activeUser().name}.`);
  });
  $("#mainNav").addEventListener("click", event => {
    const button = event.target.closest("[data-page]");
    if (!button) return;
    activePage = button.dataset.page; render(); $("#sidebar").classList.remove("open");
  });
  $("#mobileMenu").addEventListener("click", () => $("#sidebar").classList.toggle("open"));
  document.addEventListener("keydown", event => { if (event.key === "Escape") $("#modalRoot").innerHTML = ""; });
}
bindShellEvents();
runTimers();
setInterval(runTimers, 60000);
render();
