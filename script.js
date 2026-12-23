// 1. Find the parts of the page we need
const $ = (id) => document.getElementById(id);

// 2. Load saved tasks (or start with an empty list)
let tasks = [];
try {
  tasks = JSON.parse(localStorage.getItem("plannerTasks")) || [];
} catch (error) {
  console.log("Could not load tasks", error);
}

let changedId = null;
let editingId = null;
const types = ["Study", "Assignment", "Exam", "Personal"];
let selected = new Date();
let shownMonth = new Date(selected.getFullYear(), selected.getMonth(), 1); // the day being viewed

// Turns a date into text like "2026-12-23" using your local time
function dateKey(date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

// 3. Save, then redraw the screen
function save() {
  localStorage.setItem("plannerTasks", JSON.stringify(tasks));
  render();
}

// Draw the seven days of the current week, Monday first
function renderWeek() {
  const monday = new Date(selected);
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));

  $("week").innerHTML = "";
  for (let i = 0; i < 7; i++) {
    const day = new Date(monday);
    day.setDate(monday.getDate() + i);

    const button = document.createElement("button");
    button.type = "button";
    button.innerHTML = `${day.toLocaleDateString("en-IN", { weekday: "short" })}<strong>${day.getDate()}</strong>`;
    if (dateKey(day) === dateKey(selected)) button.className = "selected";
    button.onclick = () => {
      selected = day;
      render();
    };
    $("week").appendChild(button);
  }
}

// Draw the tasks for the selected day
function renderTasks() {
  const todays = tasks
    .filter((task) => task.date === dateKey(selected))
    .sort((a, b) => (a.time || "99").localeCompare(b.time || "99"));

  $("taskList").innerHTML = "";

  todays.forEach((task) => {
    const item = document.createElement("li");
    if (task.done) item.className = "done";
    if (task.id === changedId) item.classList.add("pop"); // animate only what changed

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = task.done;
    checkbox.setAttribute("aria-label", "Done: " + task.text);
    checkbox.onchange = () => {
      task.done = checkbox.checked;
      changedId = task.id;
      save();
    };

    const label = document.createElement("span");
    label.textContent = task.text;
    const type = types.includes(task.type) ? task.type : "Study";
    item.classList.add(type);
    const tag = document.createElement("em");
    tag.textContent = type;
    label.appendChild(tag);
    const time = document.createElement("small");
    time.textContent = task.time;
    label.appendChild(time);

    const remove = document.createElement("button");
    remove.textContent = "Delete";
    remove.onclick = () => {
      tasks = tasks.filter((t) => t.id !== task.id);
      save();
    };

    const edit = document.createElement("button");
    edit.textContent = "Edit";
    edit.onclick = () => {
      editingId = task.id;
      $("taskInput").value = task.text;
      $("timeInput").value = task.time;
      $("dateInput").value = task.date;
      $("typeInput").value = type;
      $("addButton").textContent = "Save changes";
      $("taskInput").focus();
    };

    item.append(checkbox, label, edit, remove);
    $("taskList").appendChild(item);
  });

  if (todays.length === 0) {
    $("taskList").innerHTML = '<li class="empty">No tasks yet. Add one above.</li>';
  }

  const done = todays.filter((task) => task.done).length;
  $("progressText").textContent = `${done} of ${todays.length} tasks done`;
  const percent = todays.length ? Math.round((done / todays.length) * 100) : 0;
  $("progressBar").style.setProperty("--p", percent);
  $("percentText").textContent = percent + "%";
  if (percent === 100) $("progressText").textContent = "All done. Brilliant work!";
}

function render() {
  const isToday = dateKey(selected) === dateKey(new Date());
  $("dayTitle").textContent = isToday
    ? "Today"
    : selected.toLocaleDateString("en-IN", { weekday: "long" });
  $("dateText").textContent = selected.toLocaleDateString("en-IN", {
    day: "numeric", month: "long", year: "numeric",
  });
  renderWeek();
  renderTasks();
  renderReminder();
  renderCountdowns();
  renderMonth();
  if (editingId === null) $("dateInput").value = dateKey(selected);
}

