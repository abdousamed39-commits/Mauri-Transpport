/* ============ MauriTransport - SCRIPT.JS COMPLET ============ */
const COUNTRIES = {
  MR: { code: "MRU", rate: 1, label: "Plateforme officielle • Mauritanie" },
  SN: { code: "XOF", rate: 15, label: "Extension régionale • Sénégal" },
  MA: { code: "MAD", rate: 0.25, label: "Extension régionale • Maroc" },
  ML: { code: "XOF", rate: 15, label: "Extension régionale • Mali" }
};

const DEFAULT_GARAGES = [
  { id: 1, name: "Garage Gorgol Express", dest: "Kaédi", location: "Carrefour Madrid", vehicle: "Hilux / 4x4", time: "06:30", price: 1200, seats: 4, phone: "44112233", verified: true },
  { id: 2, name: "Garage Maghama Direct", dest: "Maghama", location: "Arafat", vehicle: "Hilux / 4x4", time: "06:00", price: 1500, seats: 2, phone: "46223344", verified: true },
  { id: 3, name: "Garage Tiris Nord", dest: "Zouerate", location: "PK 7", vehicle: "Bus", time: "14:00", price: 1800, seats: 12, phone: "41334455", verified: true },
  { id: 4, name: "Garage Baie du Lévrier", dest: "Nouadhibou", location: "Carrefour BMD", vehicle: "Bus", time: "08:00", price: 900, seats: 18, phone: "42445566", verified: true },
  { id: 5, name: "Garage Fleuve Rosso", dest: "Rosso", location: "Riyad PK 8", vehicle: "Minibus", time: "07:00", price: 450, seats: 9, phone: "44556677", verified: true },
  { id: 6, name: "Garage Assaba Voyages", dest: "Kiffa", location: "El Mina", vehicle: "Minibus", time: "07:30", price: 1300, seats: 8, phone: "43667788", verified: true },
  { id: 7, name: "Garage Adrar Express", dest: "Atar", location: "Tevragh Zeina", vehicle: "Hilux / 4x4", time: "06:45", price: 1400, seats: 3, phone: "45778899", verified: true },
  { id: 8, name: "Garage Hodh El Chargui", dest: "Néma", location: "Dar Naim", vehicle: "Bus", time: "13:00", price: 2500, seats: 15, phone: "47889900", verified: true },
  { id: 9, name: "Garage Guidimakha Transit", dest: "Sélibaby", location: "SOCOGIM", vehicle: "Minibus", time: "06:15", price: 1600, seats: 7, phone: "48990011", verified: true },
  { id: 10, name: "Garage Brakna Direct", dest: "Aleg", location: "PK 6", vehicle: "Hilux / 4x4", time: "07:15", price: 800, seats: 5, phone: "49101112", verified: true }
];

let garages = JSON.parse(localStorage.getItem("mt_g") || "null") || [...DEFAULT_GARAGES];
let bookings = JSON.parse(localStorage.getItem("mt_b") || "[]");
let selectedCity = "Toutes", currentCountry = "MR", active = null;

function fmt(p) {
  let c = COUNTRIES[currentCountry];
  return Math.round(p * c.rate).toLocaleString("fr-FR") + " " + c.code;
}
function toast(m) {
  let t = document.getElementById("toast");
  document.getElementById("toastMessage").textContent = m;
  t.classList.remove("hidden");
  setTimeout(() => t.classList.add("hidden"), 3000);
}
function toggleTheme() {
  document.getElementById("themeMenu").classList.toggle("show");
}
function setTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  localStorage.setItem("mauri-theme", t);
  document.getElementById("themeMenu").classList.remove("show");
}
let st = localStorage.getItem("mauri-theme");
if (st) document.documentElement.setAttribute("data-theme", st);

