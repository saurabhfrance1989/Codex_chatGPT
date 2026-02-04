const ITEMS = [
  { name: "Solar PV Module", category: "Solar PV Module" },
  {
    name: "Mono-crystalline TopCON 560 Wp Modules, with inbuilt bypass diode, with junction box arrangement, weather proof IP-65 protection",
    category: "Solar PV Module",
  },
  { name: "Solar PV Grid-tie Inverter", category: "Power Conversion" },
  { name: "Panels", category: "Power Conversion" },
  { name: "DCDB Panel - 2 In 2 Out", category: "Electrical Panels" },
  { name: "ACDB Panel - 1 In 1 Out", category: "Electrical Panels" },
  { name: "MMS Structures & Cable Tray Bridge", category: "Structures" },
  { name: "Module Mounting Structure (RCC Structure @ 15 degree)", category: "Structures" },
  { name: "Lightening Arrester", category: "Protection" },
  { name: "LA Connection Wire", category: "Protection" },
  { name: "Earthing System", category: "Earthing" },
  { name: "Earthing Pit & Electrode", category: "Earthing" },
  { name: "Earthing Connection Wire", category: "Earthing" },
  { name: "Cables", category: "Cables" },
  { name: "Modules to Inverter (Red & Black) Cable", category: "Cables" },
  { name: "Inverter to ACDB Cable", category: "Cables" },
  { name: "ACDB to Main LT Panel Cable", category: "Cables" },
  { name: "Fire Fighting Equipments", category: "Safety" },
  { name: "Fire Extinguisher", category: "Safety" },
  { name: "Miscellaneous", category: "Miscellaneous" },
  { name: "PVC Conduit", category: "Miscellaneous" },
  { name: "PVC Elbow", category: "Miscellaneous" },
  { name: "PVC Tee", category: "Miscellaneous" },
  { name: "Saddle", category: "Miscellaneous" },
  { name: "Gitti", category: "Miscellaneous" },
  { name: "Screw", category: "Miscellaneous" },
  { name: "Cable Tie - 300", category: "Miscellaneous" },
  { name: "Numbering Ferrules", category: "Miscellaneous" },
  { name: "AC Cable Side Ferrules", category: "Miscellaneous" },
  { name: "Caution & Danger Marking Board", category: "Miscellaneous" },
  { name: "Poly Carbonate Cable Tray with Cover", category: "Miscellaneous" },
  { name: "MC4 Connectors", category: "Miscellaneous" },
  { name: "Electrical Tape", category: "Miscellaneous" },
  { name: "Lugs Copper (LA Wire)", category: "Miscellaneous" },
  { name: "Ring Lugs Copper (Inverter to ACDB)", category: "Miscellaneous" },
  { name: "Ring Lugs Copper (ACDB to LT Panel)", category: "Miscellaneous" },
  { name: "Civil Work / Material", category: "Civil" },
  { name: "Earthing Pit", category: "Civil" },
];

const STORAGE_KEY = "solar-warehouse-inventory";

const itemSelect = document.getElementById("itemSelect");
const movementForm = document.getElementById("movementForm");
const inventoryTable = document.getElementById("inventoryTable");
const movementTable = document.getElementById("movementTable");
const exportCsvButton = document.getElementById("exportCsv");
const resetDataButton = document.getElementById("resetData");
const movementDate = document.getElementById("movementDate");

const today = new Date().toISOString().split("T")[0];
movementDate.value = today;

const loadState = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    return { movements: [] };
  }
  try {
    const parsed = JSON.parse(stored);
    if (!parsed || !Array.isArray(parsed.movements)) {
      return { movements: [] };
    }
    return parsed;
  } catch (error) {
    return { movements: [] };
  }
};

const saveState = (state) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

const state = loadState();

const formatType = (type) => {
  if (type === "in") return "In to warehouse";
  if (type === "out") return "Out to site";
  return "Returned from site";
};

const getTotals = () => {
  const totals = ITEMS.reduce((acc, item) => {
    acc[item.name] = { in: 0, out: 0, return: 0 };
    return acc;
  }, {});

  state.movements.forEach((movement) => {
    if (!totals[movement.item]) {
      totals[movement.item] = { in: 0, out: 0, return: 0 };
    }
    totals[movement.item][movement.type] += movement.quantity;
  });

  return totals;
};

const renderInventory = () => {
  const totals = getTotals();
  inventoryTable.innerHTML = ITEMS.map((item) => {
    const itemTotals = totals[item.name] || { in: 0, out: 0, return: 0 };
    const onHand = itemTotals.in + itemTotals.return - itemTotals.out;
    return `
      <tr>
        <td class="inventory-cell">${item.name}</td>
        <td class="category">${item.category}</td>
        <td>${itemTotals.in}</td>
        <td>${itemTotals.out}</td>
        <td>${itemTotals.return}</td>
        <td class="inventory-cell">${onHand}</td>
      </tr>
    `;
  }).join("");
};

const renderMovements = () => {
  if (state.movements.length === 0) {
    movementTable.innerHTML = `
      <tr>
        <td colspan="7">No movements yet. Log the first movement above.</td>
      </tr>
    `;
    return;
  }

  const sorted = [...state.movements].sort((a, b) => {
    return new Date(b.date) - new Date(a.date);
  });

  movementTable.innerHTML = sorted
    .map(
      (movement) => `
        <tr>
          <td>${movement.date}</td>
          <td>${movement.item}</td>
          <td>${formatType(movement.type)}</td>
          <td>${movement.quantity}</td>
          <td>${movement.location}</td>
          <td>${movement.employee}</td>
          <td>${movement.notes || "-"}</td>
        </tr>
      `
    )
    .join("");
};

const populateItems = () => {
  itemSelect.innerHTML = ITEMS.map((item) => {
    return `<option value="${item.name}">${item.name}</option>`;
  }).join("");
};

movementForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const movement = {
    item: itemSelect.value,
    type: document.getElementById("movementType").value,
    quantity: Number(document.getElementById("quantity").value),
    location: document.getElementById("location").value.trim(),
    employee: document.getElementById("employee").value.trim(),
    date: movementDate.value,
    notes: document.getElementById("notes").value.trim(),
  };

  state.movements.push(movement);
  saveState(state);
  movementForm.reset();
  movementDate.value = today;
  renderInventory();
  renderMovements();
});

exportCsvButton.addEventListener("click", () => {
  const rows = [
    ["Date", "Item", "Type", "Quantity", "Location", "Employee", "Notes"],
    ...state.movements.map((movement) => [
      movement.date,
      movement.item,
      formatType(movement.type),
      movement.quantity,
      movement.location,
      movement.employee,
      movement.notes,
    ]),
  ];

  const csvContent = rows
    .map((row) => row.map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`).join(","))
    .join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "solar-warehouse-movements.csv";
  link.click();
  URL.revokeObjectURL(url);
});

resetDataButton.addEventListener("click", () => {
  const confirmed = window.confirm("Reset all saved inventory data? This cannot be undone.");
  if (!confirmed) return;
  state.movements = [];
  saveState(state);
  renderInventory();
  renderMovements();
});

populateItems();
renderInventory();
renderMovements();
