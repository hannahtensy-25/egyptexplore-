
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

// ==========================================
// 1. DESTINATIONS
// ==========================================

const destinations = [
  {
    name: "Giza Pyramids",
    region: "GIZA",
    description: "Explore the Great Pyramid of Khufu.",
    lat: 29.9792,
    lon: 31.1342,
    image: "https://images.unsplash.com/photo-1568322445389-f64ac2515020?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Great Sphinx",
    region: "GIZA",
    description: "Discover the famous limestone monument.",
    lat: 29.9753,
    lon: 31.1376,
    image: "https://images.unsplash.com/photo-1603565816030-6b389eeb23cb?auto=format&fit=crop&w=900&q=80"
  },
  {
    name: "Luxor Temple",
    region: "LUXOR",
    description: "Visit the historic Egyptian temple.",
    lat: 25.6995,
    lon: 32.6391,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTn7PQsJ0H1QZgR6EAbSbLbDKy0zX76Seo66rTjbeoaGA&s=10"
  },
  {
    name: "Karnak Temple",
    region: "LUXOR",
    description: "Explore the monumental temple complex.",
    lat: 25.7188,
    lon: 32.6573,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTiZAGQL2tUCz5SkEN3M247qniCWbnENnbDHYICOhpXtg&s=10"
  },
  {
    name: "Valley of the Kings",
    region: "LUXOR",
    description: "Discover the royal burial ground.",
    lat: 25.7402,
    lon: 32.6014,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRY0qrJoB8zqoT8vUYEYApvrbQaILemXuyhzV8AGdbgzQ&s=10"
  },
  {
    name: "Abu Simbel",
    region: "ASWAN",
    description: "Explore the monumental rock-cut temples.",
    lat: 22.3372,
    lon: 31.6258,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcReGsTV69LRYwm_MckumAJl-CPnScL2dXVOex1uiT_Jzg&s=10"
  },
  {
    name: "Philae Temple",
    region: "ASWAN",
    description: "Discover the island temple of Isis.",
    lat: 24.0259,
    lon: 32.8849,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRR9eQDgrZE9fLVstZdgtkCC9qvWlEiD8VJcPr11iLh2Q&s=10"
  },
  {
    name: "Alexandria",
    region: "MEDITERRANEAN",
    description: "Explore the historic Mediterranean city.",
    lat: 31.2001,
    lon: 29.9187,
    image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTjuTer1Fu8iLK7wrLvuIB0RL0wiGO2DY7xLs9Xl7gQBg&s=10"
  }
];

// ==========================================
// 2. NAVIGATION
// ==========================================

const pages = document.querySelectorAll(".page");
const mainNav = document.getElementById("mainNav");

function showPage(name) {
  const selected = document.getElementById(name);
  if (!selected) return;

  pages.forEach(page => page.classList.remove("active"));
  selected.classList.add("active");

  document.querySelectorAll("#mainNav button").forEach(button => {
    button.classList.toggle("active", button.dataset.page === name);
  });

  mainNav.classList.remove("show");

  window.scrollTo({ top: 0, behavior: "smooth" });

  if (name === "museum") {
    setTimeout(resize3D, 100);
  }

  if (name === "currency" && !ratesLoaded) {
    loadCurrencies();
  }

  if (name === "weather") {
    loadWeather(weatherSelect.value);
  }
}

document.querySelectorAll("[data-page]").forEach(button => {
  button.addEventListener("click", event => {
    event.preventDefault();
    showPage(button.dataset.page);
  });
});

document.getElementById("menuBtn").addEventListener("click", () => {
  mainNav.classList.toggle("show");
});

// ==========================================
// 3. DESTINATION SEARCH
// ==========================================

const destinationGrid = document.getElementById("destinationGrid");

function renderDestinations(list) {
  destinationGrid.innerHTML = "";

  if (!list.length) {
    destinationGrid.textContent = "No destinations found.";
    return;
  }

  list.forEach(destination => {
    const card = document.createElement("article");
    card.className = "destination-card";
    card.tabIndex = 0;

    const image = document.createElement("img");
    image.src = destination.image;
    image.alt = destination.name;
    image.loading = "lazy";

    image.onerror = () => {
      image.src = "https://images.unsplash.com/photo-1503177119275-0aa32b3a9368?auto=format&fit=crop&w=900&q=80";
    };

    const content = document.createElement("div");
    content.className = "destination-content";

    const region = document.createElement("small");
    region.textContent = destination.region;

    const title = document.createElement("h3");
    title.textContent = destination.name;

    const description = document.createElement("p");
    description.textContent = destination.description;

    content.append(region, title, description);
    card.append(image, content);

    function select() {
      selectMapDestination(destination.name);
      showPage("map");
    }

    card.addEventListener("click", select);

    card.addEventListener("keydown", event => {
      if (event.key === "Enter") select();
    });

    destinationGrid.appendChild(card);
  });
}

