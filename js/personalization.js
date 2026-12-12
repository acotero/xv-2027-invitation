/* XV-2027 | Guest Personalization v0.5 */

const InvitationPersonalization = (() => {

    "use strict";

    let invitation = null;

    async function load(useBootstrap = false) {

        invitation = null;

        const token = InvitationAPI.getTokenFromUrl();

        if (!token) {
            return {
                success: false,
                code: "INVALID_TOKEN"
            };
        }

        const response =
            await (useBootstrap ? InvitationAPI.getBootstrap(token) : InvitationAPI.getInvitation(token));

        if (!response.success) {
            return {
                success: false,
                code: response.error?.code || "CONNECTION_ERROR"
            };
        }

        const data = useBootstrap ? response.data?.invitation : response.data;
        if (useBootstrap && (!response.data?.rsvp || !response.data?.digitalPass)) {
            return {success: false, code: "INVALID_RESPONSE"};
        }

        if (
            !data ||
            typeof data.displayName !== "string" ||
            !data.displayName.trim() ||
            !Number.isInteger(data.authorizedPasses) ||
            data.authorizedPasses < 1 ||
            data.authorizedPasses > 60 ||
            !["ES", "EN"].includes(data.preferredLanguage)
        ) {
            return {
                success: false,
                code: "INVALID_RESPONSE"
            };
        }

invitation = Object.freeze({
    displayName: data.displayName,
    authorizedPasses: data.authorizedPasses,
    preferredLanguage: data.preferredLanguage.toLowerCase(),

    guests: Object.freeze(
        (data.guests || []).map(guest =>
            Object.freeze({
                guestId: guest.guestId,
                firstName: guest.firstName,
                lastName: guest.lastName
            })
        )
    ),

    features: Object.freeze({
        rsvpEnabled: data.features?.rsvpEnabled === true,
        messagesEnabled: data.features?.messagesEnabled === true
    })
});

        return { success: true, bootstrap: useBootstrap ? response.data : null };
    }

    function getData() {
        return invitation;
    }

    function render(language) {

        if (!invitation) {
            return false;
        }

        const nameElement =
            document.querySelector(".guest-name");

        const passElement =
            document.querySelector(".guest-pass span");

        if (!nameElement || !passElement) {
            return false;
        }

        const passes = invitation.authorizedPasses;

        nameElement.removeAttribute("data-i18n");
        passElement.removeAttribute("data-i18n");

        nameElement.textContent = invitation.displayName;

        passElement.textContent = language === "es"
            ? passes === 1
                ? "1 pase reservado"
                : passes + " pases reservados"
            : passes === 1
                ? "1 reserved seat"
                : passes + " reserved seats";

        return true;
    }

    return Object.freeze({
        load,
        getData,
        render
    });

})();
