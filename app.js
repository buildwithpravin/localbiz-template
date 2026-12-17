// Replace these with each client's published Google Sheets CSV URLs
const SERVICES_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRj52XOXTqyHFJDLPtDxq8bSJwIMih8S3XB2M_HZiSrbi95zDvNGGYrIWyU1OmjIw/pub?gid=649080728&single=true&output=csv";
const HOURS_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vRj52XOXTqyHFJDLPtDxq8bSJwIMih8S3XB2M_HZiSrbi95zDvNGGYrIWyU1OmjIw/pub?gid=539663652&single=true&output=csv";

document.getElementById("year").textContent = new Date().getFullYear();

function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (ch === '"' && inQuotes && next === '"') {
      cell += '"';
      i++;
    } else if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === "," && !inQuotes) {
      row.push(cell.trim());
      cell = "";
    } else if ((ch === "\n" || ch === "\r") && !inQuotes) {
      if (ch === "\r" && next === "\n") i++;
      row.push(cell.trim());
      if (row.some((c) => c !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell || row.length) {
    row.push(cell.trim());
    if (row.some((c) => c !== "")) rows.push(row);
  }
  return rows;
}

async function loadServices() {
  if (!SERVICES_CSV_URL) return;
  try {
    const res = await fetch(SERVICES_CSV_URL);
    if (!res.ok) return;
    const text = await res.text();
    const rows = parseCSV(text).slice(1); // Skip header row
    if (!rows.length) return;

    const grid = document.getElementById("services-grid");
    grid.innerHTML = "";

    rows.forEach(([name, desc, price]) => {
      if (!name) return;
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <h3>${name}</h3>
        <p>${desc || ""}</p>
        ${price ? `<div class="price">${price}</div>` : ""}
      `;
      grid.appendChild(card);
    });
  } catch (err) {
    console.warn("Could not load services CSV; showing fallback content.", err);
  }
}

async function loadHours() {
  if (!HOURS_CSV_URL) return;
  try {
    const res = await fetch(HOURS_CSV_URL);
    if (!res.ok) return;
    const text = await res.text();
    const rows = parseCSV(text).slice(1); // Skip header row
    if (!rows.length) return;

    const list = document.getElementById("hours-list");
    list.innerHTML = "";

    rows.forEach(([day, time]) => {
      if (!day) return;
      const li = document.createElement("li");
      li.innerHTML = `<span>${day}</span><span>${time || "Closed"}</span>`;
      list.appendChild(li);
    });
  } catch (err) {
    console.warn("Could not load hours CSV; showing fallback content.", err);
  }
}

loadServices();
loadHours();
