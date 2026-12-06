
/* =====================================
   XV-2027 Digital Invitation
   Version 0.3
   Main Application Controller
   ===================================== */


/* 01. Application configuration */

const appConfig = {

    projectId: "XV-2027",

    version: "0.3",

    environment: "development",

    event: {

        date: null,
        ceremonyTime: null,
        receptionTime: null,
        timezone: "America/Indiana/Indianapolis"

    },

    features: {

        scrollAnimations: true,
        guestPersonalization: false,
        countdown: false,
        maps: false,
        calendar: false,
        rsvp: false,
        guestMessages: false,
        digitalPass: false

    }

};


/* 02. Initialize application */

document.addEventListener("DOMContentLoaded", () => {

    initializeLanguage();

    initializeInvitation();

    initializeDemoForms();

    console.log(
        "XV-2027 Invitation v" + appConfig.version
    );

    console.log(
        "Environment: " + appConfig.environment
    );

});


/* 03. Initialize invitation controls */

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


/* 04. Open invitation */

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

    const firstOpening = invitationContent.hidden;

    invitationContent.hidden = false;

    openButton.setAttribute(
        "aria-expanded",
        "true"
    );

    /* Initialize scroll animations */

    if (
        firstOpening &&
        appConfig.features.scrollAnimations &&
        typeof initializeAnimations === "function"
    ) {

        initializeAnimations();

    }

    /* Respect accessibility preferences */

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    /* Move focus to invitation content */

    invitationContent.focus({

        preventScroll: true

    });

    /* Scroll to invitation content */

    invitationContent.scrollIntoView({

        behavior: reducedMotion ? "auto" : "smooth",

        block: "start"

    });

}


/* 05. Initialize demonstration forms */

function initializeDemoForms() {

    const rsvpForm = document.getElementById(
        "rsvp-form"
    );

    const messageForm = document.getElementById(
        "message-form"
    );

    /* RSVP demonstration */

    if (rsvpForm) {

        rsvpForm.addEventListener("submit", event => {

            event.preventDefault();

            showFormStatus(
                "rsvp-status",
                "rsvpPending"
            );

        });

    }

    /* Guest message demonstration */

    if (messageForm) {

        messageForm.addEventListener("submit", event => {

            event.preventDefault();

            showFormStatus(
                "message-status",
                "messagePending"
            );

        });

    }

}


/* 06. Display translated form status */

function showFormStatus(elementId, translationKey) {

    const statusElement = document.getElementById(
        elementId
    );

    if (!statusElement) {
        return;
    }

    statusElement.dataset.i18n = translationKey;

    statusElement.textContent = translate(
        translationKey
    );

    statusElement.hidden = false;

}


/* =====================================
   Future application modules

   v0.4 - Database and backend
   v0.5 - Guest personalization
   v0.6 - RSVP and guest messages
   v0.7 - Countdown, maps and calendar
   v0.8 - Digital pass and check-in

   ===================================== */
