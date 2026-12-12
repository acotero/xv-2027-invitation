
/* =====================================
   XV-2027 Digital Invitation
   Version 0.6
   Main Application Controller
   ===================================== */


/* 01. Application configuration */

const appConfig = {

    projectId: "XV-2027",

    version: "0.9.1",

    environment: "development",

    event: {

        date: null,
        ceremonyTime: null,
        receptionTime: null,
        timezone: "America/Indiana/Indianapolis"

    },

    features: {

        scrollAnimations: true,
        guestPersonalization: true,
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

    initializePersonalization();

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
   if (!personalizationAuthorized) {
        return;
    }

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
   v0.5 - Personalization Controller
   ===================================== */

let personalizationAuthorized = false;

let personalizationState = "loading";

const personalizationMessages = {
    es: {
        loading: "Validando invitación...",
        ready: "",
        denied: "Esta invitación no está disponible. Verifica tu enlace.",
        unavailable: "Servicio temporalmente no disponible. Intenta nuevamente más tarde."
    },
    en: {
        loading: "Validating invitation...",
        ready: "",
        denied: "This invitation is unavailable. Please check your link.",
        unavailable: "Service temporarily unavailable. Please try again later."
    }
};

function updatePersonalizationStatus() {

    const status = document.getElementById(
        "invitation-status"
    );

    if (!status) return;

    const messages =
        personalizationMessages[currentLanguage] ||
        personalizationMessages.es;

    status.textContent = messages[personalizationState];

    status.hidden = personalizationState === "ready";
}

function renderPersonalizedDetails() {

    if (!personalizationAuthorized) return;

    const data = InvitationPersonalization.getData();

    if (!data) return;

    InvitationPersonalization.render(currentLanguage);

    const passes = data.authorizedPasses;

    const passText = currentLanguage === "es"
        ? passes === 1
            ? "1 pase reservado"
            : passes + " pases reservados"
        : passes === 1
            ? "1 reserved seat"
            : passes + " reserved seats";

    const digitalName = document.querySelector(
        "#digital-pass h3"
    );

    if (digitalName) {
        digitalName.removeAttribute("data-i18n");
        digitalName.textContent = data.displayName;
    }

    const digitalSeats = document.querySelector(
        "#digital-pass .digital-pass p[data-i18n='guestPass'], #digital-pass .personalized-seats"
    );

    if (digitalSeats) {
        digitalSeats.removeAttribute("data-i18n");
        digitalSeats.classList.add("personalized-seats");
    }

    const guestCount = document.getElementById(
        "guest-count"
    );

    if (guestCount) {

        const previousValue = guestCount.value;

        guestCount.replaceChildren();

        for (let count = 0; count <= passes; count++) {
            const option = document.createElement("option");

            option.value = String(count);
            option.textContent = String(count);

            guestCount.appendChild(option);
        }

        if (Number(previousValue) <= passes) {
            guestCount.value = previousValue;
        }
    }

    const authorizedLabel = document.querySelector(
        "#rsvp-form .form-help"
    );

    if (authorizedLabel) {

        authorizedLabel.textContent =
            translate("rsvpAuthorized") + ": " + passes;
    }
}

async function initializePersonalization() {

    const openButton = document.getElementById(
        "open-invitation"
    );

    const content = document.getElementById(
        "invitation-content"
    );

    if (!openButton || !content) return;

    personalizationAuthorized = false;
    personalizationState = "loading";

    openButton.disabled = true;
    content.hidden = true;

    updatePersonalizationStatus();

    document.addEventListener("languageChanged", () => {

        updatePersonalizationStatus();

        renderPersonalizedDetails();
    });

    try {

        const result =
            await InvitationPersonalization.load(true);

        if (!result.success) {

            personalizationState =
                ["INVALID_TOKEN", "ACCESS_DENIED"]
                    .includes(result.code)
                    ? "denied"
                    : "unavailable";

            updatePersonalizationStatus();

            return;
        }

        const data =
            InvitationPersonalization.getData();

        personalizationAuthorized = true;

        setLanguage(data.preferredLanguage);

        renderPersonalizedDetails();

        personalizationState = "ready";

        updatePersonalizationStatus();

        openButton.disabled = false;

        await GuestResponses.initialize(result.bootstrap.rsvp);
        await DigitalPass.initialize(result.bootstrap.digitalPass);

    } catch {

        personalizationAuthorized = false;
        personalizationState = "unavailable";

        openButton.disabled = true;
        content.hidden = true;

        updatePersonalizationStatus();
    }
}

/* Reload when a different invitation link is opened. */

window.addEventListener("hashchange", () => {
    window.location.reload();
});


/* =====================================
   Future application modules

   v0.4 - Database and backend
   v0.5 - Guest personalization
   v0.6 - RSVP and guest messages
   v0.7 - Countdown, maps and calendar
   v0.8 - Digital pass and check-in

   ===================================== */
