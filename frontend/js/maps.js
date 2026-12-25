
let map = null;

async function getCoordinates(city) {

    const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(city)}`
    );

    if (!response.ok) {
        throw new Error("Location search failed");
    }

    const data = await response.json();

    if (!data.length) {
        throw new Error(`Location not found: ${city}`);
    }

    return [
        parseFloat(data[0].lat),
        parseFloat(data[0].lon)
    ];
}

export async function loadMap(source, destination) {

    const distanceEl = document.getElementById("distance");
    const durationEl = document.getElementById("duration");

    try {

        distanceEl.textContent = "Calculating...";
        durationEl.textContent = "Calculating...";

        const sourceCoords = await getCoordinates(source);
        const destCoords = await getCoordinates(destination);

        // Remove existing map
        if (map) {
            map.remove();
        }

        // Initialize map
        map = L.map("tripMap");

        L.tileLayer(
            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                attribution: "&copy; OpenStreetMap contributors"
            }
        ).addTo(map);

        // Source marker
        const sourcePopup = document.createElement("span");
        sourcePopup.textContent = source;

        L.marker(sourceCoords)
            .addTo(map)
            .bindPopup(sourcePopup);

        // Destination marker
        const destPopup = document.createElement("span");
        destPopup.textContent = destination;

        L.marker(destCoords)
            .addTo(map)
            .bindPopup(destPopup);

        map.fitBounds(
            [sourceCoords, destCoords],
            { padding: [30, 30] }
        );

        // Request route from Flask backend
        const response = await fetch(
            "https://voyage-ai-smart-travel-planner-pers-jet.vercel.app/get-route",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    coordinates: [
                        [sourceCoords[1], sourceCoords[0]],
                        [destCoords[1], destCoords[0]]
                    ]
                })
            }
        );

        const route = await response.json();

        if (!response.ok) {
            throw new Error(
                route.error || "Route request failed"
            );
        }

        if (!route.features?.length) {
            throw new Error("No route found");
        }

        // Draw blue route line
        const routeLayer = L.geoJSON(route, {
            style: {
                color: "#2563eb",
                weight: 5,
                opacity: 0.9
            }
        }).addTo(map);

        map.fitBounds(routeLayer.getBounds(), {
            padding: [30, 30]
        });

        const summary =
            route.features[0].properties.summary;

        // Distance in kilometres
        distanceEl.textContent =
            (summary.distance / 1000).toFixed(1) + " km";

        // Travel duration
        const totalMinutes =
            Math.round(summary.duration / 60);

        const hours = Math.floor(totalMinutes / 60);
        const minutes = totalMinutes % 60;

        durationEl.textContent =
            `${hours} hrs ${minutes} mins`;

    } catch (error) {

        console.error("Route Error:", error);

        distanceEl.textContent = "Unavailable";
        durationEl.textContent = "Unavailable";
    }
}
