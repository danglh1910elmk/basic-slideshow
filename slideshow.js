// --- 1. SETUP & VARIABLES ---
const $ = document.querySelector.bind(document);
const $$ = document.querySelectorAll.bind(document);

const slideshow = $(".slideshow");
const track = $(".track");
const slides = $$(".slide-item");
const pagination = $(".pagination");

const prevBtn = $(".prev-btn");
const nextBtn = $(".next-btn");

const originalLength = slides.length;
let currentIndex = 1;
let canControl = true;
let autoPlayId;

// --- 2. CLONE SLIDES FOR INFINITE LOOP ---
const firstClone = slides[0].cloneNode(true);
const lastClone = slides[originalLength - 1].cloneNode(true);

track.prepend(lastClone);
track.append(firstClone);

const newLength = $$(".slide-item").length;

// --- 3. CREATE PAGINATION ---
// create dots dynamically
const fragment = document.createDocumentFragment();

for (let i = 0; i < originalLength; i++) {
    const btn = document.createElement("button");
    btn.className = "dot";

    fragment.appendChild(btn);
}
pagination.appendChild(fragment);

// add listener to each dot
const dots = $$(".dot");

dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
        if (currentIndex === index + 1) return; // in case user clicks to currently 'active' dot

        currentIndex = index + 1;
        goToSlide(currentIndex);
        resetAutoPlay();
    });
});

// --- 4. CORE FUNCTIONS ---
function updateDots() {
    let dotIndex;
    dots.forEach((dot) => {
        dot.classList.remove("active");
    });
    // slide: 5 1 2 3 4 5 1
    // curID: 0 1 2 3 4 5 6
    // dotID: 4 0 1 2 3 4 0

    // map currentIndex to dotIndex
    if (currentIndex === 0) {
        dotIndex = originalLength - 1;
    } else if (currentIndex === newLength - 1) {
        dotIndex = 0;
    } else {
        dotIndex = currentIndex - 1;
    }

    dots[dotIndex].classList.add("active");
}

function moveTrack(instant = false) {
    track.style.transform = `translateX(${-1 * 100 * currentIndex}%)`;
    track.style.transition = instant ? "none" : "transform 0.5s ease-in-out";
}

function goToSlide(index) {
    if (!canControl) return;

    canControl = false;
    currentIndex = index;

    moveTrack();
    updateDots();
}

// --- 5. AUTOPLAY ---
function startAutoPlay() {
    autoPlayId = setInterval(() => {
        goToSlide(currentIndex + 1);
    }, 3000);
}

function stopAutoPlay() {
    clearInterval(autoPlayId);
}

function resetAutoPlay() {
    stopAutoPlay();
    startAutoPlay();
}

// --- 6. EVENT LISTENERS ---
track.addEventListener("transitionend", () => {
    if (currentIndex === 0) {
        currentIndex = originalLength; // jump to last real slide
        moveTrack(true); // without transition
    } else if (currentIndex === newLength - 1) {
        currentIndex = 1; // jump to first real slide
        moveTrack(true); // without transition
    }

    canControl = true;
});

prevBtn.addEventListener("click", () => {
    if (!canControl) return;
    resetAutoPlay();
    goToSlide(currentIndex - 1);
});

nextBtn.addEventListener("click", () => {
    if (!canControl) return;
    resetAutoPlay();
    goToSlide(currentIndex + 1);
});

slideshow.addEventListener("mouseenter", () => {
    stopAutoPlay();
});

slideshow.addEventListener("mouseleave", () => {
    startAutoPlay();
});

// --- 7. INITIALIZE ---
moveTrack(true); // move track to first 'real' slide without transition
updateDots();
startAutoPlay();
