
let activeWindow = null;
let offsetX = 0;
let offsetY = 0;
let isDragging = false;
let highestZ = 10;

const windows = ["home", "me", "about", "work"];
let switchIndex = 0;

/* ---------------- FOCUS ---------------- */
function focusWindow(win) {
    highestZ++;
    win.style.zIndex = highestZ;
}

/* ---------------- OPEN / CLOSE ---------------- */
function show(id) {
    const win = document.getElementById(id);
    const dockBtn = document.getElementById("dock-" + id);

    if (!win || !dockBtn) return;

    const isOpen = win.classList.contains("active");

    if (isOpen) {
        minimize(id);
        return;
    }

    win.style.display = "block";
    win.classList.add("active");

    // 🔥 TRUE CENTER FIX
    const rect = win.getBoundingClientRect();

    const centerX = window.innerWidth / 2 - rect.width / 2;
    const centerY = window.innerHeight / 2 - rect.height / 2;

    const d = dockBtn.getBoundingClientRect();

    // start from dock
    win.style.left = (d.left + d.width / 2) + "px";
    win.style.top = (d.top + d.height / 2) + "px";
    win.style.opacity = "0";

    win.offsetHeight;

    requestAnimationFrame(() => {
        win.style.transition = "all 0.6s cubic-bezier(.2,.9,.2,1)";

        win.style.left = centerX + "px";
        win.style.top = centerY + "px";
        win.style.opacity = "1";
    });

    dockBtn.classList.remove("bounce");
    void dockBtn.offsetWidth;
    dockBtn.classList.add("bounce");

    focusWindow(win);
}

/* ---------------- MINIMIZE (SAFE VERSION) ---------------- */
function minimize(id) {
    const win = document.getElementById(id);
    const dockBtn = document.getElementById("dock-" + id);

    if (!win || !dockBtn) return;

    const w = win.getBoundingClientRect();
    const d = dockBtn.getBoundingClientRect();

    const x = d.left + d.width / 2;
    const y = d.top + d.height / 2;

    win.style.transition = "all 0.5s cubic-bezier(.2,.9,.2,1)";

    requestAnimationFrame(() => {
        win.style.left = x + "px";
        win.style.top = y + "px";
        win.style.opacity = "0";
    });

    setTimeout(() => {
        win.style.display = "none";
        win.style.opacity = "1";
    }, 500);

    win.classList.remove("active");
}

/* ---------------- DRAG SYSTEM ---------------- */
document.querySelectorAll(".window").forEach(win => {

    win.addEventListener("mousedown", (e) => {

        if (win.style.display === "none") return;

        activeWindow = win;
        isDragging = true;

        const rect = win.getBoundingClientRect();

        offsetX = e.clientX - rect.left;
        offsetY = e.clientY - rect.top;

        win.style.transition = "none";

        focusWindow(win);
    });
});

/* MOVE */
document.addEventListener("mousemove", (e) => {

    if (!isDragging || !activeWindow) return;

    activeWindow.style.left = (e.clientX - offsetX) + "px";
    activeWindow.style.top = (e.clientY - offsetY) + "px";
});

/* STOP */
document.addEventListener("mouseup", () => {
    isDragging = false;
    activeWindow = null;
});

/* ---------------- DOCK MAGNIFICATION ---------------- */
document.addEventListener("mousemove", (e) => {
    const icons = document.querySelectorAll(".dock-icon");

    icons.forEach(icon => {
        const rect = icon.getBoundingClientRect();
        const dx = Math.abs(e.clientX - (rect.left + rect.width / 2));

        const scale = Math.max(1, 2 - dx / 150);

        icon.style.transform =
            `scale(${scale}) translateY(${-(scale - 1) * 10}px)`;
    });
});

/* ---------------- SWITCHER ---------------- */
const switcher = document.getElementById("switcher");

document.addEventListener("keydown", (e) => {
    if (e.key === "Tab" && e.altKey) {
        e.preventDefault();

        switcher.classList.remove("hidden");

        switchIndex = (switchIndex + 1) % windows.length;
        switcher.innerText = "Switching: " + windows[switchIndex];
    }
});

document.addEventListener("keyup", (e) => {
    if (e.key === "Alt") {
        switcher.classList.add("hidden");
        show(windows[switchIndex]);
    }
});