renderDestinations(destinations);

document.getElementById("destinationSearch")
.addEventListener("input", event => {

  const query = event.target.value.toLowerCase();

  renderDestinations(
    destinations.filter(destination =>
      `${destination.name} ${destination.region} ${destination.description}`
      .toLowerCase()
      .includes(query)
    )
  );
});

// ==========================================
// 4. GOOGLE MAPS
// ==========================================

const mapSelect = document.getElementById("mapPlace");
const mapFrame = document.getElementById("googleMap");
const mapList = document.getElementById("mapDestinationList");

destinations.forEach(destination => {

  const option = document.createElement("option");
  option.value = destination.name;
  option.textContent = destination.name;
  mapSelect.appendChild(option);

  const button = document.createElement("button");
  button.textContent = "↗ " + destination.name;

  button.addEventListener("click", () => {
    selectMapDestination(destination.name);
  });

  mapList.appendChild(button);
});

function selectMapDestination(name) {

  const destination = destinations.find(item => item.name === name);
  if (!destination) return;

  mapSelect.value = destination.name;

  document.getElementById("mapPlaceName").textContent =
    destination.name;

  document.getElementById("mapPlaceDescription").textContent =
    destination.description;

  mapFrame.src =
    `https://www.google.com/maps?q=${destination.lat},${destination.lon}&z=14&output=embed`;

  document.getElementById("openGoogleMaps").onclick = () => {
    window.open(
      `https://www.google.com/maps/search/?api=1&query=${destination.lat},${destination.lon}`,
      "_blank",
      "noopener"
    );
  };
}

mapSelect.addEventListener("change", event => {
  selectMapDestination(event.target.value);
});

selectMapDestination(destinations[0].name);

// ==========================================
// 5. CURRENCY CONVERTER
// ==========================================

let currencyRates = {};
let currencyNames = {};
let ratesLoaded = false;

async function loadCurrencies() {

  const select = document.getElementById("toCurrency");

  select.innerHTML = '<option value="">Loading...</option>';

  try {

    const [currencyResponse, rateResponse] = await Promise.all([
      fetch("https://api.frankfurter.dev/v2/currencies"),
      fetch("https://api.frankfurter.dev/v2/rates?base=EGP")
    ]);

    if (!currencyResponse.ok || !rateResponse.ok) {
      throw new Error("Currency service unavailable");
    }

    const currencies = await currencyResponse.json();
    const rates = await rateResponse.json();

    currencyNames = {};

    currencies.forEach(currency => {
      currencyNames[currency.iso_code] = currency.name;
    });

    currencyRates = {};

    rates.forEach(item => {
      currencyRates[item.quote] = item.rate;
    });

    select.innerHTML = "";

    Object.keys(currencyRates).sort().forEach(code => {

      const option = document.createElement("option");
      option.value = code;
      option.textContent = `${code} - ${currencyNames[code] || code}`;

      select.appendChild(option);
    });

    select.value = currencyRates.INR ? "INR" : "USD";

    ratesLoaded = true;

    document.getElementById("currencyDate").textContent =
      `Reference rate date: ${rates[0]?.date || "Not provided"}. Source: Frankfurter.`;

    convertCurrency();

  } catch (error) {

    select.innerHTML = '<option value="">Unavailable</option>';

    document.getElementById("currencyDate").textContent =
      "Currency service unavailable. Try again later.";

    console.error(error);
  }
}

function convertCurrency() {

  const amount = Number(document.getElementById("amount").value);
  const target = document.getElementById("toCurrency").value;

  const output = document.getElementById("convertedAmount");
  const details = document.getElementById("conversionDetails");

  if (!Number.isFinite(amount) || amount < 0 || !target) {
    output.textContent = "--";
    details.textContent = "Enter a valid amount and currency.";
    return;
  }

  const rate = currencyRates[target];

  if (!rate) {
    output.textContent = "--";
    details.textContent = "Rate unavailable.";
    return;
  }

  const result = amount * rate;

  const formatted = new Intl.NumberFormat("en-US", {
    maximumFractionDigits: 4
  }).format(result);

  output.textContent = `${formatted} ${target}`;

  details.textContent =
    `${amount.toLocaleString("en-US")} EGP = ${formatted} ${target}`;
}

