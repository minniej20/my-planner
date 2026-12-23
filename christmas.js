// Falling snow
for (let i = 0; i < 25; i++) {
  const flake = document.createElement("span");
  flake.className = "snow";
  flake.textContent = "❄";
  flake.setAttribute("aria-hidden", "true");
  flake.style.left = Math.random() * 95 + "vw";
  flake.style.fontSize = 10 + Math.random() * 16 + "px";
  flake.style.animationDuration = 6 + Math.random() * 8 + "s";
  flake.style.animationDelay = -Math.random() * 12 + "s";
  document.body.appendChild(flake);
}

// Santa flies past once when the planner opens
const santa = document.createElement("div");
santa.className = "santa";
santa.textContent = "🦌🛷🎅";
santa.setAttribute("aria-hidden", "true");
santa.onanimationend = () => santa.remove();
document.body.appendChild(santa);
