
const powerDisplay = document.getElementById("power");
const voltageDisplay = document.getElementById("voltage");
const currentDisplay = document.getElementById("current");
const energyDisplay = document.getElementById("energy");

const applianceList = document.getElementById("appliance-list");
const systemStatus = document.getElementById("system-status");
const alertMessage = document.getElementById("alert-message");

const powerLimitInput = document.getElementById("power-limit");
const tariffInput = document.getElementById("tariff");
const costDisplay = document.getElementById("estimated-cost");

const saveLimitButton = document.getElementById("save-limit");

// Appliance data (simulated electrical loads)
const appliances = [
    { name: "Air Conditioner", watts: 1200, on: false },
    { name: "Refrigerator", watts: 180, on: true },
    { name: "Television", watts: 120, on: true },
    { name: "Electric Fan", watts: 75, on: true },
    { name: "Laptop", watts: 65, on: true },
    { name: "Washing Machine", watts: 500, on: false }
];

// Restore saved settings
const savedAppliances = localStorage.getItem("voltSenseAppliances");

if (savedAppliances) {
    try {
        const saved = JSON.parse(savedAppliances);

        if (
            Array.isArray(saved) &&
            saved.length === appliances.length &&
            saved.every(item => typeof item.on === "boolean")
        ) {
            appliances.forEach((appliance, index) => {
                appliance.on = saved[index].on;
            });
        }
    } catch (error) {
        console.log("Could not restore appliance settings.");
    }
}

let energyUsed = 12.8;
let powerLimit = Number(localStorage.getItem("voltSenseLimit")) || 3;
let tariff = Number(localStorage.getItem("voltSenseTariff")) || 200;

powerLimitInput.value = powerLimit;
tariffInput.value = tariff;

// Calculate total power consumption
function calculatePower() {
    return appliances.reduce((total, appliance) => {
        return total + (appliance.on ? appliance.watts : 0);
    }, 0);
}

// Display appliances
function displayAppliances() {
    applianceList.innerHTML = "";

    appliances.forEach((appliance, index) => {
        const item = document.createElement("div");
        item.className = "appliance-item";

        const info = document.createElement("div");
        info.className = "appliance-info";

        const name = document.createElement("strong");
        name.textContent = appliance.name;

        const details = document.createElement("span");
        details.textContent = appliance.watts + " W rated power";

        info.appendChild(name);
        info.appendChild(details);

        const button = document.createElement("button");

        button.textContent = appliance.on ? "ON" : "OFF";

        if (!appliance.on) {
            button.classList.add("off");
        }

        button.addEventListener("click", function() {
            appliance.on = !appliance.on;

            saveAppliances();
            displayAppliances();
            updateDashboard();
        });

        item.appendChild(info);
        item.appendChild(button);

        applianceList.appendChild(item);
    });
}

// Save appliance settings
function saveAppliances() {
    localStorage.setItem(
        "voltSenseAppliances",
        JSON.stringify(appliances)
    );
}

// Calculate estimated electricity cost
function calculateCost() {
    tariff = Number(tariffInput.value) || 0;

    const cost = energyUsed * tariff;

    costDisplay.textContent = "₦" + cost.toLocaleString(
        "en-NG",
        { minimumFractionDigits: 2, maximumFractionDigits: 2 }
    );

    localStorage.setItem("voltSenseTariff", tariff);
}

// Update system warning
function checkPowerLimit(power) {
    const dot = systemStatus.querySelector(".status-dot");

    if (power > powerLimit) {
        systemStatus.style.color = "#ef4444";
        dot.style.background = "#ef4444";

        systemStatus.lastChild.textContent = " Overload Warning";

        alertMessage.textContent =
            "Warning: Power consumption has exceeded your configured limit!";
    } else {
        systemStatus.style.color = "#22c55e";
        dot.style.background = "#22c55e";

        systemStatus.lastChild.textContent = " Normal operation";

        alertMessage.textContent =
            "Energy consumption is within the configured limit.";
    }
}

// Update dashboard readings
function updateDashboard() {
    const powerWatts = calculatePower();
    const powerKW = powerWatts / 1000;

    // Simulate small voltage fluctuations
    const voltage = 230 + (Math.random() * 4 - 2);

    // Approximate current assuming power factor = 1
    const current = powerWatts / voltage;

    powerDisplay.textContent = powerKW.toFixed(2) + " kW";
    voltageDisplay.textContent = voltage.toFixed(1) + " V";
    currentDisplay.textContent = current.toFixed(2) + " A";

    energyDisplay.textContent = energyUsed.toFixed(3) + " kWh";

    checkPowerLimit(powerKW);
    calculateCost();
}

// Update the configured power limit
saveLimitButton.addEventListener("click", function() {
    const newLimit = Number(powerLimitInput.value);

    if (!Number.isFinite(newLimit) || newLimit <= 0) {
        alert("Enter a valid power limit greater than zero.");
        return;
    }

    powerLimit = newLimit;

    localStorage.setItem("voltSenseLimit", powerLimit);

    updateDashboard();

    alert("Power limit updated successfully!");
});

// Update electricity tariff
tariffInput.addEventListener("input", calculateCost);

// Chart setup
const chartLabels = [
    "10:00", "11:00", "12:00",
    "13:00", "14:00", "15:00"
];

const chartValues = [0.4, 0.7, 0.5, 0.9, 0.6, 0.8];

const energyChart = new Chart(
    document.getElementById("energyChart"),
    {
        type: "line",

        data: {
            labels: chartLabels,

            datasets: [{
                label: "Power Consumption (kW)",
                data: chartValues,
                borderColor: "#38bdf8",
                backgroundColor: "rgba(56, 189, 248, 0.12)",
                fill: true,
                tension: 0.4,
                pointRadius: 3
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            plugins: {
                legend: {
                    labels: {
                        color: "#94a3b8"
                    }
                }
            },

            scales: {
                x: {
                    ticks: { color: "#94a3b8" },
                    grid: { color: "rgba(148,163,184,0.08)" }
                },

                y: {
                    beginAtZero: true,
                    ticks: { color: "#94a3b8" },
                    grid: { color: "rgba(148,163,184,0.08)" }
                }
            }
        }
    }
);

// Simulate readings every 3 seconds
function simulateReadings() {
    const powerKW = calculatePower() / 1000;

    // Three seconds converted into hours
    energyUsed += powerKW * (3 / 3600);

    const now = new Date();

    const timeLabel = now.toLocaleTimeString(
        [],
        { hour: "2-digit", minute: "2-digit", second: "2-digit" }
    );

    energyChart.data.labels.push(timeLabel);
    energyChart.data.datasets[0].data.push(powerKW);

    // Keep only the latest 12 readings
    if (energyChart.data.labels.length > 12) {
        energyChart.data.labels.shift();
        energyChart.data.datasets[0].data.shift();
    }

    energyChart.update("none");

    updateDashboard();
}

// Start dashboard
displayAppliances();
updateDashboard();

setInterval(simulateReadings, 3000);
