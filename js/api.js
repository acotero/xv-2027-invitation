/* =====================================================
   XV-2027 Digital Invitation
   Frontend API Client
   Version: 0.4
   Environment: Development
   ===================================================== */

const InvitationAPI = (() => {

    "use strict";

    const API_URL =
        "https://script.google.com/macros/s/AKfycbz78GcJ-NvbjUOrr7MFZv9Mx9kFXVy6H0ML4Uro5IxPD1JmPnknaHXcfQxYexdbT_QO/exec";

    const TIMEOUT_MS = 30000;

    async function request(action, method = "GET", payload = null) {

        const controller = new AbortController();

        const timeout = setTimeout(
            () => controller.abort(),
            TIMEOUT_MS
        );

        try {

            const url = new URL(API_URL);

            url.searchParams.set("action", action);

            const options = {
                method: method,
                redirect: "follow",
                credentials: "omit",
                cache: "no-store",
                signal: controller.signal
            };

            if (method === "POST") {

                options.headers = {
                    "Content-Type": "text/plain;charset=UTF-8"
                };

                options.body = JSON.stringify(payload);
            }

            const response = await fetch(
                url.toString(),
                options
            );

            if (!response.ok) {
                throw new Error("HTTP_ERROR");
            }

            const result = await response.json();

            if (
                !result ||
                typeof result !== "object" ||
                typeof result.success !== "boolean"
            ) {
                throw new Error("INVALID_RESPONSE");
            }

            return result;

        } catch (error) {

            return {
                success: false,
                error: {
                    code: error.name === "AbortError"
                        ? "REQUEST_TIMEOUT"
                        : "CONNECTION_ERROR",
                    message: "Unable to connect to the invitation service."
                }
            };

        } finally {

            clearTimeout(timeout);

        }
    }

    function health() {
        return request("health");
    }

    function getInvitation(token) {

        if (
            typeof token !== "string" ||
            !/^[a-f0-9]{64}$/.test(token)
        ) {
            return Promise.resolve({
                success: false,
                error: {
                    code: "INVALID_TOKEN",
                    message: "Invalid invitation token."
                }
            });
        }

        return request(
            "invitation",
            "POST",
            { token: token }
        );
    }

    function getTokenFromUrl() {

        const params = new URLSearchParams(
            window.location.hash.substring(1)
        );

        const token = params.get("token");

        return token && /^[a-f0-9]{64}$/.test(token)
            ? token
            : null;
    }
async function getRsvp(token) {
    return request("rsvp_get", "POST", {
        token: token
    });
}

async function saveRsvp(
    token,
    attendance,
    confirmedGuestIds,
    language
) {
    return request("rsvp_save", "POST", {
        token: token,
        attendance: attendance,
        confirmedGuestIds: confirmedGuestIds,
        language: language.toUpperCase()
    });
}

async function saveMessage(
    token,
    senderName,
    message,
    language
) {
    return request("message_save", "POST", {
        token: token,
        senderName: senderName,
        message: message,
        language: language.toUpperCase()
    });
}

   async function getDigitalPass(token) {
    return request("digital_pass", "POST", {
        token: token
    });
}
   
function getBootstrap(token) {
    return request("invitation_bootstrap", "POST", {token});
}

return Object.freeze({
    getBootstrap,
    health,
    getInvitation,
    getTokenFromUrl,
    getRsvp,
    saveRsvp,
    saveMessage,
    getDigitalPass
});

})();
