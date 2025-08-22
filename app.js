const feeds = {
  "General News": [
    "https://feeds.bbci.co.uk/news/world/rss.xml",
    "http://rss.cnn.com/rss/edition.rss",
    "https://feeds.npr.org/1001/rss.xml"
  ],
  "Finance": [
    "https://feeds.content.dowjones.io/public/rss/mw_topstories"
  ],
  "Tech News": [
    "https://www.theverge.com/rss/index.xml"
  ],
  "Sport": [
    "https://www.espn.com/espn/rss/news",
    "https://feeds.bbci.co.uk/sport/rss.xml"
  ]
};

const proxy = "https://api.rss2json.com/v1/api.json?rss_url=";

const spinner = document.getElementById("loading");
const container = document.getElementById("rss-container");
const refreshBtn = document.getElementById("refresh-btn");

const lastRefreshEl = document.getElementById("last-refresh");

function updateLastRefreshTime() {
  const now = new Date();
  lastRefreshEl.textContent = `Last refreshed: ${now.toLocaleTimeString()}`;
}


function showSpinner() {
  spinner.classList.remove("hidden");
}

function hideSpinner() {
  spinner.classList.add("hidden");
}

async function fetchFeed(url) {
  try {
    const res = await fetch(proxy + encodeURIComponent(url));
    if (!res.ok) throw new Error("Network response not OK");
    const data = await res.json();
    if (!data.items || data.items.length === 0) throw new Error("No items");
    return data.items;
  } catch (err) {
    console.error("Failed to fetch:", url, err);
    return { error: true, url };
  }
}

function createCard(item) {
  const description = item.description || item.content || "";
  const shortDesc = description.length > 300
    ? description.slice(0, 300) + "..."
    : description;

  return `
    <div class="bg-white rounded shadow p-4 flex space-x-4 mb-4 text-sm">
      ${item.thumbnail ? `<img src="${item.thumbnail}" alt="" class="w-24 h-24 object-cover rounded">` : ''}
      <div class="flex-1">
        <a href="${item.link}" target="_blank" class="text-base font-semibold hover:underline block">
          ${item.title}
        </a>
        <p class="text-gray-500 mt-1">${item.pubDate ? new Date(item.pubDate).toLocaleString() : ''}</p>
        <p class="text-gray-700 mt-2">${stripHtml(shortDesc)}</p>
      </div>
    </div>
  `;
}

function stripHtml(html) {
  const tmp = document.createElement("div");
  tmp.innerHTML = html;
  return tmp.textContent || tmp.innerText || "";
}


function createErrorCard(url) {
  return `
    <div class="bg-red-100 text-red-800 p-4 rounded mb-4">
      ⚠️ Failed to load feed from: <code>${url}</code>
    </div>
  `;
}

function toggleSection(id) {
  const section = document.getElementById(id);
  const toggle = document.getElementById(`${id}-toggle`);
  const isOpen = !section.classList.contains("hidden");

  if (isOpen) {
    section.classList.add("hidden");
    toggle.textContent = "+";
  } else {
    section.classList.remove("hidden");
    toggle.textContent = "–";
  }
}

async function loadFeeds() {
  container.innerHTML = "";
  showSpinner();

  for (const [section, urls] of Object.entries(feeds)) {
    const sectionId = section.replace(/\s+/g, '-').toLowerCase();
    const sectionDiv = document.createElement("div");

    sectionDiv.innerHTML = `
      <div class="bg-blue-600 text-white px-4 py-2 rounded cursor-pointer flex justify-between items-center" onclick="toggleSection('${sectionId}')">
        <h2 class="text-xl font-bold">${section}</h2>
        <span id="${sectionId}-toggle" class="text-lg">+</span>
      </div>
      <div id="${sectionId}" class="hidden mt-2"></div>
    `;

    container.appendChild(sectionDiv);

    const sectionContent = document.getElementById(sectionId);
    let allCards = [];

    for (const url of urls) {
      const result = await fetchFeed(url);

      if (result.error) {
        allCards.push(createErrorCard(result.url));
      } else {
        allCards.push(...result.slice(0, 5).map(createCard));
      }
    }

    sectionContent.innerHTML = allCards.join("");
  }

  hideSpinner();
  updateLastRefreshTime();
}

// Event: Refresh button
refreshBtn.addEventListener("click", () => {
  loadFeeds();
});

// Load on page ready

window.onload = loadFeeds;
