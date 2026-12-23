// How much of the year, month, week and day has passed
function updatePassed() {
  const now = new Date();
  const y = now.getFullYear(), m = now.getMonth();
  const day = (now.getHours() * 60 + now.getMinutes()) / 1440;
  const yearStart = new Date(y, 0, 1);
  const bars = {
    Year: (now - yearStart) / (new Date(y + 1, 0, 1) - yearStart),
    Month: (now.getDate() - 1 + day) / new Date(y, m + 1, 0).getDate(),
    Week: (((now.getDay() + 6) % 7) + day) / 7,
    Day: day,
  };
  document.getElementById("passed").innerHTML = Object.entries(bars)
    .map(([name, v]) => `<div class="bar"><progress value="${v}" aria-label="${name}"></progress>${name}: ${Math.floor(v * 100)}%</div>`)
    .join("");

  document.getElementById("badge").innerHTML =
    `<h2>${now.toLocaleDateString("en-IN", { month: "long" })}</h2><p style="font-size:2.6rem">${now.getDate()}</p>`;
}
updatePassed();
setInterval(updatePassed, 60000);

// Text you type in the timetable is saved automatically
function remember(element, key, property) {
  element[property] = localStorage.getItem(key) || "";
  element.addEventListener("input", () => localStorage.setItem(key, element[property]));
}
["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"].forEach((day) => {
  const column = document.createElement("div");
  column.innerHTML = `<h3>${day}</h3>`;
  const cell = document.createElement("div");
  cell.contentEditable = "true";
  cell.setAttribute("role", "textbox");
  cell.setAttribute("aria-label", day + " classes");
  remember(cell, "plannerClass-" + day, "innerText");
  column.appendChild(cell);
  if (new Date().toLocaleDateString("en-US", { weekday: "long" }).toLowerCase() === day) {
    column.className = "today";
  }
  document.getElementById("timetable").appendChild(column);
});

// Lets the planner install as an app and open without internet
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("sw.js");
}
