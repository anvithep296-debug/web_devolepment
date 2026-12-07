const matches = [
  {
    id: "1",
    home: "Chennai Super Kings",
    away: "Mumbai Indians",
    date: "April 1, 2026 · 7:30 PM",
    shortDate: "Apr 1, 2026",
    time: "7:30 PM",
    city: "Chennai",
    venue: "M. A. Chidambaram Stadium, Chennai",
    prices: { general: 800, premium: 1800, vip: 4500 },
  },
  {
    id: "2",
    home: "Royal Challengers Bengaluru",
    away: "Kolkata Knight Riders",
    date: "April 2, 2026 · 7:30 PM",
    shortDate: "Apr 2, 2026",
    time: "7:30 PM",
    city: "Bengaluru",
    venue: "M. Chinnaswamy Stadium, Bengaluru",
    prices: { general: 900, premium: 2000, vip: 5000 },
  },
  {
    id: "3",
    home: "Rajasthan Royals",
    away: "Delhi Capitals",
    date: "April 3, 2026 · 7:30 PM",
    shortDate: "Apr 3, 2026",
    time: "7:30 PM",
    city: "Jaipur",
    venue: "Sawai Mansingh Stadium, Jaipur",
    prices: { general: 700, premium: 1600, vip: 4000 },
  },
  {
    id: "4",
    home: "Sunrisers Hyderabad",
    away: "Lucknow Super Giants",
    date: "April 4, 2026 · 3:30 PM",
    shortDate: "Apr 4, 2026",
    time: "3:30 PM",
    city: "Hyderabad",
    venue: "Rajiv Gandhi International Cricket Stadium, Hyderabad",
    prices: { general: 650, premium: 1500, vip: 3800 },
  },
  {
    id: "5",
    home: "Punjab Kings",
    away: "Gujarat Titans",
    date: "April 5, 2026 · 7:30 PM",
    shortDate: "Apr 5, 2026",
    time: "7:30 PM",
    city: "Mullanpur",
    venue: "PCA New International Cricket Stadium, Mullanpur",
    prices: { general: 750, premium: 1700, vip: 4200 },
  },
];

const storageKey = "matchday-ipl-2026-bookings";
const standNames = { general: "General", premium: "Premium", vip: "VIP" };
const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const statusMessage = document.querySelector("#booking-status");
let toastTimer;

function showToast(message) {
  let toast = document.querySelector("#app-toast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "app-toast";
    toast.className = "app-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.setAttribute("aria-atomic", "true");
    toast.hidden = true;
    document.body.append(toast);
  }

  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 3500);
}

function showStatus(message, isError = false) {
  if (!statusMessage) return;
  statusMessage.textContent = message;
  statusMessage.hidden = !message;
  statusMessage.setAttribute("role", isError ? "alert" : "status");
}

function readBookings() {
  try {
    const stored = localStorage.getItem(storageKey);
    if (!stored) return [];

    const bookings = JSON.parse(stored);
    if (!Array.isArray(bookings)) {
      throw new Error("Saved booking data is not in the expected format.");
    }
    return bookings;
  } catch (error) {
    showStatus(`Unable to read saved bookings: ${error.message}`, true);
    return [];
  }
}

function initializeNavigation() {
  const menuToggle = document.querySelector(".menu-toggle");
  const siteNavigation = document.querySelector("#site-navigation");
  if (!menuToggle || !siteNavigation) return;

  function setMenuOpen(isOpen) {
    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
    siteNavigation.classList.toggle("is-open", isOpen);
  }

  menuToggle.addEventListener("click", () => {
    setMenuOpen(menuToggle.getAttribute("aria-expanded") !== "true");
  });
  siteNavigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenuOpen(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
      setMenuOpen(false);
      menuToggle.focus();
    }
  });
}

function renderSchedule() {
  const scheduleGrid = document.querySelector("#schedule-grid");
  if (!scheduleGrid) return;

  for (const match of matches) {
    const card = document.createElement("article");
    card.className = "match-card";
    card.dataset.home = match.home;
    card.dataset.away = match.away;

    const matchInfo = document.createElement("div");
    matchInfo.className = "match-card-info";
    const matchNumber = document.createElement("span");
    matchNumber.className = "match-number";
    matchNumber.textContent = `Match ${String(match.id).padStart(2, "0")}`;
    const teams = document.createElement("h3");
    teams.className = "team-name";
    teams.textContent = `${match.home} vs ${match.away}`;
    const date = document.createElement("p");
    date.className = "match-date";
    date.textContent = `${match.shortDate} · ${match.time}`;
    const venue = document.createElement("p");
    venue.className = "match-venue";
    venue.textContent = match.venue;
    matchInfo.append(matchNumber, teams, date, venue);

    const prices = document.createElement("dl");
    prices.className = "match-prices";
    for (const [label, category] of [
      ["General", "general"],
      ["Premium", "premium"],
      ["VIP", "vip"],
    ]) {
      const price = document.createElement("div");
      const priceLabel = document.createElement("dt");
      priceLabel.textContent = label;
      const priceValue = document.createElement("dd");
      priceValue.textContent = currency.format(match.prices[category]);
      price.append(priceLabel, priceValue);
      prices.append(price);
    }

    const bookLink = document.createElement("a");
    bookLink.className = "book-link";
    bookLink.href = `booking.html?match=${encodeURIComponent(match.id)}`;
    bookLink.textContent = "Book";
    bookLink.setAttribute("aria-label", `Book tickets for ${match.home} vs ${match.away}`);
    card.append(matchInfo, prices, bookLink);
    scheduleGrid.append(card);
  }

  const teamFilter = document.querySelector("#team-filter");
  teamFilter?.addEventListener("change", () => {
    for (const card of scheduleGrid.querySelectorAll(".match-card")) {
      const selectedTeam = teamFilter.value;
      card.hidden = selectedTeam !== "all"
        && card.dataset.home !== selectedTeam
        && card.dataset.away !== selectedTeam;
    }
  });

  const viewButtons = document.querySelectorAll("[data-schedule-view]");
  for (const button of viewButtons) {
    button.addEventListener("click", () => {
      const isList = button.dataset.scheduleView === "list";
      scheduleGrid.classList.toggle("is-list", isList);
      for (const viewButton of viewButtons) {
        viewButton.setAttribute("aria-pressed", String(viewButton === button));
      }
    });
  }
}