document.getElementById("convertBtn")
.addEventListener("click", convertCurrency);

document.getElementById("amount")
.addEventListener("input", convertCurrency);

document.getElementById("toCurrency")
.addEventListener("change", convertCurrency);

// ==========================================
// 6. WEATHER
// ==========================================

const weatherSelect = document.getElementById("weatherPlace");

destinations.forEach(destination => {

  const option = document.createElement("option");
  option.value = destination.name;
  option.textContent = destination.name;

  weatherSelect.appendChild(option);
});

const weatherDescriptions = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Dense drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  71: "Snow",
  80: "Rain showers",
  81: "Rain showers",
  82: "Heavy showers",
  95: "Thunderstorm"
};

async function loadWeather(name) {

  const destination = destinations.find(item => item.name === name);
  if (!destination) return;

  document.getElementById("weatherDescription").textContent =
    "Loading weather...";

  try {

    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${destination.lat}&longitude=${destination.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=Africa%2FCairo`;

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Weather unavailable");
    }

    const data = await response.json();
    const current = data.current;

    document.getElementById("temperature").textContent =
      `${Math.round(current.temperature_2m)}°C`;

    document.getElementById("weatherDescription").textContent =
      weatherDescriptions[current.weather_code] || "Current conditions";

    document.getElementById("humidity").textContent =
      `${current.relative_humidity_2m}%`;

    document.getElementById("wind").textContent =
      `${current.wind_speed_10m} km/h`;

    document.getElementById("feelsLike").textContent =
      `${Math.round(current.apparent_temperature)}°C`;

    document.getElementById("weatherIcon").textContent =
      current.weather_code === 0 ? "☀" :
      current.weather_code <= 3 ? "⛅" :
      current.weather_code >= 95 ? "⛈" : "☁";

    document.getElementById("weatherUpdated").textContent =
      `${destination.name} · ${current.time.replace("T", " ")} · Open-Meteo`;

  } catch (error) {

    document.getElementById("weatherDescription").textContent =
      "Unable to load weather. Check your internet.";

    console.error(error);
  }
}

weatherSelect.addEventListener("change", event => {
  loadWeather(event.target.value);
});

weatherSelect.value = destinations[0].name;

// ==========================================
// 7. EGYPT MULTI-CITY LIVE CLOCK
// ==========================================

const egyptCities = [
  { name: "Cairo", icon: "🏛️", zone: "Africa/Cairo" },
  { name: "Giza", icon: "🔺", zone: "Africa/Cairo" },
  { name: "Alexandria", icon: "🌊", zone: "Africa/Cairo" },
  { name: "Luxor", icon: "🏺", zone: "Africa/Cairo" },
  { name: "Aswan", icon: "🌴", zone: "Africa/Cairo" },
  { name: "Hurghada", icon: "🏖️", zone: "Africa/Cairo" },
  { name: "Sharm El-Sheikh", icon: "🐠", zone: "Africa/Cairo" },
  { name: "Port Said", icon: "⛵", zone: "Africa/Cairo" },
  { name: "Siwa Oasis", icon: "🌵", zone: "Africa/Cairo" },
  { name: "Suez", icon: "🚢", zone: "Africa/Cairo" }
];

let selectedEgyptCity = "Cairo";

function getEgyptTime(zone) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  }).format(new Date());
}

function getEgyptDate(zone) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date());
}

function updateSelectedCityClock() {

  const city = egyptCities.find(item => item.name === selectedEgyptCity);
  if (!city) return;

  document.getElementById("selectedCityName").textContent =
    city.name + ", Egypt";

  document.getElementById("selectedCityTime").textContent =
    getEgyptTime(city.zone);

  document.getElementById("selectedCityDate").textContent =
    getEgyptDate(city.zone);

  document.querySelectorAll(".city-clock-card").forEach(card => {
    card.classList.toggle(
      "selected",
      card.dataset.city === selectedEgyptCity
    );
  });
}

function createEgyptCityCards() {

  const grid = document.getElementById("cityClockGrid");

  egyptCities.forEach(city => {

    const card = document.createElement("div");
    card.className = "city-clock-card";
    card.dataset.city = city.name;
    card.tabIndex = 0;
    card.setAttribute("role", "button");

    const icon = document.createElement("div");
    icon.className = "city-icon";
    icon.textContent = city.icon;

    const title = document.createElement("h3");
    title.textContent = city.name;

    const time = document.createElement("p");
    time.className = "city-time";
    time.dataset.time = city.name;

    const date = document.createElement("p");
    date.className = "city-date";
    date.dataset.date = city.name;

    const zone = document.createElement("p");
    zone.className = "city-zone";
    zone.textContent = "AFRICA / CAIRO";

    card.append(icon, title, time, date, zone);

    function selectCity() {
      selectedEgyptCity = city.name;
      document.getElementById("cityTimeSelect").value = city.name;
      updateSelectedCityClock();
    }

    card.addEventListener("click", selectCity);

    card.addEventListener("keydown", event => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectCity();
      }
    });

    grid.appendChild(card);
  });
}

function updateAllEgyptClocks() {

  egyptCities.forEach(city => {

    const timeElement =
      document.querySelector(`[data-time="${city.name}"]`);

    const dateElement =
      document.querySelector(`[data-date="${city.name}"]`);

    if (timeElement) {
      timeElement.textContent = getEgyptTime(city.zone);
    }

    if (dateElement) {
      dateElement.textContent = getEgyptDate(city.zone);
    }
  });

  updateSelectedCityClock();
}

const citySelect = document.getElementById("cityTimeSelect");

egyptCities.forEach(city => {

  const option = document.createElement("option");
  option.value = city.name;
  option.textContent = city.name;

  citySelect.appendChild(option);
});

citySelect.addEventListener("change", event => {
  selectedEgyptCity = event.target.value;
  updateSelectedCityClock();
});

createEgyptCityCards();
updateAllEgyptClocks();

setInterval(updateAllEgyptClocks, 1000);

// ==========================================
// 8. WEBSITE LANGUAGE SELECTOR
// ==========================================

const translations = {
  en: [
    "Home",
    "Destinations",
    "Google Map",
    "3D Museum",
    "Currency",
    "Weather & Time",
    "Ancient Translator"
  ],

  ta: [
    "முகப்பு",
    "சுற்றுலா இடங்கள்",
    "கூகுள் வரைபடம்",
    "3D அருங்காட்சியகம்",
    "நாணயம்",
    "வானிலை மற்றும் நேரம்",
    "பண்டைய மொழிபெயர்ப்பாளர்"
  ],

  hi: [
    "होम",
    "स्थान",
    "गूगल मैप",
    "3D संग्रहालय",
    "मुद्रा",
    "मौसम और समय",
    "प्राचीन अनुवादक"
  ],

  ar: [
    "الرئيسية",
    "الوجهات",
    "خرائط جوجل",
    "متحف ثلاثي الأبعاد",
    "العملة",
    "الطقس والوقت",
    "المترجم القديم"
  ],

  fr: [
    "Accueil",
    "Destinations",
    "Google Maps",
    "Musée 3D",
    "Devise",
    "Météo et heure",
    "Traducteur ancien"
  ],

  es: [
    "Inicio",
    "Destinos",
    "Google Maps",
    "Museo 3D",
    "Moneda",
    "Clima y hora",
    "Traductor antiguo"
  ]
};

document.getElementById("languageSelect")
.addEventListener("change", event => {

  const language = event.target.value;
  const labels = translations[language] || translations.en;

  document.querySelectorAll("#mainNav button").forEach((button, index) => {
    button.textContent = labels[index] || translations.en[index];
  });

  document.documentElement.lang = language;
  document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
});

// ==========================================
// 9. THREE.JS 3D MUSEUM
// ==========================================

const host = document.getElementById("threeViewer");

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x171109, 12, 28);

const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
camera.position.set(6, 5, 9);

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
});

renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;

host.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = .06;
controls.minDistance = 4;
controls.maxDistance = 17;
controls.maxPolarAngle = Math.PI * .48;

scene.add(new THREE.HemisphereLight(0xffe5b5, 0x332515, 2));

const mainLight = new THREE.DirectionalLight(0xffdca0, 3);
mainLight.position.set(5, 8, 6);
scene.add(mainLight);

const fillLight = new THREE.PointLight(0x9b7440, 35, 20);
fillLight.position.set(-5, 4, -4);
scene.add(fillLight);

const floor = new THREE.Mesh(
  new THREE.CircleGeometry(8, 64),
  new THREE.MeshStandardMaterial({
    color: 0x352716,
    roughness: .9
  })
);

floor.rotation.x = -Math.PI / 2;
floor.position.y = -.12;
scene.add(floor);

const grid = new THREE.GridHelper(16, 32, 0x80643b, 0x3d3020);
grid.position.y = -.1;
scene.add(grid);

const stone = new THREE.MeshStandardMaterial({
  color: 0xc6a36b,
  roughness: .85
});

const darkStone = new THREE.MeshStandardMaterial({
  color: 0x70502d,
  roughness: .9
});

const gold = new THREE.MeshStandardMaterial({
  color: 0xd6b36d,
  roughness: .4,
  metalness: .5
});

const modelGroup = new THREE.Group();
scene.add(modelGroup);

function addBox(w, h, d, material, x, y, z) {

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    material
  );

  mesh.position.set(x, y, z);
  modelGroup.add(mesh);

  return mesh;
}

function clearModel() {

  while (modelGroup.children.length) {

    const mesh = modelGroup.children[0];

    modelGroup.remove(mesh);
    mesh.geometry.dispose();
  }
}

function createPyramid() {

  const pyramid = new THREE.Mesh(
    new THREE.ConeGeometry(2.7, 4.5, 4),
    stone
  );

  pyramid.position.y = 2.2;
  pyramid.rotation.y = Math.PI / 4;

  modelGroup.add(pyramid);

  addBox(5.8, .2, 5.8, darkStone, 0, .05, 0);
}

function createTemple() {

  addBox(5, .3, 3.5, darkStone, 0, .1, 0);
  addBox(4.7, .35, 3.2, stone, 0, .4, 0);

  for (let x = -1.8; x <= 1.81; x += .9) {

    for (const z of [-1.05, 1.05]) {

      const column = new THREE.Mesh(
        new THREE.CylinderGeometry(.22, .28, 2.3, 16),
        gold
      );

      column.position.set(x, 1.65, z);
      modelGroup.add(column);
    }
  }

  addBox(5.2, .35, 3.7, gold, 0, 2.9, 0);
}

function createObelisk() {

  addBox(1.7, .3, 1.7, darkStone, 0, .15, 0);

  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(.12, .48, 4.8, 4),
    stone
  );

  shaft.rotation.y = Math.PI / 4;
  shaft.position.y = 2.7;
  modelGroup.add(shaft);

  const tip = new THREE.Mesh(
    new THREE.ConeGeometry(.18, .5, 4),
    gold
  );

  tip.rotation.y = Math.PI / 4;
  tip.position.y = 5.35;
  modelGroup.add(tip);
}

const modelData = {

  pyramid: {
    title: "Great Pyramid",
    description: "Interactive model inspired by Egyptian pyramid architecture.",
    number: "MODEL 01",
    build: createPyramid
  },

  temple: {
    title: "Egyptian Temple",
    description: "A stylized temple with columns and monumental roof.",
    number: "MODEL 02",
    build: createTemple
  },

  obelisk: {
    title: "Ancient Obelisk",
    description: "A tall stone monument with a tapered shaft.",
    number: "MODEL 03",
    build: createObelisk
  }
};

function setModel(type) {

  const data = modelData[type];
  if (!data) return;

  clearModel();
  data.build();

  document.getElementById("modelTitle").textContent = data.title;

  document.getElementById("modelDescription").textContent =
    data.description;

  document.getElementById("modelNumber").textContent = data.number;

  document.querySelectorAll(".model-btn").forEach(button => {
    button.classList.toggle("active", button.dataset.model === type);
  });

  camera.position.set(6, 5, 9);
  controls.target.set(0, 1.5, 0);
  controls.update();
}

document.querySelectorAll(".model-btn").forEach(button => {
  button.addEventListener("click", () => {
    setModel(button.dataset.model);
  });
});

document.getElementById("resetCamera").addEventListener("click", () => {

  camera.position.set(6, 5, 9);
  controls.target.set(0, 1.5, 0);
  controls.update();
});

function resize3D() {

  const width = host.clientWidth;
  const height = host.clientHeight;

  if (!width || !height) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
}

const resizeObserver = new ResizeObserver(resize3D);
resizeObserver.observe(host);

window.addEventListener("resize", resize3D);

function animate() {

  requestAnimationFrame(animate);

  controls.update();
  renderer.render(scene, camera);
}

setModel("pyramid");
resize3D();
animate();

// ==========================================
// 10. ANCIENT EGYPTIAN VOCABULARY
// ==========================================

const ancientVocabulary = {

  "life": {
    transliteration: "Ankh",
    glyph: "𓋹",
    meaning: "Life"
  },

  "house": {
    transliteration: "Per",
    glyph: "𓉐",
    meaning: "House"
  },

  "good": {
    transliteration: "Nefer",
    glyph: "𓄤",
    meaning: "Good"
  },

  "beautiful": {
    transliteration: "Nefer",
    glyph: "𓄤",
    meaning: "Beautiful"
  },

  "king": {
    transliteration: "Nesut",
    glyph: "𓇓",
    meaning: "King"
  },

  "god": {
    transliteration: "Netjer",
    glyph: "𓊹",
    meaning: "God or deity"
  },

  "water": {
    transliteration: "Mu",
    glyph: "𓈗",
    meaning: "Water"
  },

  "sun": {
    transliteration: "Ra",
    glyph: "𓇳",
    meaning: "Sun"
  }
};

// ==========================================
// 11. PHONETIC HIEROGLYPHIC SIGNS
// ==========================================

const hieroglyphSigns = {

  "sh": "𓈙",
  "kh": "𓐍",
  "th": "𓍿",
  "ch": "𓍿",

  "a": "𓄿",
  "i": "𓇋",
  "y": "𓇌",
  "j": "𓇋",
  "e": "",
  "o": "",
  "u": "𓅱",

  "b": "𓃀",
  "p": "𓊪",
  "f": "𓆑",
  "m": "𓅓",
  "n": "𓈖",
  "r": "𓂋",
  "h": "𓉔",
  "s": "𓋴",
  "z": "𓊃",
  "q": "𓈎",
  "k": "𓎡",
  "g": "𓎼",
  "t": "𓏏",
  "d": "𓂧",
  "w": "𓅱",
  "c": "𓎡",
  "x": "𓐍",
  "v": "𓆑"
};

// ==========================================
// 12. TRANSLATOR ELEMENTS
// ==========================================

const ancientInput = document.getElementById("ancientInput");
const ancientOutput = document.getElementById("ancientOutput");
const sourceLanguage = document.getElementById("sourceLanguage");
const translationMode = document.getElementById("translationMode");

const translateButton =
  document.getElementById("ancientTranslateButton");

const statusText =
  document.getElementById("ancientTranslationStatus");

const characterCount =
  document.getElementById("ancientCharacterCount");

// ==========================================
// 13. CHARACTER COUNTER
// ==========================================

ancientInput.addEventListener("input", () => {

  characterCount.textContent =
    `${ancientInput.value.length} / 500`;
});

// ==========================================
// 14. SOURCE LANGUAGE TO ENGLISH
// ==========================================

async function translateToEnglish(text, language) {

  if (language === "en") return text;

  const url =
    "https://api.mymemory.translated.net/get" +
    `?q=${encodeURIComponent(text)}` +
    `&langpair=${encodeURIComponent(language)}%7Cen`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Source translation service unavailable.");
  }

  const data = await response.json();

  if (
    data.responseStatus !== 200 ||
    !data.responseData?.translatedText
  ) {
    throw new Error(
      data.responseDetails || "Translation failed."
    );
  }

  return data.responseData.translatedText;
}

// ==========================================
// 15. ANCIENT VOCABULARY MODE
// ==========================================

function convertToAncientVocabulary(text) {

  const words = text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) || [];

  if (!words.length) {
    return {
      glyphs: "No matching vocabulary found.",
      transliteration: "Unavailable",
      meaning: "Enter text in a supported language."
    };
  }

  const results = words.map(word => {

    return ancientVocabulary[word] || {
      transliteration: "Unavailable",
      glyph: "—",
      meaning: `No verified vocabulary entry for "${word}"`
    };
  });

  return {
    glyphs: results.map(item => item.glyph).join(" "),
    transliteration: results.map(item => item.transliteration).join(" "),
    meaning: results.map(item => item.meaning).join(" · ")
  };
}

// ==========================================
// 16. PHONETIC HIEROGLYPHIC CONVERTER
// ==========================================

function convertToHieroglyphic(text) {

  const words = text.toLowerCase().match(/[a-z]+|[^a-z]+/g) || [];

  return words.map(word => {

    if (!/[a-z]/.test(word)) return word;

    let result = "";
    let index = 0;

    while (index < word.length) {

      let matched = false;
      const pair = word.slice(index, index + 2);

      if (hieroglyphSigns[pair] !== undefined) {

        result += hieroglyphSigns[pair];
        index += 2;
        matched = true;
      }

      if (!matched) {

        const character = word[index];

        if (hieroglyphSigns[character] !== undefined) {
          result += hieroglyphSigns[character];
        }

        index++;
      }
    }

    return result || "—";

  }).join("");
}

// ==========================================
// 17. MAIN TRANSLATION FUNCTION
// ==========================================

async function translateAncientEgyptian() {

  const input = ancientInput.value.trim();
  const language = sourceLanguage.value;
  const mode = translationMode.value;

  if (!input) {

    statusText.textContent = "Please enter some text first.";
    ancientInput.focus();
    return;
  }

  translateButton.disabled = true;
  translateButton.textContent = "TRANSLATING...";

  ancientOutput.textContent = "Processing your text...";

  try {

    statusText.textContent =
      "Translating source language into English...";

    const englishText = await translateToEnglish(input, language);

    if (mode === "ancient") {

      const result = convertToAncientVocabulary(englishText);

      ancientOutput.textContent =
        `𓂀 ${result.glyphs}\n\n` +
        `Transliteration: ${result.transliteration}\n\n` +
        `Meaning: ${result.meaning}`;

      ancientOutput.dir = "auto";

      statusText.textContent =
        "Educational vocabulary conversion completed. Unknown words are marked rather than guessed.";

    } else {

      const result = convertToHieroglyphic(englishText);

      ancientOutput.textContent =
        `𓂀 ${result}\n\n` +
        `Source pronunciation: ${englishText}\n\n` +
        `Note: Approximate phonetic rendering, not authentic translation.`;

      ancientOutput.dir = "auto";

      statusText.textContent =
        "Phonetic conversion completed. This is an educational approximation.";
    }

  } catch (error) {

    ancientOutput.textContent = "Translation unavailable.";

    statusText.textContent =
      error.message + " Please check your internet connection.";

    console.error(error);

  } finally {

    translateButton.disabled = false;
    translateButton.textContent = "TRANSLATE TEXT ↗";
  }
}

// ==========================================
// 18. TRANSLATE BUTTON
// ==========================================

translateButton.addEventListener("click", translateAncientEgyptian);

ancientInput.addEventListener("keydown", event => {

  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {

    event.preventDefault();
    translateAncientEgyptian();
  }
});

// ==========================================
// 19. CLEAR BUTTON
// ==========================================

document.getElementById("ancientClearButton")
.addEventListener("click", () => {

  ancientInput.value = "";

  ancientOutput.textContent =
    "Your result will appear here...";

  characterCount.textContent = "0 / 500";

  statusText.textContent =
    "Select a language and enter your text.";
});

// ==========================================
// 20. COPY BUTTON
// ==========================================

document.getElementById("ancientCopyButton")
.addEventListener("click", async () => {

  const result = ancientOutput.textContent;

  if (
    !result ||
    result === "Your result will appear here..." ||
    result === "Processing your text..." ||
    result === "Translation unavailable."
  ) {

    statusText.textContent = "There is no result to copy.";
    return;
  }

  try {

    await navigator.clipboard.writeText(result);

    statusText.textContent = "Result copied successfully!";

  } catch (error) {

    statusText.textContent = "Copy unavailable. Copy manually.";
  }
});

// ==========================================
// 21. TRANSLATION MODE SELECTOR
// ==========================================

translationMode.addEventListener("change", () => {

  const label = document.getElementById("ancientOutputLabel");

  if (translationMode.value === "ancient") {

    label.textContent = "ANCIENT EGYPTIAN VOCABULARY";

  } else {

    label.textContent = "PHONETIC HIEROGLYPHIC SIGNS";
  }

  ancientOutput.textContent = "Your result will appear here...";

  statusText.textContent =
    "Enter text and select TRANSLATE TEXT.";
});

// ==========================================
// 22. INITIAL SETTINGS
// ==========================================

showPage("home");

console.log("NEFERT Ancient Egypt Explorer loaded successfully!");
