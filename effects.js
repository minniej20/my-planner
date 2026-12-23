// Confetti burst
function confettiBurst(x, y) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const colours = ["#d6314c", "#13795b", "#1d5fd6", "#ffc83d"];
  for (let i = 0; i < 40; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.left = x + "px";
    piece.style.top = y + "px";
    piece.style.background = colours[i % colours.length];
    document.body.appendChild(piece);

    const dx = (Math.random() - 0.5) * 260;
    const dy = (Math.random() - 0.7) * 220;
    piece.animate(
      [
        { transform: "translate(0, 0)", opacity: 1 },
        { transform: `translate(${dx}px, ${dy}px) rotate(360deg)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${dx}px, ${dy + 160}px) rotate(720deg)`, opacity: 0 },
      ],
      { duration: 1200, easing: "ease-out" }
    ).onfinish = () => piece.remove();
  }
}

// Celebrate when a task is ticked ("true" runs this before the list redraws)
document.addEventListener("change", (event) => {
  if (event.target.type === "checkbox" && event.target.checked) {
    const box = event.target.getBoundingClientRect();
    confettiBurst(box.x, box.y);
  }
}, true);

// Glow the timer while it is running
const timerButton = document.getElementById("startPause");
new MutationObserver(() => {
  document.getElementById("timerRing").classList.toggle("studying", timerButton.textContent === "Pause");
}).observe(timerButton, { childList: true });
