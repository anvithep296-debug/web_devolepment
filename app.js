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

function renderSchedule() {
  const scheduleBody = document.querySelector("#schedule-body");
  if (!scheduleBody) return;

  for (const match of matches) {
    const row = document.createElement("tr");
    row.dataset.home = match.home;
    row.dataset.away = match.away;
    const cells = [
      { text: String(match.id).padStart(2, "0"), className: "match-number" },
      { text: `${match.home} vs ${match.away}`, className: "team-name" },
      { text: match.shortDate, detail: match.time },
      { text: match.city },
      { text: currency.format(match.prices.general), className: "price-cell" },
      { text: currency.format(match.prices.premium), className: "price-cell" },
      { text: currency.format(match.prices.vip), className: "price-cell" },
    ];

    for (const item of cells) {
      const cell = document.createElement("td");
      const content = item.className && item.className !== "price-cell"
        ? document.createElement("span")
        : cell;
      if (content !== cell) {
        content.className = item.className;
        cell.append(content);
      }
      if (item.className === "price-cell") cell.className = item.className;
      content.textContent = item.text;
      if (item.detail) {
        content.append(document.createElement("br"), document.createTextNode(item.detail));
      }
      row.append(cell);
    }

    const actionCell = document.createElement("td");
    const bookLink = document.createElement("a");
    bookLink.className = "book-link";
    bookLink.href = `booking.html?match=${encodeURIComponent(match.id)}#booking`;
    bookLink.textContent = "Book";
    actionCell.append(bookLink);
    row.append(actionCell);
    scheduleBody.append(row);
  }

  const teamFilter = document.querySelector("#team-filter");
  teamFilter?.addEventListener("change", () => {
    for (const row of scheduleBody.querySelectorAll("tr")) {
      const selectedTeam = teamFilter.value;
      row.hidden = selectedTeam !== "all"
        && row.dataset.home !== selectedTeam
        && row.dataset.away !== selectedTeam;
    }
  });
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
  if (matches.some((match) => match.id === requestedMatch)) {
    matchSelect.value = requestedMatch;
  }

  function updateSummary() {
    const match = matches.find((item) => item.id === matchSelect.value);
    const stand = standSelect.value;
    const quantity = Math.min(10, Math.max(1, Number(quantityInput.value) || 1));
    const price = match ? match.prices[stand] : 0;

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

    showStatus("Demo booking saved in this browser. No real ticket or payment was created.");
    form.reset();
    updateSummary();
  });

  updateSummary();
}

renderSchedule();
renderBookings();
initializeBookingForm();
