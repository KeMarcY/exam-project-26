const map = L.map("map").setView([56.1548, 10.2073], 15);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
}).addTo(map);

const sculptureLocations = {
    "snake": {
        coords: [56.1560, 10.2003],
        page: "snake.html"
    },
    "magic-mushrooms": {
        coords: [56.1536, 10.2143],
        page: "magic-mushroom.html"
    },
    "poseidon": {
        coords: [56.1549, 10.2134],
        page: "poseidon.html"
    }
};

Promise.all([
    fetch("json/sculptures.json").then((res) => res.json()),
    fetch("assets/icons/pin.svg").then((res) => res.text())
]).then(([sculptures, pinSvg]) => {
    const markerIcon = L.divIcon({
        className: "sculpture-marker",
        html: pinSvg,
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -38]
    });

    const bounds = [];

    sculptures.forEach((art) => {
        const info = sculptureLocations[art.id];
        if (!info) return;

        bounds.push(info.coords);

        const popupHtml = `
            <div class="map-popup">
                <img class="popup-thumb" src="${art.images[0]}" alt="${art.name}">
                <h3>${art.name}</h3>
                <p>${art.shortDesc}</p>
                <div class="popup-buttons">
                    <a class="popup-nav hoverable" href="${art.locationUrl}" target="_blank">
                        <img src="assets/icons/navigation.svg" alt="Navigate" title="Open in Google Maps">
                    </a>
                    <a class="hoverable" href="${info.page}">More Info</a>
                </div>
            </div>
        `;

        const marker = L.marker(info.coords, { icon: markerIcon })
            .addTo(map)
            .bindPopup(popupHtml);

        marker.on("popupopen", () => marker.getElement()?.classList.add("is-active"));
        marker.on("popupclose", () => marker.getElement()?.classList.remove("is-active"));
    });

    if (bounds.length > 0) {
        map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
    }
});
