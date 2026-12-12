/* XV-2027 | Guest Responses v0.6 */

const GuestResponses = (() => {

    let initialized = false;
    let busy = false;

    const translations = {
        es: {
            selectGuests: "Selecciona quiénes asistirán",
            yes: "Sí, asistiré",
            no: "No podré asistir",
            choose: "Selecciona una opción",
            save: "Guardar confirmación",
            send: "Enviar mensaje",
            name: "Tu nombre",
            message: "Tu mensaje",
            loading: "Consultando confirmación...",
            saving: "Guardando...",
            saved: "Confirmación guardada correctamente.",
            sent: "¡Gracias por tu mensaje!",
            disabled: "Esta función aún no está disponible.",
            error: "No se pudo completar la operación.",
            select: "Selecciona al menos un invitado.",
            count: "Asistentes seleccionados",
            previous: "Puedes modificar tu confirmación.",
            retry: "Consultar nuevamente",
            uncertain: "No se confirmó el envío. Verifica antes de volver a enviar."
        },
        en: {
            selectGuests: "Select who will attend",
            yes: "Yes, I will attend",
            no: "I cannot attend",
            choose: "Select an option",
            save: "Save RSVP",
            send: "Send message",
            name: "Your name",
            message: "Your message",
            loading: "Loading RSVP...",
            saving: "Saving...",
            saved: "RSVP saved successfully.",
            sent: "Thank you for your message!",
            disabled: "This feature is not available yet.",
            error: "The operation could not be completed.",
            select: "Select at least one guest.",
            count: "Selected guests",
            previous: "You can update your RSVP.",
            retry: "Check again",
            uncertain: "Submission not confirmed. Check before sending again."
        }
    };

    function t(key) {
        const language =
            document.documentElement.lang === "en"
                ? "en" : "es";

        return translations[language][key];
    }

    function element(tag, attributes = {}) {
        const node = document.createElement(tag);

        for (const [key, value] of Object.entries(attributes)) {
            node.setAttribute(key, value);
        }

        return node;
    }

async function initialize(initialRsvp) {

        if (initialized) return;

        const data = InvitationPersonalization.getData();
        const token = InvitationAPI.getTokenFromUrl();

        const rsvpForm =
            document.getElementById("rsvp-form");

        const messageForm =
            document.getElementById("message-form");

        if (!data || !token || !rsvpForm || !messageForm) {
            return;
        }

        initialized = true;

        rsvpForm.replaceChildren();
        messageForm.replaceChildren();

        const attendance = element("select", {
            class: "form-control",
            required: ""
        });

        const options = [
            ["", "choose"],
            ["yes", "yes"],
            ["no", "no"]
        ];

        for (const [value, key] of options) {
            const option = element("option", {value});
            option.textContent = t(key);
            attendance.appendChild(option);
        }

        const guestList = element("fieldset", {
            class: "form-group"
        });

        const legend = element("legend");
        guestList.appendChild(legend);

        const checkboxes = [];

        for (const guest of data.guests) {

            const label = element("label");

            const checkbox = element("input", {
                type: "checkbox",
                value: guest.guestId
            });

            label.appendChild(checkbox);

            label.appendChild(
                document.createTextNode(
                    " " + guest.firstName +
                    " " + guest.lastName
                )
            );

            label.style.display = "block";
            label.style.margin = "12px 0";

            guestList.appendChild(label);
            checkboxes.push(checkbox);
        }

        const count = element("p", {
            class: "form-help"
        });

        const rsvpButton = element("button", {
            type: "submit",
            class: "primary-button"
        });

        const rsvpStatus = element("p", {
            role: "status",
            "aria-live": "polite"
        });

        const retryButton = element("button", {
            type: "button",
            class: "secondary-button"
        });

        const sender = element("input", {
            type: "text",
            class: "form-control",
            maxlength: "100",
            required: ""
        });

        sender.value = data.displayName;

        const message = element("textarea", {
            class: "form-control",
            maxlength: "1000",
            rows: "5",
            required: ""
        });

        const messageButton = element("button", {
            type: "submit",
            class: "primary-button"
        });

        const messageStatus = element("p", {
            role: "status",
            "aria-live": "polite"
        });

        rsvpForm.append(
            attendance,
            guestList,
            count,
            rsvpButton,
            retryButton,
            rsvpStatus
        );

        messageForm.append(
            sender,
            message,
            messageButton,
            messageStatus
        );

        let rsvpState = "";
        let messageState = "";
        let rsvpReady = false;

        function selectedIds() {
            return checkboxes
                .filter(item => item.checked)
                .map(item => item.value);
        }

        function refresh() {

            for (let i = 0; i < options.length; i++) {
                attendance.options[i].textContent =
                    t(options[i][1]);
            }

            legend.textContent = t("selectGuests");

            guestList.hidden =
                attendance.value !== "yes";

            const selected = attendance.value === "yes"
                ? selectedIds().length : 0;

            count.textContent =
                t("count") + ": " +
                selected + " / " +
                data.authorizedPasses;

            rsvpButton.textContent = t("save");
            retryButton.textContent = t("retry");
            messageButton.textContent = t("send");

            sender.placeholder = t("name");
            sender.setAttribute("aria-label", t("name"));

            message.placeholder = t("message");
            message.setAttribute("aria-label", t("message"));

            rsvpStatus.textContent =
                rsvpState ? t(rsvpState) : "";

            messageStatus.textContent =
                messageState ? t(messageState) : "";

            const rsvpDisabled =
                busy ||
                !rsvpReady ||
                !data.features.rsvpEnabled;

            attendance.disabled = rsvpDisabled;
            guestList.disabled = rsvpDisabled;
            rsvpButton.disabled = rsvpDisabled;

            retryButton.hidden =
                !data.features.rsvpEnabled ||
                rsvpReady;

            retryButton.disabled = busy;

            sender.disabled =
                busy || !data.features.messagesEnabled;

            message.disabled = sender.disabled;
            messageButton.disabled = sender.disabled;
        }

        attendance.addEventListener("change", refresh);

        checkboxes.forEach(checkbox => {
            checkbox.addEventListener("change", refresh);
        });

        document.addEventListener(
            "languageChanged", refresh
        );

        async function loadRsvp(initial) {

            if (busy) return;

            busy = true;
            rsvpReady = false;
            rsvpState = "loading";
            refresh();

            try {

                const response =
                    initial === undefined ? await InvitationAPI.getRsvp(token) : {success: true, data: initial};

                if (!response.success) {
                    throw new Error("RSVP unavailable");
                }

                if (response.data.submitted) {

                    attendance.value =
                        response.data.attendance;

                    const ids =
                        response.data.confirmedGuestIds;

                    checkboxes.forEach(checkbox => {
                        checkbox.checked =
                            ids.includes(checkbox.value);
                    });

                    rsvpState = "previous";

                } else {

                    attendance.value = "";

                    checkboxes.forEach(checkbox => {
                        checkbox.checked = false;
                    });

                    rsvpState = "";
                }

                rsvpReady = true;

            } catch {

                rsvpState = "error";

            } finally {

                busy = false;
                refresh();
            }
        }

        retryButton.addEventListener("click", () => loadRsvp());

        rsvpForm.addEventListener("submit", async event => {

            event.preventDefault();

            if (
                busy ||
                !rsvpReady ||
                !data.features.rsvpEnabled
            ) return;

            const ids = attendance.value === "yes"
                ? selectedIds() : [];

            if (
                attendance.value === "yes" &&
                ids.length === 0
            ) {
                rsvpState = "select";
                refresh();
                return;
            }

            if (ids.length > data.authorizedPasses) {
                rsvpState = "error";
                refresh();
                return;
            }

            busy = true;
            rsvpState = "saving";
            refresh();

            DigitalPass.invalidate();

            try {

                const response =
                    await InvitationAPI.saveRsvp(
                        token,
                        attendance.value,
                        ids,
                        document.documentElement.lang
                    );

                rsvpState = response.success
                    ? "saved" : "error";

            } catch {

                rsvpState = "error";

            } finally {

                await DigitalPass.refresh();

                busy = false;
                refresh();
            }
        });

        messageForm.addEventListener(
            "submit", async event => {

                event.preventDefault();

                if (
                    busy ||
                    !data.features.messagesEnabled
                ) return;

                busy = true;
                messageState = "saving";
                refresh();

                try {

                    const response =
                        await InvitationAPI.saveMessage(
                            token,
                            sender.value.trim(),
                            message.value.trim(),
                            document.documentElement.lang
                        );

                    if (response.success) {
                        message.value = "";
                        messageState = "sent";
                    } else {
                        messageState = "uncertain";
                    }

                } catch {

                    messageState = "uncertain";

                } finally {

                    busy = false;
                    refresh();
                }
            }
        );

        if (!data.features.rsvpEnabled) {
            rsvpState = "disabled";
        }

        if (!data.features.messagesEnabled) {
            messageState = "disabled";
        }

        refresh();

        if (data.features.rsvpEnabled) {
            await loadRsvp(initialRsvp);
        }
    }

    return Object.freeze({initialize});

})();
