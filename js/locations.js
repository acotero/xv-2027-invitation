/* XV-2027 | Event Locations v0.7 */

const EventLocations = (() => {

    const translations = {
        es: {
            pending: "Ubicación por confirmar.",
            directions: "Cómo llegar"
        },
        en: {
            pending: "Location to be confirmed.",
            directions: "Get directions"
        }
    };

    function getLanguage() {
        return document.documentElement.lang === "en"
            ? "en" : "es";
    }

    function getMapsUrl(location) {

        if (
            !location ||
            location.enabled !== true ||
            location.confirmed !== true ||
            typeof location.address !== "string" ||
            !location.address.trim()
        ) {
            return null;
        }

        const address = [
            location.name,
            location.address,
            location.city,
            location.state,
            location.country
        ].filter(Boolean).join(", ");

        return "https://www.google.com/maps/search/?api=1&query="
            + encodeURIComponent(address);
    }

    function renderLocation(id, location) {

        const container = document.getElementById(id);

        if (!container) return;

        container.replaceChildren();

        container.hidden = location.enabled !== true;

        if (container.hidden) return;

        const labels = translations[getLanguage()];
        const mapsUrl = getMapsUrl(location);

        if (!mapsUrl) {
            container.textContent = labels.pending;
            return;
        }

        const name = document.createElement("h3");
        name.textContent = location.name || "";

        const address = document.createElement("p");
        address.textContent = [
            location.address,
            location.city,
            location.state
        ].filter(Boolean).join(", ");

        container.append(name, address);

        if (EventConfig.features.maps) {

            const link = document.createElement("a");

            link.href = mapsUrl;
            link.target = "_blank";
            link.rel = "noopener noreferrer";
            link.className = "location-button";
            link.textContent = labels.directions;

            container.appendChild(link);
        }
    }

    function render() {

        renderLocation(
            "ceremony-location",
            EventConfig.ceremony
        );

        renderLocation(
            "reception-location",
            EventConfig.reception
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
        getMapsUrl
    });

})();

document.addEventListener(
    "DOMContentLoaded",
    EventLocations.initialize
);
