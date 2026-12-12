

/* XV-2027 | Digital Pass Controller v0.8 */

const DigitalPass = (() => {

    let state = "pending";
    let pass = null;
    let initialized = false;
    let requestId = 0;

    const translations = {
        es: {
            pending: "Pendiente de confirmación",
            loading: "Consultando pase digital...",
            ready: "Pase confirmado",
            error: "Pase temporalmente no disponible",
            reserved: "pases reservados",
            confirmed: "pases confirmados",
            reservedOne: "1 pase reservado",
            confirmedOne: "1 pase confirmado",
            instructions: "Presenta este código QR en la entrada.",
            pendingHelp: "Tu código QR estará disponible después de confirmar tu asistencia.",
            errorHelp: "Recarga la invitación para consultar tu pase."
        },
        en: {
            pending: "Pending confirmation",
            loading: "Loading digital pass...",
            ready: "Confirmed pass",
            error: "Pass temporarily unavailable",
            reserved: "reserved seats",
            confirmed: "confirmed seats",
            reservedOne: "1 reserved seat",
            confirmedOne: "1 confirmed seat",
            instructions: "Present this QR code at the entrance.",
            pendingHelp: "Your QR code will be available after confirming your attendance.",
            errorHelp: "Reload the invitation to check your pass."
        }
    };

    function render() {

        const section =
            document.getElementById("digital-pass");

        if (!section) return;

        const data =
            InvitationPersonalization.getData();

        if (!data) return;

        const language =
            document.documentElement.lang === "en"
                ? "en" : "es";

        const t = translations[language];

        const qr = section.querySelector(".qr-container");

        const name = section.querySelector(
            ".digital-pass h3"
        );

        const seats = section.querySelector(
            ".personalized-seats, [data-i18n='guestPass']"
        );

        const status = document.getElementById(
            "digital-pass-status"
        );

        const help = document.getElementById(
            "digital-pass-help"
        );

if (!qr || !name || !seats || !status || !help) {

    console.error("Digital Pass: Missing HTML elements", {
        qr: !!qr,
        name: !!name,
        seats: !!seats,
        status: !!status,
        help: !!help
    });

    return;
}

        name.removeAttribute("data-i18n");
        seats.removeAttribute("data-i18n");

        name.textContent = data.displayName;

        const available =
            state === "ready" && pass !== null;

        const count = available
            ? pass.confirmedPasses
            : data.authorizedPasses;

        seats.textContent = available
            ? count === 1
                ? t.confirmedOne
                : count + " " + t.confirmed
            : count === 1
                ? t.reservedOne
                : count + " " + t.reserved;

        qr.replaceChildren();
        qr.hidden = true;

        if (available) {

            try {

                qr.hidden = false;

                new QRCode(qr, {
                    text: pass.qrPayload,
                    width: 160,
                    height: 160,
                    colorDark: "#000000",
                    colorLight: "#ffffff",
                    correctLevel: QRCode.CorrectLevel.M
                });

            } catch {

                qr.replaceChildren();
                qr.hidden = true;
                state = "error";
                pass = null;
                render();
                return;

            }
        }

        status.textContent = t[state];

        help.textContent = available
            ? t.instructions
            : state === "error"
                ? t.errorHelp
                : t.pendingHelp;
    }

    async function refresh(initialPass) {

        const id = ++requestId;

        state = "loading";
        pass = null;
        render();

        try {

            const token =
                InvitationAPI.getTokenFromUrl();

            if (!token) {
                throw new Error("Missing token");
            }

            const response =
                initialPass === undefined ? await InvitationAPI.getDigitalPass(token) : {success: true, data: initialPass};

            if (id !== requestId) return;

            if (!response.success || !response.data) {
                throw new Error("Pass unavailable");
            }

            const result = response.data;

            const guest =
                InvitationPersonalization.getData();

            if (
                result.available === true &&
                Number.isInteger(result.confirmedPasses) &&
                result.confirmedPasses > 0 &&
                result.confirmedPasses <= guest.authorizedPasses &&
                result.displayName === guest.displayName &&
                typeof result.qrPayload === "string" &&
                /^XV2027:[a-f0-9]{64}$/.test(result.qrPayload)
            ) {

                pass = result;
                state = "ready";

            } else if (
                result.available === false &&
                result.confirmedPasses === 0 &&
                result.qrPayload === null
            ) {

                state = "pending";

            } else {

                throw new Error("Invalid pass response");

            }

        } catch {

            if (id !== requestId) return;

            pass = null;
            state = "error";

        }

        render();
    }

    function invalidate() {

        requestId++;
        pass = null;
        state = "loading";
        render();

    }

async function initialize(initialPass) {

        if (initialized) return;

        initialized = true;

        document.addEventListener(
            "languageChanged", render
        );

        await refresh(initialPass);
    }

    return Object.freeze({
        initialize,
        refresh,
        invalidate
    });

})();