function changeCountry() {
  currentCountry = document.getElementById("countrySelect").value;
  document.getElementById("heroCountryLabel").textContent = COUNTRIES[currentCountry].label;
  render(); renderBookings();
  toast("Devise : " + COUNTRIES[currentCountry].code);
}
function showTab(tab) {
  ["viewExplore", "viewBookings", "viewHelp"].forEach(id => document.getElementById(id).classList.add("hidden"));
  if (tab == "explore") document.getElementById("viewExplore").classList.remove("hidden");
  if (tab == "bookings") { document.getElementById("viewBookings").classList.remove("hidden"); renderBookings(); }
  if (tab == "help") document.getElementById("viewHelp").classList.remove("hidden");
  window.scrollTo({ top: 0 });
}
function updateBadges() {
  let b = document.getElementById("badgeDesk");
  if (b) { b.textContent = bookings.length; b.classList.toggle("hidden", bookings.length == 0); }
}
function render() {
  let q = document.getElementById("searchInput").value.toLowerCase();
  let v = document.getElementById("vehicleFilter").value;
  let cities = ["Toutes", ...new Set(garages.map(g => g.dest))];
  document.getElementById("cityFilters").innerHTML = cities.map(c => `<button onclick="setCity('${c}')" class="px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap border shrink-0 ${selectedCity == c ? 'bg-brand-600 text-white border-brand-600' : 'bg-white text-slate-600 border-slate-200'}">${c}</button>`).join("");
  let f = garages.filter(g => (selectedCity == "Toutes" || g.dest == selectedCity) && (v == "Tous" || g.vehicle == v) && (g.name + g.dest + g.location).toLowerCase().includes(q));
  document.getElementById("resultsCount").textContent = f.length + " résultats";
  document.getElementById("resultsTitle").textContent = selectedCity == "Toutes" ? "Départs disponibles" : "Départs vers " + selectedCity;
  document.getElementById("statGarages").textContent = garages.length;
  document.getElementById("statCities").textContent = new Set(garages.map(g => g.dest)).size;
  document.getElementById("statSeats").textContent = garages.reduce((s, g) => s + g.seats, 0);
  document.getElementById("emptyState").classList.toggle("hidden", f.length > 0);
  document.getElementById("garageList").innerHTML = f.map(g => `<article class="bg-white rounded-2xl border p-5 flex flex-col justify-between gap-4"><div><div class="flex justify-between gap-2"><h3 class="font-bold text-[15px]">${g.name} ${g.verified ? '✅' : ''}</h3><span class="bg-slate-900 text-white text-xs font-bold px-2.5 py-1 rounded-lg">${g.dest}</span></div><p class="text-xs text-slate-500 mt-1">📍 Nouakchott • ${g.location}</p><div class="flex gap-2 mt-3 text-xs font-medium"><span class="bg-slate-100 px-2.5 py-1 rounded-lg">🚌 ${g.vehicle}</span><span class="bg-slate-100 px-2.5 py-1 rounded-lg">⏰ ${g.time}</span><span class="bg-brand-50 text-brand-700 border px-2.5 py-1 rounded-lg font-semibold">${g.seats} places</span></div></div><div class="border-t pt-3 flex justify-between items-center"><div><span class="text-[10px] uppercase text-slate-400">À partir de</span><div class="font-extrabold text-brand-700">${fmt(g.price)}</div></div><div class="flex gap-1.5"><a href="tel:${g.phone}" class="w-9 h-9 bg-slate-100 rounded-xl flex items-center justify-center">📞</a><button onclick="openBooking(${g.id})" ${g.seats <= 0 ? 'disabled' : ''} class="px-4 py-2 rounded-xl text-xs font-bold ${g.seats <= 0 ? 'bg-slate-100 text-slate-400' : 'bg-brand-600 text-white'}">${g.seats <= 0 ? 'Complet' : 'Réserver'}</button></div></div></article>`).join("");
}
function setCity(c) { selectedCity = c; render(); }
function resetFilters() {
  selectedCity = "Toutes";
  document.getElementById("searchInput").value = "";
  document.getElementById("vehicleFilter").value = "Tous";
  render();
}
function openBooking(id) {
  active = garages.find(g => g.id == id);
  if (!active || active.seats <= 0) return;
  document.getElementById("bookingSummary").innerHTML = `<div class="font-bold text-sm">${active.name}</div><div class="text-xs">Nouakchott (${active.location}) → <b>${active.dest}</b> • ${active.time} • ${fmt(active.price)} / place</div>`;
  document.getElementById("maxSeatsHint").textContent = active.seats + " place(s) disponible(s)";
  document.getElementById("seatCount").value = 1;
  updateTotal();
  document.getElementById("bookingModal").classList.remove("hidden");
}
function hideBooking() { document.getElementById("bookingModal").classList.add("hidden"); }
function changeSeat(d) {
  let i = document.getElementById("seatCount");
  i.value = Math.max(1, Math.min(active.seats, (parseInt(i.value) || 1) + d));
  updateTotal();
}
function updateTotal() {
  if (!active) return;
  let c = Math.max(1, Math.min(active.seats, parseInt(document.getElementById("seatCount").value) || 1));
  document.getElementById("seatCount").value = c;
  document.getElementById("bookingTotal").textContent = fmt(c * active.price);
}
function confirmBooking() {
  let name = document.getElementById("passengerName").value.trim();
  let phone = document.getElementById("passengerPhone").value.trim();
  if (!name || !phone) return toast("Mets nom + téléphone");
  let seats = parseInt(document.getElementById("seatCount").value) || 1;
  active.seats -= seats;
  localStorage.setItem("mt_g", JSON.stringify(garages));
  let ref = "MT-" + Math.random().toString(36).substring(2, 7).toUpperCase();
  bookings.unshift({ ref, garageName: active.name, phone: active.phone, location: active.location, dest: active.dest, vehicle: active.vehicle, time: active.time, name, phone2: phone, seats, total: seats * active.price });
  localStorage.setItem("mt_b", JSON.stringify(bookings));
  updateBadges(); render(); hideBooking();
  toast("Ticket #" + ref + " généré !");
  showTab("bookings");
}
function renderBookings() {
  let l = document.getElementById("bookingsList");
  document.getElementById("bookingsEmpty").classList.toggle("hidden", bookings.length > 0);
  l.innerHTML = bookings.map(b => `<article class="bg-white rounded-2xl border p-4"><div class="flex justify-between"><div><span class="text-[10px] font-bold bg-brand-50 px-2 py-0.5 rounded-md">Ticket #${b.ref}</span><h3 class="font-extrabold mt-1">Nouakchott → ${b.dest}</h3><p class="text-xs text-slate-500">${b.garageName} • ${b.location}</p></div><div class="text-right"><div class="font-extrabold text-brand-700">${fmt(b.total)}</div><div class="text-xs">${b.seats} place(s)</div></div></div><div class="border-t border-dashed mt-3 pt-3 text-xs flex justify-between"><span>Passager : <b>${b.name}</b> • Départ : ${b.time} (${b.vehicle})</span><a href="tel:${b.phone}" class="font-bold text-brand-700">📞 Appeler</a></div></article>`).join("");
}
function showAdd() { document.getElementById("addModal").classList.remove("hidden"); }
function hideAdd() { document.getElementById("addModal").classList.add("hidden"); }
function saveGarage() {
  let n = document.getElementById("newName").value.trim();
  let d = document.getElementById("newDest").value.trim();
  if (!n || !d) return toast("Nom + Destination obligatoires");
  garages.unshift({ id: Date.now(), name: n, dest: d, location: document.getElementById("newLocation").value || "Nouakchott", vehicle: document.getElementById("newVehicle").value, time: document.getElementById("newTime").value || "08:00", price: Number(document.getElementById("newPrice").value) || 1000, seats: Number(document.getElementById("newSeats").value) || 5, phone: document.getElementById("newPhone").value || "44000000", verified: true });
  localStorage.setItem("mt_g", JSON.stringify(garages));
  selectedCity = "Toutes"; render(); hideAdd();
  toast("Garage publié !"); showTab("explore");
}
function resetDemo() {
  garages = [...DEFAULT_GARAGES];
  localStorage.setItem("mt_g", JSON.stringify(garages));
  resetFilters(); toast("10 garages restaurés"); showTab("explore");
}
render(); updateBadges();
