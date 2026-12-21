let garages = JSON.parse(localStorage.getItem('garages') || 'null') || GARAGES;
let currentCity = 'all';
let currentVehicle = 'all';

function save(){ localStorage.setItem('garages', JSON.stringify(garages)); }

function render(){
  let q = (document.getElementById('search').value || '').toLowerCase();
  let list = garages.filter(g => {
    if(currentCity !== 'all' && g.city !== currentCity) return false;
    if(currentVehicle !== 'all' && g.vehicle !== currentVehicle) return false;
    if(q && !(g.name.toLowerCase().includes(q) || g.city.toLowerCase().includes(q) || g.place.toLowerCase().includes(q))) return false;
    return true;
  });
  document.getElementById('count').textContent = list.length + ' garages disponibles';
  document.getElementById('list').innerHTML = list.map(g => `
  <div class="card">
    <h3>${g.name}</h3>
    <p class="muted">📍 ${g.place}</p>
    <p class="muted">➡️ Vers ${g.city} • Départ depuis Nouakchott</p>
    <div class="row"><span>🚐 ${g.vehicle}</span><span>🕐 ${g.time}</span><span>💺 ${g.seats} places</span></div>
    <div class="price-row">
      <span class="price">${g.price} MRU</span>
      <div class="btns">
        <a class
