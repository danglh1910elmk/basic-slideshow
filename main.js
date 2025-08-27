// Wrap the entire script in an IIFE to avoid polluting the global scope
(function () {
    // --- 1. SETUP & VARIABLES ---
    const slideshow = document.querySelector(".slideshow");
    const track = document.querySelector(".track");
    const slides = Array.from(track.children); // Use Array.from for easier manipulation
    const prevBtn = document.querySelector(".prev-btn");
    const nextBtn = document.querySelector(".next-btn");
    const pagination = document.querySelector(".pagination");

    const originalLength = slides.length;
    let currentIndex = 1; // Start at the first "real" slide
    let canControl = true;
    let autoPlayID;

    // --- 2. CLONE SLIDES FOR INFINITE LOOP ---
    const firstClone = slides[0].cloneNode(true);
    const lastClone = slides[originalLength - 1].cloneNode(true);

    track.append(firstClone);
    track.prepend(lastClone);

    const allSlides = Array.from(track.children);
    const newLength = allSlides.length;

    // --- 3. CREATE PAGINATION ---
    const dots = [];
    for (let i = 0; i < originalLength; i++) {
        const btn = document.createElement("button");
        btn.className = "dot";
        btn.setAttribute("aria-label", `Go to slide ${i + 1}`); // Accessibility
        pagination.append(btn);
        dots.push(btn);

        btn.addEventListener("click", () => {
            if (!canControl) return;
            goToSlide(i + 1); // Go to the corresponding "real" slide
            resetAutoPlay();
        });
    }

    // --- 4. CORE FUNCTIONS ---

    // Moves the track to the correct position
    function moveTrack(instant = false) {
        track.style.transition = instant
            ? "none"
            : "transform 0.5s ease-in-out";
        track.style.transform = `translateX(${-1 * currentIndex * 100}%)`;
    }

    // Updates the active state of pagination dots
    function updateDots() {
        dots.forEach((dot) => dot.classList.remove("active"));
        // A clever way to map the currentIndex (including clones) back to a dot index
        const dotIndex = (currentIndex - 1 + originalLength) % originalLength;
        dots[dotIndex].classList.add("active");
    }

    // The main function to navigate to a specific slide
    function goToSlide(index) {
        if (!canControl) return;
        canControl = false;

        currentIndex = index;
        moveTrack();
        updateDots();

        // Use addEventListener with { once: true } for robustness
        track.addEventListener(
            "transitionend",
            () => {
                // Handle the "jump" after showing a cloned slide
                if (currentIndex === 0) {
                    currentIndex = originalLength; // Jump to the last real slide
                    moveTrack(true);
                } else if (currentIndex === newLength - 1) {
                    currentIndex = 1; // Jump to the first real slide
                    moveTrack(true);
                }
                canControl = true;
            },
            { once: true }
        );
    }

    // --- 5. AUTOPLAY ---
    function startAutoPlay() {
        autoPlayID = setInterval(() => {
            goToSlide(currentIndex + 1);
        }, 5000);
    }

    function stopAutoPlay() {
        clearInterval(autoPlayID);
    }

    function resetAutoPlay() {
        stopAutoPlay();
        startAutoPlay();
    }

    // --- 6. EVENT LISTENERS ---
    prevBtn.addEventListener("click", () => {
        goToSlide(currentIndex - 1);
        resetAutoPlay();
    });

    nextBtn.addEventListener("click", () => {
        goToSlide(currentIndex + 1);
        resetAutoPlay();
    });

    slideshow.addEventListener("mouseenter", stopAutoPlay);
    slideshow.addEventListener("mouseleave", startAutoPlay);

    // --- 7. INITIALIZE ---
    moveTrack(true); // Move to the initial slide without animation
    updateDots();
    startAutoPlay();
})(); // End of IIFE
