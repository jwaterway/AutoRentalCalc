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
  "utilization",
  "includedPercent"
];

const modelFieldIds = ["autoName", ...ids];
const modelStorageKey = "autoRentalCalcModelsV1";
const modelSlotCount = 10;
let selectedModelSlot = 0;
let modelSlots = loadModelSlots();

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

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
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

function loadModelSlots() {
  try {
    const raw = localStorage.getItem(modelStorageKey);
    if (!raw) {
      return Array.from({ length: modelSlotCount }, () => null);
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return Array.from({ length: modelSlotCount }, () => null);
    }

    return Array.from({ length: modelSlotCount }, (_, index) => parsed[index] || null);
  } catch {
    return Array.from({ length: modelSlotCount }, () => null);
  }
}

function persistModelSlots() {
  localStorage.setItem(modelStorageKey, JSON.stringify(modelSlots));
}

function getSlotLabel(index, slotData) {
  const base = `Model ${index + 1}`;
  const autoName = slotData && typeof slotData.autoName === "string" ? slotData.autoName.trim() : "";
  return autoName ? `${base}: ${autoName}` : base;
}

function setModelStatus(text) {
  const status = document.getElementById("modelStatus");
  if (status) {
    status.textContent = text;
  }
}

function renderModelSlotControls() {
  const select = document.getElementById("modelSlotSelect");
  if (select) {
    Array.from(select.options).forEach((option, index) => {
      option.textContent = getSlotLabel(index, modelSlots[index]);
    });
    select.value = String(selectedModelSlot + 1);
  }

  document.querySelectorAll(".model-slot-btn").forEach((button) => {
    const slot = Number.parseInt(button.dataset.slot || "0", 10);
    button.textContent = getSlotLabel(slot, modelSlots[slot]);
    button.title = getSlotLabel(slot, modelSlots[slot]);
    button.classList.toggle("selected", slot === selectedModelSlot);
    button.classList.toggle("has-data", Boolean(modelSlots[slot]));
  });
}

function captureCurrentModel() {
  const values = {};
  modelFieldIds.forEach((id) => {
    const el = document.getElementById(id);
    if (el) {
      values[id] = el.value;
    }
  });

  return {
    autoName: (values.autoName || "").trim(),
    values,
    savedAt: new Date().toISOString()
  };
}

function applyModel(slotData) {
  if (!slotData || !slotData.values) {
    return;
  }

  modelFieldIds.forEach((id) => {
    if (slotData.values[id] === undefined) {
      return;
    }

    const el = document.getElementById(id);
    if (el) {
      el.value = slotData.values[id];
    }
  });

  recalc();
}

function resetFieldsToDefaults() {
  modelFieldIds.forEach((id) => {
    const el = document.getElementById(id);
    if (!el) {
      return;
    }

    if (el.tagName === "SELECT") {
      const defaultIndex = Array.from(el.options).findIndex((option) => option.defaultSelected);
      el.selectedIndex = defaultIndex >= 0 ? defaultIndex : 0;
      return;
    }

    if (id === "autoName") {
      el.value = "";
      return;
    }

    el.value = el.defaultValue;
  });

  recalc();
}

function saveSelectedModelSlot() {
  modelSlots[selectedModelSlot] = captureCurrentModel();
  persistModelSlots();
  renderModelSlotControls();
  setModelStatus(`Saved ${getSlotLabel(selectedModelSlot, modelSlots[selectedModelSlot])}.`);
}

function loadSelectedModelSlot() {
  const slotData = modelSlots[selectedModelSlot];
  if (!slotData) {
    setModelStatus(`${getSlotLabel(selectedModelSlot)} is empty.`);
    return;
  }

  applyModel(slotData);
  setModelStatus(`Loaded ${getSlotLabel(selectedModelSlot, slotData)}.`);
}

function clearSelectedModelSlot() {
  modelSlots[selectedModelSlot] = null;
  persistModelSlots();
  renderModelSlotControls();
  setModelStatus(`Cleared ${getSlotLabel(selectedModelSlot)}.`);
}

function loadEmptyModel() {
  resetFieldsToDefaults();
  setModelStatus("Loaded empty model defaults. Save to store in a slot.");
}

function setSelectedSlot(slotIndex) {
  selectedModelSlot = clamp(slotIndex, 0, modelSlotCount - 1);
  renderModelSlotControls();
}

