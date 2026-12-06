
/* =====================================
   XV-2027 Digital Invitation
   Version 0.2
   Main Application Controller
   ===================================== */

/* Application configuration */

const appConfig = {
    version: "0.2",
    environment: "development"
};

/* Initialize invitation */

document.addEventListener("DOMContentLoaded", () => {

    initializeLanguage();
    initializeInvitation();

    console.log(
        "XV-2027 Invitation v" + appConfig.version
    );

});

/* Initialize invitation controls */

function initializeInvitation() {

    const openButton = document.getElementById(
        "open-invitation"
    );

    const invitationContent = document.getElementById(
        "invitation-content"
    );

    if (!openButton || !invitationContent) {
        return;
    }

    openButton.addEventListener("click", () => {

        openInvitation();

    });

}

/* Open invitation */

function openInvitation() {

    const invitationContent = document.getElementById(
        "invitation-content"
    );

    const openButton = document.getElementById(
        "open-invitation"
    );

    if (!invitationContent || !openButton) {
        return;
    }

    invitationContent.hidden = false;

    invitationContent.classList.add("reveal");

    openButton.setAttribute(
        "aria-expanded",
        "true"
    );

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    invitationContent.focus({
        preventScroll: true
    });

    invitationContent.scrollIntoView({
        behavior: reducedMotion ? "instant" : "smooth",
        block: "start"
    });

}
