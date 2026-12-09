/* XV-2027 | Calendar Integration v0.7 */

const EventCalendar = (() => {

    const translations = {
        es: {
            ceremony: "XV 2027 - Ceremonia religiosa",
            reception: "XV 2027 - Recepción",
            pending: "Fecha y horario por confirmar.",
            google: "Agregar a Google Calendar",
            download: "Apple Calendar / Outlook (.ics)",
            description: "Celebración de quince años"
        },
        en: {
            ceremony: "XV 2027 - Religious Ceremony",
            reception: "XV 2027 - Reception",
            pending: "Date and time to be confirmed.",
            google: "Add to Google Calendar",
            download: "Apple Calendar / Outlook (.ics)",
            description: "Quinceañera celebration"
        }
    };

    function getLanguage() {
        return document.documentElement.lang === "en"
            ? "en" : "es";
    }

    function parseDate(value) {

        if (
            typeof value !== "string" ||
            !/(Z|[+-]\d{2}:\d{2})$/.test(value)
        ) return null;

        const date = new Date(value);

        return Number.isFinite(date.getTime())
            ? date : null;
    }

    function isValidEvent(event) {

        if (
            !event ||
            event.enabled !== true ||
            event.confirmed !== true
        ) return false;

        const start = parseDate(event.startAt);
        const end = parseDate(event.endAt);

        return !!start && !!end && end > start;
    }

    function formatUtc(date) {
        return date.toISOString()
            .replace(/[-:]/g, "")
            .replace(/\.\d{3}Z$/, "Z");
    }

    function getLocation(event) {
        return [
            event.name,
            event.address,
            event.city,
            event.state,
            event.country
        ].filter(Boolean).join(", ");
    }

    function getGoogleCalendarUrl(event, title) {

        if (!isValidEvent(event)) return null;

        const dates =
            formatUtc(parseDate(event.startAt)) + "/" +
            formatUtc(parseDate(event.endAt));

        const params = new URLSearchParams({
            action: "TEMPLATE",
            text: title,
            dates: dates,
            details: translations[getLanguage()].description,
            location: getLocation(event),
            ctz: EventConfig.timezone
        });

        return "https://calendar.google.com/calendar/render?"
            + params.toString();
    }

    function escapeIcs(value) {
        return String(value)
            .replace(/\\/g, "\\\\")
            .replace(/\r\n|\r|\n/g, "\\n")
            .replace(/;/g, "\\;")
            .replace(/,/g, "\\,");
    }

    function foldLine(line) {

        const encoder = new TextEncoder();
        const lines = [];
        let current = "";

        for (const character of line) {

            if (
                encoder.encode(current + character)
                    .length > 75
            ) {
                lines.push(current);
                current = " ";
            }

            current += character;
        }

        lines.push(current);

        return lines.join("\r\n");
    }

    function buildIcs(event, title, eventId) {

        if (!isValidEvent(event)) return null;

        const lines = [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//XV-2027//Invitation//EN",
            "CALSCALE:GREGORIAN",
            "BEGIN:VEVENT",
            "UID:" + escapeIcs(
                eventId + "@xv-2027-invitation"
            ),
            "DTSTAMP:" + formatUtc(new Date()),
            "DTSTART:" +
                formatUtc(parseDate(event.startAt)),
            "DTEND:" +
                formatUtc(parseDate(event.endAt)),
            "SUMMARY:" + escapeIcs(title),
            "DESCRIPTION:" + escapeIcs(
                translations[getLanguage()].description
            ),
            "LOCATION:" + escapeIcs(getLocation(event)),
            "END:VEVENT",
            "END:VCALENDAR"
        ];

        return lines.map(foldLine).join("\r\n") + "\r\n";
    }

    function downloadIcs(event, title, eventId) {

        const content = buildIcs(event, title, eventId);

        if (!content) return;

        const blob = new Blob([content], {
            type: "text/calendar;charset=utf-8"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "XV-2027-" + eventId + ".ics";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function renderEvent(id, event, type) {

        const container = document.getElementById(id);

        if (!container) return;

        container.replaceChildren();

        container.hidden =
            !EventConfig.features.calendar ||
            !event.enabled;

        if (container.hidden) return;

        const language = getLanguage();
        const labels = translations[language];

        if (!isValidEvent(event)) {
            container.textContent = labels.pending;
            return;
        }

        const locale = language === "en"
            ? "en-US" : "es-MX";

        const date = document.createElement("p");

        date.textContent = new Intl.DateTimeFormat(
            locale, {
                dateStyle: "full",
                timeZone: EventConfig.timezone
            }
        ).format(parseDate(event.startAt));

        const time = document.createElement("p");

        time.textContent = new Intl.DateTimeFormat(
            locale, {
                timeStyle: "short",
                timeZone: EventConfig.timezone
            }
        ).formatRange(
            parseDate(event.startAt),
            parseDate(event.endAt)
        );

        const google = document.createElement("a");

        google.href = getGoogleCalendarUrl(
            event, labels[type]
        );

        google.target = "_blank";
        google.rel = "noopener noreferrer";
        google.className = "location-button";
        google.textContent = labels.google;

        const download = document.createElement("button");

        download.type = "button";
        download.className = "secondary-button";
        download.textContent = labels.download;

        download.addEventListener("click", () => {
            downloadIcs(event, labels[type], type);
        });

        container.append(date, time, google, download);
    }

    function render() {

        renderEvent(
            "ceremony-calendar",
            EventConfig.ceremony,
            "ceremony"
        );

        renderEvent(
            "reception-calendar",
            EventConfig.reception,
            "reception"
        );
    }

    function initialize() {
        render();

        document.addEventListener(
            "languageChanged", render
        );
    }

    return Object.freeze({
        initialize,
        isValidEvent,
        getGoogleCalendarUrl,
        buildIcs
    });

})();

document.addEventListener(
    "DOMContentLoaded",
    EventCalendar.initialize
);
