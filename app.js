function inDays(n) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d;
}

const events = [
  { id: "jazz", title: "Jazz à Sousse", category: "Musique", city: "Sousse", venue: "Ribat de Sousse", date: inDays(3), time: "19:30", price: "À partir de 18 TND", description: "Une soirée musicale au cœur de Sousse." },
  { id: "poterie", title: "Atelier de poterie tunisienne", category: "Culture", city: "Sousse", venue: "Musée Dar Essid", date: inDays(20), time: "14:00", price: "12 TND", description: "Découvrez les techniques traditionnelles de poterie." },
  { id: "saveurs", title: "Saveurs du marché tunisien", category: "Gastronomie", city: "Sousse", venue: "Médina de Sousse", date: inDays(7), time: "12:00", price: "Gratuit", description: "Goûtez aux spécialités et produits locaux." },
  { id: "course", title: "Course sur la corniche", category: "Sport", city: "Sousse", venue: "Corniche de Boujaafar", date: inDays(10), time: "09:00", price: "8 TND", description: "Une course ouverte à tous le long de la corniche." },
  { id: "rencontres", title: "Rencontres créatives", category: "Culture", city: "Sousse", venue: "Musée archéologique de Sousse", date: inDays(13), time: "18:00", price: "Gratuit", description: "Rencontrez des créateurs et partagez de nouvelles idées." },
  { id: "artisans", title: "Le marché des artisans", category: "Gastronomie", city: "Sousse", venue: "Place Farhat Hached", date: inDays(20), time: "11:00", price: "Gratuit", description: "Découvrez les créations et produits des artisans locaux." },
];

const weatherNames = {
  0: "Dégagé",
  1: "Peu nuageux",
  2: "Partiellement nuageux",
  3: "Couvert",
  45: "Brouillard",
  51: "Bruine",
  61: "Pluie",
  71: "Neige",
  80: "Averses",
  95: "Orage",
};

function $(selector) {
  return document.querySelector(selector);
}

const grid = $("#event-grid");
const empty = $("#empty-state");
const search = $("#search-input");
const tools = $("#event-tools");
const kicker = $("#section-kicker");
const title = $("#events-title");
const dialog = $("#event-dialog");
const form = $("#registration-form");
const message = $("#form-message");
const registerBtn = $("#register-button");
const favBtn = $("#favorite-button");
const weather = $("#weather-result");

let favorites = JSON.parse(localStorage.getItem("eventup-favorites")) || [];
let registrations = JSON.parse(localStorage.getItem("eventup-registrations")) || [];
let view = "discover";
let category = "Tout";
let selected = null;

function save() {
  localStorage.setItem("eventup-favorites", JSON.stringify(favorites));
  localStorage.setItem("eventup-registrations", JSON.stringify(registrations));
}

function formatDate(date) {
  return date.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
}

function isRegistered(id) {
  return registrations.some(function (r) {
    return r.eventId === id;
  });
}

function getRegistrationCount() {
  return new Set(registrations.map(function (r) {
    return r.eventId;
  })).size;
}

function visibleEvents() {
  const q = search.value.trim().toLowerCase();

  return events.filter(function (e) {
    if (view === "favorites" && !favorites.includes(e.id)) return false;
    if (view === "registrations" && !isRegistered(e.id)) return false;
    if (view === "discover" && category !== "Tout" && e.category !== category) return false;

    const text = e.title + " " + e.category + " " + e.city + " " + e.venue;
    return text.toLowerCase().includes(q);
  });
}

function card(e) {
  const fav = favorites.includes(e.id);

  let footer = `<span class="text-secondary small">${e.price}</span>`;
  if (view === "registrations") {
    footer = '<span class="badge text-bg-success">Inscription confirmée</span>';
  }

  return `
    <div class="col">
      <article class="card h-100 shadow-sm">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-center">
            <span class="badge text-bg-dark">${e.category}</span>
            <button class="btn btn-sm ${fav ? "btn-danger" : "btn-outline-danger"}" type="button" data-favorite="${e.id}">
              ${fav ? "Retirer des favoris" : "Favori"}
            </button>
          </div>
          <h3 class="card-title h5 mt-3">${e.title}</h3>
          <p class="card-text"><strong>Date :</strong> ${formatDate(e.date)} • ${e.time}</p>
          <p class="card-text"><strong>Lieu :</strong> ${e.venue}, ${e.city}</p>
          <div class="d-flex justify-content-between align-items-center mt-3">
            ${footer}
            <button class="btn btn-dark btn-sm" type="button" data-event="${e.id}">Voir les détails</button>
          </div>
        </div>
      </article>
    </div>`;
}

