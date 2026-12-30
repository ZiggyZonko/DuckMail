const windowEl = document.querySelector(".window");
const titleBar = windowEl.querySelector(".title-bar");

let dragging = false;
let offsetX = 0;
let offsetY = 0;

titleBar.addEventListener("mousedown", (e) => {
    console.log("mousedown");

    dragging = true;

    const rect = windowEl.getBoundingClientRect();

    offsetX = e.clientX - rect.left;
    offsetY = e.clientY - rect.top;
});

document.addEventListener("mousemove", (e) => {

    if (!dragging) return;

    let x = e.clientX - offsetX;
    let y = e.clientY - offsetY;

    // Keep window inside viewport
    x = Math.max(0, Math.min(x, window.innerWidth - windowEl.offsetWidth));
    y = Math.max(0, Math.min(y, window.innerHeight - windowEl.offsetHeight));

    windowEl.style.left = `${x}px`;
    windowEl.style.top = `${y}px`;

});

document.addEventListener("mouseup", () => {
    console.log("mouseup");
    dragging = false;
});