function renderBookings() {
  const bookingsBody = document.querySelector("#bookings-body");
  if (!bookingsBody) return;

  const bookings = readBookings();
  bookingsBody.replaceChildren();
  if (bookings.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.className = "empty-state";
    cell.colSpan = 6;
    cell.textContent = "No bookings yet. Choose a match to get started.";
    row.append(cell);
    bookingsBody.append(row);
    return;
  }

  for (const booking of bookings) {
    const match = matches.find((item) => item.id === booking.matchId);
    const stand = standNames[booking.stand];
    if (!match || !stand || !Number.isInteger(booking.quantity)) continue;

    const row = document.createElement("tr");
    const values = [
      booking.id,
      `${match.home} vs ${match.away}`,
      match.date,
      stand,
      String(booking.quantity),
      currency.format(match.prices[booking.stand] * booking.quantity),
    ];
    for (const value of values) {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.append(cell);
    }
    bookingsBody.append(row);
  }
}

function initializeBookingForm() {
  const form = document.querySelector("#booking-form");
  if (!form) return;

  const matchSelect = document.querySelector("#match-select");
  const standSelect = document.querySelector("#stand-select");
  const quantityInput = document.querySelector("#ticket-quantity");

  for (const match of matches) {
    const option = document.createElement("option");
    option.value = match.id;
    option.textContent = `${match.home} vs ${match.away}`;
    matchSelect.append(option);
  }

  const requestedMatch = new URLSearchParams(window.location.search).get("match");
  const selectedMatch = matches.find((match) => match.id === requestedMatch);
  if (selectedMatch) matchSelect.value = selectedMatch.id;

  function updateSummary() {
    const match = matches.find((item) => item.id === matchSelect.value);
    const stand = standSelect.value;
    const quantity = Math.min(10, Math.max(1, Number(quantityInput.value) || 1));
    const price = match ? match.prices[stand] : 0;

    for (const option of standSelect.options) {
      if (!option.value) continue;
      option.textContent = match
        ? `${standNames[option.value]} — ${currency.format(match.prices[option.value])}`
        : `${standNames[option.value]} (select a match for price)`;
    }

    document.querySelector("#summary-title").textContent = match
      ? `${match.home} vs ${match.away}`
      : "Choose a match to get started";
    document.querySelector("#summary-date").textContent = match ? match.date : "—";
    document.querySelector("#summary-venue").textContent = match ? match.venue : "—";
    document.querySelector("#summary-stand").textContent = standNames[stand];
    document.querySelector("#summary-price").textContent = match ? currency.format(price) : "—";
    document.querySelector("#summary-quantity").textContent = String(quantity);
    document.querySelector("#summary-total").textContent = match
      ? currency.format(price * quantity)
      : "—";
  }

  matchSelect.addEventListener("change", updateSummary);
  standSelect.addEventListener("change", updateSummary);
  quantityInput.addEventListener("input", updateSummary);
  form.addEventListener("reset", () => {
    window.requestAnimationFrame(() => {
      matchSelect.value = "";
      updateSummary();
    });
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    showStatus("");
    if (!form.reportValidity()) return;

    const match = matches.find((item) => item.id === matchSelect.value);
    const stand = standSelect.value;
    const quantity = Number(quantityInput.value);
    if (!match || !standNames[stand] || quantity < 1 || quantity > 10) return;

    const bookings = readBookings();
    const booking = {
      id: `DEMO-${Date.now().toString().slice(-6)}`,
      matchId: match.id,
      stand,
      quantity,
    };

    try {
      localStorage.setItem(storageKey, JSON.stringify([booking, ...bookings]));
    } catch (error) {
      showStatus(`Unable to save your demo booking: ${error.message}`, true);
      return;
    }

    showToast("Booking is done successfully!");
    showStatus("Demo booking saved in this browser. No real ticket or payment was created.");
    form.reset();
    updateSummary();
  });

  updateSummary();

  if (selectedMatch) {
    showToast(`${selectedMatch.home} vs ${selectedMatch.away} selected. Complete the form to book.`);
    form.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      block: "start",
    });
  }
}

initializeNavigation();
renderSchedule();
renderBookings();
initializeBookingForm();
