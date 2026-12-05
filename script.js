function art(kind, c) {
    const [a, b, d] = c;

    const svgs = {
        mountains: `
        <rect width="800" height="600" fill="url(#g)"/>
        <circle cx="600" cy="150" r="60" fill="${d}"/>
        <path d="M0 460 200 220 340 380 480 190 800 470V600H0Z" fill="${b}"/>
        <path d="M0 520 160 360 320 500 520 330 800 520V600H0Z" fill="${a}"/>`,

        waves: `
        <rect width="800" height="600" fill="url(#g)"/>
        <circle cx="400" cy="230" r="80" fill="${d}"/>
        <path d="M0 330C130 290 270 370 400 330S670 290 800 330V600H0Z" fill="${b}"/>
        <path d="M0 400C130 360 270 440 400 400S670 360 800 400V600H0Z" fill="${a}"/>`,

        city: `
        <rect width="800" height="600" fill="url(#g)"/>` +
        [[40,260],[150,180],[250,300],[350,120],[460,240],[560,190],[670,280]]
        .map(([x,y],i) =>
        `<rect x="${x}" y="${y}" width="${80+i%3*14}" height="${600-y}" fill="${i%2?a:b}"/>`
        ).join('') +
        `<circle cx="120" cy="110" r="40" fill="${d}"/>`,

        circles: `
        <rect width="800" height="600" fill="url(#g)"/>
        <circle cx="260" cy="300" r="190" fill="${d}" opacity=".85"/>
        <circle cx="470" cy="260" r="150" fill="${a}" opacity=".8"/>
        <circle cx="560" cy="400" r="110" fill="${b}" opacity=".85"/>`
    };

    const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
    <defs>
    <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${d}" stop-opacity=".35"/>
    <stop offset="1" stop-color="${b}" stop-opacity=".15"/>
    </linearGradient>
    </defs>
    <rect width="800" height="600" fill="${a}" opacity=".2"/>
    ${svgs[kind]}
    </svg>`;

    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

const items = [
    {title:"Blue ridge at dawn",cat:"Mountains",src:art("mountains",["#2b4c6f","#6f93b8","#f4c97a"]),tall:true},
    {title:"Quiet harbor",cat:"Sea",src:art("waves",["#14606b","#5aa7ad","#f2d38b"])},
    {title:"Evening skyline",cat:"City",src:art("city",["#3a3560","#6b5fa3","#f0a35e"])},
    {title:"Overlapping tones",cat:"Abstract",src:art("circles",["#d1495b","#edae49","#00798c"])},
    {title:"Pine slopes",cat:"Mountains",src:art("mountains",["#285a45","#7bb08c","#f2e2a0"])},
    {title:"Open water",cat:"Sea",src:art("waves",["#1c3f73","#4f86c6","#ffd9a0"]),tall:true},
    {title:"Neon district",cat:"City",src:art("city",["#143a4a","#2f8aa0","#ff7aa2"])},
    {title:"Soft orbit",cat:"Abstract",src:art("circles",["#5b3f8c","#c88fd9","#ffcf70"])},
    {title:"Granite peaks",cat:"Mountains",src:art("mountains",["#4a4a58","#9a9aac","#ffb27a"])},
    {title:"Tide line",cat:"Sea",src:art("waves",["#0f4c5c","#6bb7a6","#fbe29a"])},
    {title:"Rooftops",cat:"City",src:art("city",["#5c2a2a","#b0605a","#ffd27a"]),tall:true},
    {title:"Warm bloom",cat:"Abstract",src:art("circles",["#c8553d","#f28f3b","#2d5d7b"])}
];

const grid = document.getElementById("grid");
const filters = document.getElementById("filters");
const lb = document.getElementById("lb");
const lbImg = document.getElementById("lbImg");
const lbCap = document.getElementById("lbCap");

let current = 0;
let visible = [];
let lastFocus = null;

// Create gallery cards

items.forEach((it, i) => {
    const b = document.createElement("button");

    b.className = "card" + (it.tall ? " tall" : "");
    b.type = "button";
    b.dataset.i = i;
    b.dataset.cat = it.cat;

    b.setAttribute("aria-label", "Open " + it.title);

    b.innerHTML = `
        <img src="${it.src}" alt="${it.title}" loading="lazy">
        <span class="cap">${it.title}<small>${it.cat}</small></span>
    `;

    b.addEventListener("click", () => open(i));

    grid.appendChild(b);
});

// Create category filters

["All", ...new Set(items.map(i => i.cat))].forEach((c, n) => {
    const b = document.createElement("button");

    b.textContent = c;
    b.type = "button";
    b.setAttribute("aria-pressed", n === 0);

    b.addEventListener("click", () => filter(c, b));

    filters.appendChild(b);
});

// Filter images

function filter(cat, btn) {
    filters.querySelectorAll("button").forEach(x => {
        x.setAttribute("aria-pressed", x === btn);
    });

    grid.querySelectorAll(".card").forEach(c => {
        c.classList.toggle("hide", cat !== "All" && c.dataset.cat !== cat);
    });
}

const getVisible = () =>
    [...grid.querySelectorAll(".card:not(.hide)")].map(c => +c.dataset.i);

// Show image in lightbox

function show(i, animate) {
    const it = items[i];
    current = i;

    const set = () => {
        lbImg.src = it.src;
        lbImg.alt = it.title;

        lbCap.innerHTML =
            `${it.title}<span>${visible.indexOf(i)+1} / ${visible.length}</span>`;

        lbImg.classList.remove("swap");
    };

    if (animate) {
        lbImg.classList.add("swap");
        setTimeout(set, 180);
    } else {
        set();
    }
}

// Open image

function open(i) {
    visible = getVisible();
    lastFocus = document.activeElement;

    show(i, false);

    lb.classList.add("open");
    document.getElementById("close").focus();
}

// Close image

function close() {
    lb.classList.remove("open");

    if (lastFocus) {
        lastFocus.focus();
    }
}

// Next and previous images

function step(d) {
    const p = visible.indexOf(current);

    show(visible[(p + d + visible.length) % visible.length], true);
}

document.getElementById("next").onclick = () => step(1);
document.getElementById("prev").onclick = () => step(-1);
document.getElementById("close").onclick = close;

lb.addEventListener("click", e => {
    if (e.target === lb) close();
});

// Keyboard controls

document.addEventListener("keydown", e => {
    if (!lb.classList.contains("open")) return;

    if (e.key === "Escape") close();
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
});

// Mobile swipe controls

let x0 = null;

lb.addEventListener("touchstart", e => {
    x0 = e.touches[0].clientX;
}, {passive:true});

lb.addEventListener("touchend", e => {
    if (x0 === null) return;

    const dx = e.changedTouches[0].clientX - x0;

    if (Math.abs(dx) > 50) {
        step(dx < 0 ? 1 : -1);
    }

    x0 = null;
});