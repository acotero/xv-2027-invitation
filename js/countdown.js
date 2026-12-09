/* XV-2027 | Countdown v0.7 */

const EventCountdown = (() => {

    let timer = null;

    const translations = {
        es: {
            days: "Días",
            hours: "Horas",
            minutes: "Minutos",
            seconds: "Segundos",
            pending: "Fecha de celebración por confirmar.",
            arrived: "¡El gran día ha llegado!"
        },
        en: {
            days: "Days",
            hours: "Hours",
            minutes: "Minutes",
            seconds: "Seconds",
            pending: "Celebration date to be confirmed.",
            arrived: "The big day has arrived!"
        }
    };

    function getLanguage() {
        return document.documentElement.lang === "en"
            ? "en" : "es";
    }

    function calculate(targetMs, nowMs) {

        if (
            !Number.isFinite(targetMs) ||
            !Number.isFinite(nowMs)
        ) {
            return null;
        }

        const remaining = Math.max(
            0, Math.floor((targetMs - nowMs) / 1000)
        );

        return {
            days: Math.floor(remaining / 86400),
            hours: Math.floor((remaining % 86400) / 3600),
            minutes: Math.floor((remaining % 3600) / 60),
            seconds: remaining % 60,
            expired: targetMs <= nowMs
        };
    }

    function getTarget(config) {

        if (
            !config ||
            config.confirmed !== true ||
            typeof config.startAt !== "string"
        ) {
            return null;
        }

        if (!/(Z|[+-]\d{2}:\d{2})$/.test(config.startAt)) {
            return null;
        }

        const target = Date.parse(config.startAt);

        return Number.isFinite(target)
            ? target : null;
    }

    function render() {

        const container =
            document.getElementById("event-countdown");

        if (!container) return;

        const labels = translations[getLanguage()];

        const target = getTarget(
            EventConfig.celebration
        );

        container.replaceChildren();

        if (!EventConfig.features.countdown) {
            container.hidden = true;
            return;
        }

        container.hidden = false;

        if (target === null) {
            container.textContent = labels.pending;
            return;
        }

        const result = calculate(target, Date.now());

        if (result.expired) {
            container.textContent = labels.arrived;
            return;
        }

        for (const key of [
            "days", "hours", "minutes", "seconds"
        ]) {

            const item = document.createElement("div");
            item.className = "countdown-item";

            const value = document.createElement("span");
            value.className = "countdown-value";

            value.textContent =
                String(result[key]).padStart(2, "0");

            const label = document.createElement("span");
            label.className = "countdown-label";
            label.textContent = labels[key];

            item.append(value, label);
            container.appendChild(item);
        }
    }

    function initialize() {

        if (timer !== null) return;

        render();

        timer = setInterval(render, 1000);

        document.addEventListener(
            "languageChanged", render
        );
    }

    return Object.freeze({
        initialize,
        calculate,
        getTarget
    });

})();

document.addEventListener(
    "DOMContentLoaded",
    EventCountdown.initialize
);
