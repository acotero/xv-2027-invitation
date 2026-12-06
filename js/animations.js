
/* =====================================
   XV-2027 Digital Invitation
   Version 0.3
   Scroll Animation Controller
   ===================================== */

let scrollAnimationObserver = null;

/* Initialize scroll animations */

function initializeAnimations() {

    const elements = document.querySelectorAll(
        ".animate-on-scroll"
    );

    if (elements.length === 0) {
        return;
    }

    /* Reset previous observer */

    if (scrollAnimationObserver) {

        scrollAnimationObserver.disconnect();
        scrollAnimationObserver = null;

    }

    document.body.classList.remove(
        "animations-enabled"
    );

    /* Respect accessibility preferences */

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* Fallback for unsupported browsers */

    if (
        reducedMotion ||
        !("IntersectionObserver" in window)
    ) {

        elements.forEach(element => {

            element.classList.add("is-visible");

        });

        return;

    }

    /* Configure animation observer */

    const observerOptions = {

        root: null,
        rootMargin: "0px 0px -20px 0px",
        threshold: 0.05

    };

    try {

        scrollAnimationObserver =
            new IntersectionObserver(
                handleScrollAnimation,
                observerOptions
            );

        /* Observe invitation sections */

        elements.forEach(element => {

            if (!element.classList.contains(
                "is-visible"
            )) {

                scrollAnimationObserver.observe(
                    element
                );

            }

        });

        /* Enable CSS animations */

        document.body.classList.add(
            "animations-enabled"
        );

    } catch (error) {

        /* Keep all content visible if an error occurs */

        document.body.classList.remove(
            "animations-enabled"
        );

        if (scrollAnimationObserver) {

            scrollAnimationObserver.disconnect();
            scrollAnimationObserver = null;

        }

        elements.forEach(element => {

            element.classList.add("is-visible");

        });

        console.warn(
            "Scroll animations could not be initialized.",
            error
        );

    }

}

/* Reveal sections when they enter the viewport */

function handleScrollAnimation(entries, observer) {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add(
                "is-visible"
            );

            /* Animate each section only once */

            observer.unobserve(entry.target);

        }

    });

}