function render() {
  $("#favorites-count").textContent = favorites.length;
  $("#registrations-count").textContent = getRegistrationCount();

  if (view === "discover") title.textContent = "À l'affiche";
  if (view === "favorites") title.textContent = "Mes favoris";
  if (view === "registrations") title.textContent = "Mes inscriptions";

  kicker.hidden = view !== "discover";
  tools.hidden = view !== "discover";

  const list = visibleEvents();
  grid.innerHTML = list.map(card).join("");
  empty.hidden = list.length > 0;

  let text = "Aucun événement ne correspond à votre recherche.";
  if (view === "favorites") text = "Pas encore de favoris.";
  if (view === "registrations") text = "Vous n'avez pas encore d'inscription.";
  empty.innerHTML = `
    <div class="card-body">
      <p class="mb-0">${text}</p>
      <button class="btn btn-dark btn-sm" type="button" data-view="discover">Explorer les événements</button>
    </div>`;

  document.querySelectorAll(".nav-link").forEach(function (button) {
    button.classList.toggle("active", button.dataset.view === view);
  });
}

function updateFavBtn() {
  const fav = favorites.includes(selected.id);
  favBtn.textContent = fav ? "♥ Retirer des favoris" : "♡ Ajouter aux favoris";
  favBtn.classList.toggle("btn-danger", fav);
  favBtn.classList.toggle("btn-outline-danger", !fav);
}

function toggleFavorite(id) {
  if (favorites.includes(id)) {
    favorites = favorites.filter(function (f) {
      return f !== id;
    });
  } else {
    favorites.push(id);
  }
  save();
  render();
  if (selected) updateFavBtn();
}

function openDetails(id) {
  selected = events.find(function (e) {
    return e.id === id;
  });

  $("#dialog-title").textContent = selected.title;
  $("#dialog-category").textContent = selected.category;
  $("#dialog-date").textContent = formatDate(selected.date) + " • " + selected.time;
  $("#dialog-meta").textContent = selected.venue + " · " + selected.city + " · " + selected.price;
  $("#dialog-description").textContent = selected.description;
  $("#weather-location").textContent = selected.city + " · " + formatDate(selected.date);

  form.reset();
  form.hidden = true;
  registerBtn.hidden = isRegistered(id);
  message.hidden = !isRegistered(id);
  message.textContent = "Vous êtes déjà inscrit(e) à cet événement.";

  updateFavBtn();
  dialog.showModal();
  loadWeather(selected);
}

async function loadWeather(event) {
  weather.textContent = "Chargement de la météo…";

  try {
    const day = event.date.toISOString().slice(0, 10);

    const cityUrl = "https://geocoding-api.open-meteo.com/v1/search?name=" + event.city + "&count=1&countryCode=TN";
    const cityResponse = await fetch(cityUrl);
    const cityData = await cityResponse.json();
    const place = cityData.results[0];

    const forecastUrl =
      "https://api.open-meteo.com/v1/forecast?latitude=" + place.latitude +
      "&longitude=" + place.longitude +
      "&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&start_date=" + day +
      "&end_date=" + day;
    const forecastResponse = await fetch(forecastUrl);
    const forecast = await forecastResponse.json();

    if (selected !== event) return;

    const condition = weatherNames[forecast.daily.weather_code[0]] || "Conditions variables";
    const min = Math.round(forecast.daily.temperature_2m_min[0]);
    const max = Math.round(forecast.daily.temperature_2m_max[0]);
    weather.textContent = place.name + " : " + condition + ", " + min + " à " + max + " °C.";
  } catch (error) {
    if (selected === event) weather.textContent = "Impossible de charger la météo. Réessayez.";
  }
}

$("#category-list").addEventListener("click", function (e) {
  const button = e.target.closest("[data-category]");
  if (!button) return;

  category = button.dataset.category;
  document.querySelectorAll("[data-category]").forEach(function (b) {
    b.classList.toggle("btn-dark", b === button);
    b.classList.toggle("btn-outline-dark", b !== button);
  });
  render();
});

document.addEventListener("click", function (e) {
  const viewBtn = e.target.closest("[data-view]");
  if (viewBtn) {
    view = viewBtn.dataset.view;
    render();
  }

  const favorite = e.target.closest("[data-favorite]");
  if (favorite) toggleFavorite(favorite.dataset.favorite);

  const details = e.target.closest("[data-event]");
  if (details) openDetails(details.dataset.event);
});

search.addEventListener("input", render);
favBtn.addEventListener("click", function () {
  toggleFavorite(selected.id);
});
$("#dialog-close").addEventListener("click", function () {
  dialog.close();
});

registerBtn.addEventListener("click", function () {
  message.hidden = true;
  form.hidden = false;
});

form.addEventListener("submit", function (e) {
  e.preventDefault();

  if (isRegistered(selected.id)) {
    form.hidden = true;
    registerBtn.hidden = true;
    message.hidden = false;
    message.textContent = "Vous êtes déjà inscrit(e) à cet événement.";
    return;
  }

  const data = new FormData(form);
  const name = data.get("name").trim();
  const email = data.get("email").trim();

  registrations.push({ eventId: selected.id, name: name, email: email });
  save();
  render();

  form.hidden = true;
  registerBtn.hidden = true;
  message.hidden = false;
  message.textContent = "Inscription confirmée, " + name + " !";
});

kicker.textContent = "SÉLECTIONNÉS POUR VOUS";
render();