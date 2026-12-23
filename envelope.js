// ✏️ WRITE YOUR OWN MESSAGE between the quotes
const myMessage = "Hello, lovely human! I'm Niharika, the creator of this little corner.";
const myQuote = "Take a breath. You don't have to do everything at once.";

// 1. The styles for the envelope
const style = document.createElement("style");
style.textContent = `
  #intro { position: fixed; inset: 0; z-index: 20; display: flex; flex-direction: column; align-items: center; justify-content: center;
    gap: 22px; padding: 20px; text-align: center; transition: opacity .6s;
    background: linear-gradient(115deg, #b7d9ea, #eef8fc 30%, #add0e4 55%, #e6f5fa 75%, #c2e0ee); background-size: 200% 200%; animation: water 9s ease-in-out infinite alternate; }
  #intro::before { content: "🌊"; font-size: 3.5rem; }
  #intro::after { content: "♡♡♡♡"; font-size: 1.8rem; color: #5f93b3; }
  #envelope { position: relative; width: 250px; height: 165px; border: 1px solid #fff; padding: 0; background: #d9ecf8; border-radius: 16px;
    box-shadow: 0 14px 30px #3f7fa84d; animation: float 3s ease-in-out infinite; }
  #envelope::before { content: ""; position: absolute; inset: 0; background: #fff; border-radius: 16px 16px 0 0;
    clip-path: polygon(0 0, 100% 0, 50% 62%); transform-origin: top; transition: transform .6s; }
  #envelope::after { content: "🐚"; position: absolute; left: 50%; top: 56%; translate: -50% -50%; font-size: 1.8rem; background: #e3f1fb; border-radius: 50%; padding: 6px 12px; }
  #envelope.open::before { transform: scaleY(-.7); }
  #envelope.open::after { opacity: 0; }
  #hint { font-style: italic; color: #24415a; }
  #letter { background: #ffffffd9; border: 1px solid #fff; border-radius: 20px; padding: 24px; max-width: 320px; font-size: 1.35rem; box-shadow: 0 10px 24px #3f7fa833; animation: rise .6s; }
  #letter::before { content: "for you ‧₊˚ 🫧"; display: block; font-style: normal; font-size: 1.1rem; background: #e3f1fb; border-radius: 6px; margin-bottom: 12px; }
  @keyframes water { to { background-position: 100% 100%; } }
`;
document.head.appendChild(style);

// 2. The envelope screen
const intro = document.createElement("div");
intro.id = "intro";
intro.innerHTML = `
  <button id="envelope" type="button" aria-label="Open your letter"></button>
  <p id="hint">tap to open ♡</p>
  <div id="letter" hidden></div>
  <button id="continue" type="button" hidden>Continue to my planner →</button>
`;
document.body.appendChild(intro);
document.getElementById("letter").textContent = myMessage;
const quote = document.createElement("em");
quote.textContent = myQuote;
quote.style.cssText = "display: block; font-style: italic; margin-top: 16px; color: #3f7fa8";
document.getElementById("letter").appendChild(quote);

// 3. Tap the envelope: open the flap, then show the message
document.getElementById("envelope").onclick = () => {
  document.getElementById("envelope").classList.add("open");
  document.getElementById("hint").hidden = true;
  setTimeout(() => {
    document.getElementById("letter").hidden = false;
    document.getElementById("continue").hidden = false;
  }, 600);
};

// 4. Fade away and show the planner
document.getElementById("continue").onclick = () => {
  intro.style.opacity = "0";
  setTimeout(() => intro.remove(), 600);
};
