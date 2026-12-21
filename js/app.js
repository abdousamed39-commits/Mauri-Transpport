let garages = JSON.parse(localStorage.getItem('mt_garages')) || DEFAULT_GARAGES;
let selectedCity = 'Toutes';
let currentBooking = null;

const saveGarages = () => localStorage.setItem('mt_garages', JSON.stringify(garages));

function renderFilters() {
  const cities = ['Toutes', ...new Set(garages.map((g) => g.dest))];
  document.getElementById('cityFilters').innerHTML = cities
    .map((c) => `<button class="chip ${selectedCity === c ? 'active' : ''}" data-city="${c}">${c}</button>`)
    .join('');

  document.getElementById('destSuggestions').innerHTML = cities
    .filter((c) => c !== 'Toutes')
    .map((c) => `<option value="${c}"></option>`)
    .join('');
}

function renderGarages() {
  const q = document.getElementById('searchInput').value.trim().toLowerCase();
  const v = document.getElementById('vehicleFilter').value;

  const list = garages.filter((g) => {
    const okCity = selectedCity === 'Toutes' || g.dest === selectedCity;
    const okVeh = v === 'Tous' || g.vehicle === v;
    const okText = [g.name, g.dest, g.location].some((s) => s.toLowerCase().includes(q));
    return okCity && okVeh && okText;
  });

  const container = document.getElementById('garageList');
  const empty = document.getElementById('emptyMsg');

  if (!list.length) {
    container.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  container.innerHTML = list.map((g) => `
    <article class="card">
      <div>
        <div class="card-top">
          <h3>${g.name}</h3>
          <span class="badge">${g.dest}</span>
        </div>
        <div class="meta">📍 ${g.location}</div>
        <div class="tags">
          <span>🚘 ${g.vehicle}</span>
          <span>🕒 ${g.time}</span>
          <span class="${g.seats > 0 ? '' : 'full'}">${g.seats > 0 ? `${g.seats} places` : 'Complet'}</span>
        </div>
      </div>
      <div class="card-footer">
        <span class="price">${g.price} MRU</span>
        <div class="actions">
          <a class="btn btn-secondary" href="tel:${g.phone}">📞 Appeler</a>
          <button class="btn btn-add" data-book="${g.id}" ${g.seats === 0 ? 'disabled' : ''}>Réserver</button>
        </div>
      </div>
    </article>
  `).join('');
}

function updateBookingTotal() {
  const count = Math.max(1, parseInt(document.getElementById('seatCount').value, 10) || 1);
  document.getElementById('bookingTotal').textContent = `${count * currentBooking.price} MRU`;
}

function openBooking(id) {
  currentBooking = garages.find((g) => g.id === Number(id));
  if (!currentBooking) return;
  document.getElementById('bookingDetails').textContent =
    `${currentBooking.name} — Nouakchott → ${currentBooking.dest} (${currentBooking.time}, ${currentBooking.price} MRU/place)`;
  const seatInput = document.getElementById('seatCount');
  seatInput.value = 1;
  seatInput.max = currentBooking.seats;
  updateBookingTotal();
  document.getElementById('bookingModal').classList.remove('hidden');
}

function confirmBooking() {
  const name = document.getElementById('passengerName').value.trim();
  const count = Math.max(1, parseInt(document.getElementById('seatCount').value, 10) || 1);
  if (!name) return alert('Veuillez saisir votre nom.');
  if (count > currentBooking.seats) return alert('Places insuffisantes.');

  currentBooking.seats -= count;
  saveGarages();
  renderGarages();
  document.getElementById('bookingModal').classList.add('hidden');
  alert(`Réservation confirmée pour ${name} (${count} place(s)).`);
}

function addGarage() {
  const name = document.getElementById('newName').value.trim();
  const dest = document.getElementById('newDest').value.trim();
  if (!name || !dest) return alert('Nom et destination obligatoires.');

  garages.unshift({
    id: Date.now(),
    name,
    dest,
    location: document.getElementById('newLocation').value.trim() || 'Nouakchott',
    vehicle: document.getElementById('newVehicle').value,
    time: document.getElementById('newTime').value.trim() || '08:00',
    price: Number(document.getElementById('newPrice').value) || 1000,
    seats: Number(document.getElementById('newSeats').value) || 5,
    phone: document.getElementById('newPhone').value.trim() || '44000000'
  });

  saveGarages();
  renderFilters();
  renderGarages();
  document.getElementById('addModal').classList.add('hidden');
}

document.getElementById('cityFilters').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-city]');
  if (!btn) return;
  selectedCity = btn.dataset.city;
  renderFilters();
  renderGarages();
});

document.getElementById('garageList').addEventListener('click', (e) => {
  const btn = e.target.closest('[data-book]');
  if (btn) openBooking(btn.dataset.book);
});

document.getElementById('searchInput').addEventListener('input', renderGarages);
document.getElementById('vehicleFilter').addEventListener('change', renderGarages);
document.getElementById('seatCount').addEventListener('input', updateBookingTotal);
document.getElementById('confirmBookingBtn').addEventListener('click', confirmBooking);
document.getElementById('openAddBtn').addEventListener('click', () => document.getElementById('addModal').classList.remove('hidden'));
document.getElementById('closeAddBtn').addEventListener('click', () => document.getElementById('addModal').classList.add('hidden'));
document.getElementById('closeBookingBtn').addEventListener('click', () => document.getElementById('bookingModal').classList.add('hidden'));
document.getElementById('publishGarageBtn').addEventListener('click', addGarage);

renderFilters();
renderGarages();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js');
}

let deferredPrompt;
const installBtn = document.getElementById('installBtn');
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.classList.remove('hidden');
});
installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.classList.add('hidden');
});