function renderMonth() {
  const year = shownMonth.getFullYear();
  const month = shownMonth.getMonth();
  $("monthTitle").textContent = shownMonth.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
  $("month").innerHTML = "";

  ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"].forEach((name) => {
    const head = document.createElement("span");
    head.textContent = name;
    $("month").appendChild(head);
  });

  const blanks = (shownMonth.getDay() + 6) % 7; // empty boxes before the 1st
  for (let i = 0; i < blanks; i++) $("month").appendChild(document.createElement("span"));

  const lastDay = new Date(year, month + 1, 0).getDate();
  for (let number = 1; number <= lastDay; number++) {
    const day = new Date(year, month, number);
    const key = dateKey(day);
    const dayTasks = tasks.filter((t) => t.date === key);

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = number;
    button.setAttribute("aria-label", `${number}, ${dayTasks.length} tasks`);
    if (key === dateKey(selected)) button.className = "selected";

    const dots = document.createElement("i");
    dayTasks.slice(0, 4).forEach((t) => {
      const dot = document.createElement("b");
      dot.className = types.includes(t.type) ? t.type : "Study";
      dots.appendChild(dot);
    });
    button.appendChild(dots);

    button.onclick = () => {
      selected = day;
      render();
    };
    $("month").appendChild(button);
  }
}

function changeMonth(step) {
  shownMonth = new Date(shownMonth.getFullYear(), shownMonth.getMonth() + step, 1);
  renderMonth();
}
$("prevMonth").onclick = () => changeMonth(-1);
$("nextMonth").onclick = () => changeMonth(1);

function renderCountdowns() {
  const start = new Date(dateKey(new Date()) + "T00:00");
  const upcoming = tasks
    .filter((t) => !t.done && (t.type === "Exam" || t.type === "Assignment") && t.date >= dateKey(start))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  $("countdowns").innerHTML = "";
  upcoming.forEach((task) => {
    const days = Math.round((new Date(task.date + "T00:00") - start) / 86400000);
    const card = document.createElement("div");
    card.className = "countdown " + task.type;
    const big = document.createElement("strong");
    big.textContent = days === 0 ? "Today" : days === 1 ? "1 day" : `${days} days`;
    const what = document.createElement("span");
    what.textContent = task.text;
    card.append(big, what);
    $("countdowns").appendChild(card);
  });
}

// 4. Add a new task, or save the one being edited
$("taskForm").addEventListener("submit", (event) => {
  event.preventDefault(); // stop the page from reloading
  const text = $("taskInput").value.trim();
  if (!text) return;

  let task = tasks.find((t) => t.id === editingId);
  if (!task) {
    task = { id: Date.now(), done: false };
    tasks.push(task);
  }
  Object.assign(task, {
    text: text,
    time: $("timeInput").value,
    date: $("dateInput").value,
    type: $("typeInput").value,
    notified: false,
  });

  changedId = task.id;
  editingId = null;
  $("addButton").textContent = "Add task";
  event.target.reset();
  save();
});

// 5. Remind about tasks whose date or time has passed
function renderReminder() {
  const now = new Date();
  const today = dateKey(now);
  const clock = now.toTimeString().slice(0, 5); // like "14:30"

  const pending = tasks.filter((task) =>
    !task.done &&
    (task.date < today || (task.date === today && task.time && task.time < clock))
  );

  const box = $("reminder");
  box.hidden = pending.length === 0;
  box.innerHTML = "";
  const name = localStorage.getItem("plannerName") || "there";

  pending.forEach((task) => {
    // notify only once for each task
    if (!task.notified && notify(`🎅 Hey ${name}, "${task.text}" is still pending.`)) {
      task.notified = true;
      localStorage.setItem("plannerTasks", JSON.stringify(tasks));
    }

    const line = document.createElement("p");
    const due = task.date === today ? `today at ${task.time}` : `on ${task.date}`;
    line.textContent = `Hey ${name}, your task "${task.text}" (due ${due}) is still pending. `;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Mark done";
    button.onclick = () => {
      task.done = true;
      save();
    };
    line.appendChild(button);
    box.appendChild(line);
  });
}
setInterval(renderReminder, 60000); // check again every minute

