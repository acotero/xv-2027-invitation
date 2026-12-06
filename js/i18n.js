
/* =====================================
   XV-2027 Digital Invitation
   Version 0.2
   Internationalization (ES / EN)
   ===================================== */

const translations = {
    es: {
        pageTitle: "XV 2027 | Invitación Digital",
        coverIntro: "Estás invitado a mis",
        coverTitle: "Mis quince años",
        coverSubtitle: "Una noche inolvidable",
        openInvitation: "Abrir invitación",
        guestIntro: "Invitación especial para",
        guestName: "Invitado de prueba",
        guestPass: "1 pase reservado",
        welcomeMessage: "Me encantará compartir este día tan especial contigo.",
        closingMessage: "¡Te esperamos!",
        developmentStatus: "Invitación digital en desarrollo"
    },

    en: {
        pageTitle: "XV 2027 | Digital Invitation",
        coverIntro: "You are invited to my",
        coverTitle: "My Quinceañera",
        coverSubtitle: "An unforgettable evening",
        openInvitation: "Open invitation",
        guestIntro: "A special invitation for",
        guestName: "Sample guest",
        guestPass: "1 reserved seat",
        welcomeMessage: "I would love to share this special day with you.",
        closingMessage: "See you there!",
        developmentStatus: "Digital invitation under development"
    }
};

let currentLanguage = "es";

/* Change invitation language */

function setLanguage(language) {

    if (!translations[language]) {
        return;
    }

    currentLanguage = language;

    document.documentElement.lang = language;
    document.title = translations[language].pageTitle;

    document.querySelectorAll("[data-i18n]").forEach(element => {

        const key = element.dataset.i18n;

        if (translations[language][key] !== undefined) {
            element.textContent = translations[language][key];
        }

    });

    document.querySelectorAll(".language-button").forEach(button => {

        const isActive = button.dataset.lang === language;

        button.classList.toggle("active", isActive);
        button.setAttribute("aria-pressed", String(isActive));

    });

    try {
        localStorage.setItem("xv2027-language", language);
    } catch (error) {
        // Language selection remains available.
    }
}

/* Initialize language selector */

function initializeLanguage() {

    let savedLanguage = "es";

    try {
        savedLanguage = localStorage.getItem("xv2027-language") || "es";
    } catch (error) {
        // Use Spanish as the default language.
    }

    if (!translations[savedLanguage]) {
        savedLanguage = "es";
    }

    setLanguage(savedLanguage);

    document.querySelectorAll(".language-button").forEach(button => {

        button.addEventListener("click", () => {
            setLanguage(button.dataset.lang);
        });

    });
}
