// 
async function getCoordinates(city) {
    const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(city)}`
    );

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

    const sourceCoords = await getCoordinates(source);
    const destCoords = await getCoordinates(destination);

    const map = L.map("tripMap");

    L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
            attribution: "&copy; OpenStreetMap contributors"
        }
    ).addTo(map);

    // Source marker
    L.marker(sourceCoords)
        .addTo(map)
        .bindPopup(source);

    // Destination marker
    L.marker(destCoords)
        .addTo(map)
        .bindPopup(destination);

    // Fit map to both markers
    map.fitBounds([
        sourceCoords,
        destCoords
    ]);

    // Get route
    const response = await fetch(
        "https://api.openrouteservice.org/v2/directions/driving-car/geojson",
        {
            method: "POST",
            headers: {
                "Authorization": API_KEY,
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

    // Draw route
    L.geoJSON(route).addTo(map);

    const summary = route.features[0].properties.summary;

    document.getElementById("distance").textContent =
        (summary.distance / 1000).toFixed(1) + " km";

    document.getElementById("duration").textContent =
        Math.round(summary.duration / 60) + " mins";
}