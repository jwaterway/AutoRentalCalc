const ids = [
  "tires",
  "oil",
  "flushes",
  "brakes",
  "suspension",
  "other",
  "startValue",
  "endValue",
  "depreciationMiles",
  "maxMiles",
  "planCut",
  "rentalPrice",
  "utilization"
];

const scenarioDefs = [
  { name: "100% Miles", factor: 1, tag: "Base" },
  { name: "50% Miles", factor: 0.5, tag: "Half Use" },
  { name: "25% Miles", factor: 0.25, tag: "Light Use" }
];

const numberFormat = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
});

const percentFormat = new Intl.NumberFormat("en-US", {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1
});

function inputNumber(id) {
  const el = document.getElementById(id);
  const value = Number.parseFloat(el.value);
  return Number.isFinite(value) ? value : 0;
}

function asMoney(value) {
  return numberFormat.format(value || 0);
}

function asPercent(value) {
  return percentFormat.format(value || 0);
}

function asMiles(value) {
  return `${Math.round(value || 0)} mi`;
}

function calculateCore() {
  const maintenancePerMile =
    inputNumber("tires") +
    inputNumber("oil") +
    inputNumber("flushes") +
    inputNumber("brakes") +
    inputNumber("suspension") +
    inputNumber("other");

  const startValue = inputNumber("startValue");
  const endValue = inputNumber("endValue");
  const depreciationMiles = Math.max(inputNumber("depreciationMiles"), 1);
  const depreciationPerMile = (startValue - endValue) / depreciationMiles;

  const totalPerMile = maintenancePerMile + depreciationPerMile;

  const maxMiles = inputNumber("maxMiles");
  const planCut = inputNumber("planCut");
  const rentalPrice = inputNumber("rentalPrice");
  const utilization = inputNumber("utilization");

  return {
    maintenancePerMile,
    depreciationPerMile,
    totalPerMile,
    maxMiles,
    planCut,
    rentalPrice,
    utilization
  };
}

function calculateScenario(core, factor) {
  const includedMiles = core.maxMiles * factor;
  const dailyCost = includedMiles * core.totalPerMile;

  const hostCut = core.planCut * core.rentalPrice;
  const dailyProfit = hostCut - dailyCost;
  const margin = hostCut === 0 ? 0 : dailyProfit / hostCut;

  const monthlyEarnings = hostCut * 30 * core.utilization;
  const yearlyEarnings = monthlyEarnings * 12;

  const monthlyProfit = dailyProfit * 30 * core.utilization;
  const yearlyProfit = monthlyProfit * 12;

  const breakevenPrice = core.planCut === 0 ? 0 : dailyCost / core.planCut;

  const overageCharge = core.maxMiles === 0 ? 0 : core.rentalPrice / core.maxMiles;
  const overageHostCut = overageCharge * core.planCut;
  const overageProfit = overageHostCut - core.totalPerMile;

  return {
    includedMiles,
    dailyCost,
    breakevenPrice,
    hostCut,
    dailyProfit,
    margin,
    monthlyEarnings,
    monthlyProfit,
    yearlyEarnings,
    yearlyProfit,
    overageCharge,
    overageProfit
  };
}

function setValue(id, text) {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = text;
  }
}

function renderCostTable(totalPerMile) {
  [50, 100, 150, 200, 250].forEach((miles) => {
    setValue(`cost${miles}`, asMoney(miles * totalPerMile));
  });
}

function renderScenarios(core) {
  const host = document.getElementById("scenarioGrid");
  host.innerHTML = "";

  const template = document.getElementById("scenarioTemplate");

  scenarioDefs.forEach((def) => {
    const values = calculateScenario(core, def.factor);
    const card = template.content.firstElementChild.cloneNode(true);

    card.querySelector(".scenario-title").textContent = def.name;
    card.querySelector(".pill").textContent = def.tag;

    const map = {
      includedMiles: asMiles(values.includedMiles),
      dailyCost: asMoney(values.dailyCost),
      breakevenPrice: asMoney(values.breakevenPrice),
      hostCut: asMoney(values.hostCut),
      dailyProfit: asMoney(values.dailyProfit),
      margin: asPercent(values.margin),
      monthlyEarnings: asMoney(values.monthlyEarnings),
      monthlyProfit: asMoney(values.monthlyProfit),
      yearlyEarnings: asMoney(values.yearlyEarnings),
      yearlyProfit: asMoney(values.yearlyProfit),
      overageCharge: asMoney(values.overageCharge),
      overageProfit: asMoney(values.overageProfit)
    };

    card.querySelectorAll("[data-key]").forEach((node) => {
      const key = node.getAttribute("data-key");
      node.textContent = map[key] || "-";
      if (["dailyProfit", "monthlyProfit", "yearlyProfit", "overageProfit"].includes(key)) {
        node.classList.toggle("positive", values[key] >= 0);
        node.classList.toggle("negative", values[key] < 0);
      }
    });

    host.appendChild(card);
  });
}

function recalc() {
  const core = calculateCore();

  setValue("depPerMile", asMoney(core.depreciationPerMile));
  setValue("maintPerMile", asMoney(core.maintenancePerMile));
  setValue("totalPerMile", asMoney(core.totalPerMile));

  renderCostTable(core.totalPerMile);
  renderScenarios(core);
}

ids.forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener("input", recalc);
});

recalc();
