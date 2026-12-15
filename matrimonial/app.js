const DATA_URL = "data/profile.json";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined && text !== null) node.textContent = text;
  return node;
}

function appendTextBlock(parent, text, tag = "p", className = "") {
  const node = el(tag, className, text);
  parent.appendChild(node);
  return node;
}

function contactLink(item) {
  const text = item.label || item.value;
  if (!item.href) return el("span", "", text);

  const link = el("a", "", text);
  link.href = item.href;
  if (item.external) {
    link.target = "_blank";
    link.rel = "noreferrer";
  }
  return link;
}

function formatCurrentDate() {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date());
}

function calculateAge(dateOfBirth, today = new Date()) {
  const birthDate = new Date(`${dateOfBirth}T00:00:00`);
  let age = today.getFullYear() - birthDate.getFullYear();
  const birthdayPassed =
    today.getMonth() > birthDate.getMonth() ||
    (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate());

  if (!birthdayPassed) age -= 1;
  return age;
}

function renderHero(data) {
  const hero = document.getElementById("hero");
  hero.replaceChildren();

  const identity = el("div", "hero__identity");
  appendTextBlock(identity, data.hero.eyebrow, "p", "eyebrow");
  appendTextBlock(identity, data.hero.name, "h1");
  appendTextBlock(identity, data.hero.summary, "p", "summary");

  const contact = el("aside", "hero__contact");
  contact.setAttribute("aria-label", "Profile contact information");
  data.hero.contact.forEach((item) => contact.appendChild(contactLink(item)));

  if (data.showDate !== false) {
    appendTextBlock(contact, `Profile updated ${formatCurrentDate()}`, "span", "profile__date");
  }

  const printButton = el("button", "print-button", "Print profile");
  printButton.type = "button";
  printButton.addEventListener("click", () => window.print());
  contact.appendChild(printButton);

  hero.append(identity, contact);
}

function renderListCard(title, items, parent, type = "bullets") {
  const card = el("section", "card");
  appendTextBlock(card, title, "h2");

  if (type === "chips") {
    const list = el("ul", "chips");
    items.forEach((item) => list.appendChild(el("li", "", item)));
    card.appendChild(list);
  } else {
    const list = el("ul", "bullets");
    items.forEach((item) => list.appendChild(el("li", "", item)));
    card.appendChild(list);
  }

  parent.appendChild(card);
}

function renderDetails(data, parent) {
  const card = el("section", "card");
  appendTextBlock(card, "Profile details", "h2");
  const grid = el("div", "detail-grid");

  data.details.forEach((item) => {
    const detail = el("div", "detail");
    appendTextBlock(detail, item.label, "span", "detail__label");
    const value = item.type === "age" ? `${calculateAge(data.dateOfBirth)} years` : item.value;
    appendTextBlock(detail, value, "span", "detail__value");
    grid.appendChild(detail);
  });

  card.appendChild(grid);
  parent.appendChild(card);
}

function renderCareer(data, parent) {
  const card = el("section", "card card--primary");
  appendTextBlock(card, "Career & education", "h2");

  data.career.forEach((item) => {
    const entry = el("article", "entry");
    appendTextBlock(entry, item.title, "h3");
    item.lines.forEach((line) => appendTextBlock(entry, line, "p", "meta"));
    card.appendChild(entry);
  });

  parent.appendChild(card);
}

function renderChurch(data, parent) {
  const card = el("section", "card");
  appendTextBlock(card, "Faith and Church", "h2");

  data.faithAndChurch.forEach((item) => {
    const entry = el("article", "entry");
    appendTextBlock(entry, item.title, "h3");

    if (item.title === "Faith" || item.title === "Church") {
      const list = el("ul", "bullets");
      item.lines.forEach((line) => list.appendChild(el("li", "", line)));
      entry.appendChild(list);
    } else {
      item.lines.forEach((line) => appendTextBlock(entry, line, "p", "meta"));
    }

    card.appendChild(entry);
  });

  parent.appendChild(card);
}

function renderFamily(data, parent) {
  const card = el("section", "card");
  appendTextBlock(card, "Family", "h2");
  const list = el("ul", "bullets");
  list.appendChild(el("li", "", data.familySummary));

  data.familyProfile.forEach((item) => {
    item.lines.forEach((line) => {
      list.appendChild(el("li", "", `${item.title}: ${line}`));
    });
  });

  card.appendChild(list);
  parent.appendChild(card);
}

function renderSidebar(data) {
  const sidebar = document.getElementById("sidebar");
  sidebar.replaceChildren();
  renderDetails(data, sidebar);
  renderFamily(data, sidebar);
  renderListCard("Values", data.family, sidebar);
}

function renderContent(data) {
  const content = document.getElementById("content");
  content.replaceChildren();
  renderCareer(data, content);
  renderChurch(data, content);
  renderListCard("Looking for", data.lookingFor, content);
}

function loadEmbeddedData() {
  const script = document.getElementById("profile-data");
  if (!script) return null;
  const raw = script.textContent.trim();
  return raw ? JSON.parse(raw) : null;
}

async function main() {
  let data = null;

  try {
    const response = await fetch(DATA_URL, { cache: "no-store" });
    if (!response.ok) throw new Error(`Failed to load ${DATA_URL}: ${response.status}`);
    data = await response.json();
  } catch (error) {
    data = loadEmbeddedData();
    if (!data) throw error;
  }

  document.title = `${data.hero.name} | Matrimonial Profile`;
  renderHero(data);
  renderSidebar(data);
  renderContent(data);

  if (new URLSearchParams(window.location.search).get("print") === "1") {
    setTimeout(() => window.print(), 0);
  }
}

main().catch((error) => {
  document.body.replaceChildren();
  const main = el("main");
  main.style.maxWidth = "720px";
  main.style.margin = "40px auto";
  main.style.padding = "24px";
  appendTextBlock(main, "The matrimonial profile could not load", "h1");
  appendTextBlock(main, error.message, "p");
  document.body.appendChild(main);
});