function initModelControls() {
  const slotSelect = document.getElementById("modelSlotSelect");
  const saveButton = document.getElementById("saveModelBtn");
  const loadButton = document.getElementById("loadModelBtn");
  const clearButton = document.getElementById("clearModelBtn");
  const loadEmptyButton = document.getElementById("loadEmptyBtn");

  if (slotSelect) {
    slotSelect.addEventListener("change", () => {
      const slot = Number.parseInt(slotSelect.value, 10) - 1;
      setSelectedSlot(Number.isFinite(slot) ? slot : 0);
    });
  }

  document.querySelectorAll(".model-slot-btn").forEach((button) => {
    button.addEventListener("click", () => {
      const slot = Number.parseInt(button.dataset.slot || "0", 10);
      setSelectedSlot(Number.isFinite(slot) ? slot : 0);
      loadSelectedModelSlot();
    });
  });

  if (saveButton) {
    saveButton.addEventListener("click", saveSelectedModelSlot);
  }

  if (loadButton) {
    loadButton.addEventListener("click", loadSelectedModelSlot);
  }

  if (clearButton) {
    clearButton.addEventListener("click", clearSelectedModelSlot);
  }

  if (loadEmptyButton) {
    loadEmptyButton.addEventListener("click", loadEmptyModel);
  }

  renderModelSlotControls();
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
  const planCut = clamp(inputNumber("planCut"), 60, 100) / 100;
  const rentalPrice = inputNumber("rentalPrice");
  const utilization = clamp(inputNumber("utilization"), 0, 100) / 100;
  const includedPercent = clamp(inputNumber("includedPercent"), 1, 100);

  return {
    maintenancePerMile,
    depreciationPerMile,
    totalPerMile,
    maxMiles,
    planCut,
    rentalPrice,
    utilization,
    includedPercent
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
    const amount = asMoney(miles * totalPerMile);
    setValue(`cost${miles}`, amount);
    setValue(`costRow${miles}`, amount);
  });
}

function renderScenarios(core) {
  const host = document.getElementById("scenarioGrid");
  host.innerHTML = "";

  const template = document.getElementById("scenarioTemplate");
  const factor = core.includedPercent / 100;
  const values = calculateScenario(core, factor);
  const card = template.content.firstElementChild.cloneNode(true);

  card.querySelector(".miles-pill").textContent = `${core.includedPercent}% Miles`;
  card.querySelector(".util-pill").textContent = `${Math.round(core.utilization * 100)}% Utilization`;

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
}

function recalc() {
  const core = calculateCore();
  setValue("utilizationDisplay", `${Math.round(core.utilization * 100)}%`);
  setValue("includedPercentDisplay", `${core.includedPercent}%`);

  setValue("depPerMile", asMoney(core.depreciationPerMile));
  setValue("maintPerMile", asMoney(core.maintenancePerMile));
  setValue("totalPerMile", asMoney(core.totalPerMile));

  renderCostTable(core.totalPerMile);
  renderScenarios(core);
}

ids.forEach((id) => {
  const el = document.getElementById(id);
  el.addEventListener("input", recalc);
  el.addEventListener("change", recalc);
});

const autoNameInput = document.getElementById("autoName");
if (autoNameInput) {
  autoNameInput.addEventListener("input", () => {
    setModelStatus("Name updated. Click Save Slot to store this model.");
  });
}

function stepIncludedPercent(delta) {
  const slider = document.getElementById("includedPercent");
  const current = Number.parseInt(slider.value, 10);
  const next = clamp((Number.isFinite(current) ? current : 100) + delta, 1, 100);
  slider.value = String(next);
  recalc();
}

function onIncludedPercentWheel(event) {
  event.preventDefault();
  const delta = event.deltaY > 0 ? -1 : 1;
  stepIncludedPercent(delta);
}

function stepUtilization(delta) {
  const slider = document.getElementById("utilization");
  const current = Number.parseInt(slider.value, 10);
  const next = clamp((Number.isFinite(current) ? current : 70) + delta, 0, 100);
  slider.value = String(next);
  recalc();
}

function stepRentalPrice(delta) {
  const input = document.getElementById("rentalPrice");
  const current = Number.parseFloat(input.value);
  const next = Math.max(0, (Number.isFinite(current) ? current : 60) + delta);
  input.value = String(next);
  recalc();
}

function onUtilizationWheel(event) {
  event.preventDefault();
  const delta = event.deltaY > 0 ? -1 : 1;
  stepUtilization(delta);
}

document.getElementById("mileDown").addEventListener("click", () => stepIncludedPercent(-1));
document.getElementById("mileUp").addEventListener("click", () => stepIncludedPercent(1));
document.getElementById("includedPercent").addEventListener("wheel", onIncludedPercentWheel, { passive: false });
document.getElementById("utilDown").addEventListener("click", () => stepUtilization(-1));
document.getElementById("utilUp").addEventListener("click", () => stepUtilization(1));
document.getElementById("utilization").addEventListener("wheel", onUtilizationWheel, { passive: false });
document.getElementById("priceDown").addEventListener("click", () => stepRentalPrice(-1));
document.getElementById("priceUp").addEventListener("click", () => stepRentalPrice(1));

initModelControls();
recalc();