// 6. Pomodoro: 25 min focus, 5 min break, 15 min break after every 4th focus
let focusCount = 0;
let onBreak = false;
let length = 25 * 60;
let secondsLeft = length;
let endTime = 0;
let timerId = null;

function showTime() {
  const minutes = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const seconds = String(secondsLeft % 60).padStart(2, "0");
  $("timerText").textContent = `${minutes}:${seconds}`;
  $("timerRing").style.setProperty("--p", 100 - (secondsLeft / length) * 100);
  $("modeText").textContent = onBreak
    ? (length === 900 ? "Long break" : "Short break")
    : `Focus ${(focusCount % 4) + 1} of 4`;
}

function stopTimer() {
  clearInterval(timerId);
  timerId = null;
  $("startPause").textContent = "Start";
}

// Move from focus to break, or from break back to focus
function nextSession() {
  stopTimer();
  if (!onBreak) focusCount++;
  onBreak = !onBreak;
  length = (!onBreak ? 25 : focusCount % 4 === 0 ? 15 : 5) * 60;
  secondsLeft = length;
  showTime();
}

$("startPause").onclick = () => {
  if (timerId) {
    stopTimer();
    return;
  }
  $("timerMessage").textContent = "";
  endTime = Date.now() + secondsLeft * 1000; // stays accurate in background tabs
  $("startPause").textContent = "Pause";
  timerId = setInterval(() => {
    secondsLeft = Math.max(0, Math.round((endTime - Date.now()) / 1000));
    showTime();
    if (secondsLeft === 0) {
      const message = onBreak ? "Break over. Time to focus." : "Great focus! Take a break.";
      nextSession();
      $("timerMessage").textContent = message;
      notify(message);
    }
  }, 250);
};

$("resetTimer").onclick = () => {
  stopTimer();
  secondsLeft = length;
  $("timerMessage").textContent = "";
  showTime();
};
$("skipTimer").onclick = nextSession;

// Desktop notifications
function canNotify() {
  return "Notification" in window && Notification.permission === "granted";
}

// Returns true if the notification was shown
function notify(message) {
  if (!canNotify()) return false;
  try {
    if (/Android/i.test(navigator.userAgent) && "serviceWorker" in navigator) {
      // Android only shows notifications through the service worker
      navigator.serviceWorker.ready.then((worker) => worker.showNotification("My Planner", { body: message }));
    } else {
      new Notification("My Planner", { body: message });
    }
    return true;
  } catch (error) {
    return false; // some phone browsers don't allow this
  }
}

$("notifyButton").onclick = async () => {
  if (!("Notification" in window)) {
    $("notifyButton").textContent = "This browser doesn't support notifications";
    return;
  }
  const answer = await Notification.requestPermission();
  if (answer === "granted") {
    $("notifyButton").hidden = true;
    renderReminder();
  } else {
    $("notifyButton").textContent = "Notifications are blocked. Check browser settings.";
  }
};
$("notifyButton").hidden = canNotify();

// 7. Personalised greeting
let userName = localStorage.getItem("plannerName") || "";

function showGreeting() {
  const hour = new Date().getHours();
  let hello = "Good evening";
  if (hour < 12) hello = "Good morning";
  else if (hour < 17) hello = "Good afternoon";

  $("greeting").textContent = userName ? `${hello}, ${userName}!` : `${hello}!`;
  $("nameForm").hidden = userName !== "";
  $("changeName").hidden = userName === "";
}

$("nameForm").addEventListener("submit", (event) => {
  event.preventDefault();
  userName = $("nameInput").value.trim();
  localStorage.setItem("plannerName", userName);
  showGreeting();
  renderReminder();
});

$("changeName").onclick = () => {
  $("nameInput").value = userName;
  $("nameForm").hidden = false;
  $("changeName").hidden = true;
  $("nameInput").focus();
};

showGreeting();
render();
