/* =====================================================
   VoyageAI - Create Trip
===================================================== */

console.log("VoyageAI Trip JS Loaded");

// =====================================================
// Demo Mode
// =====================================================

const params = new URLSearchParams(window.location.search);
const isDemo = params.get("mode") === "demo";

// =====================================================
// Form Elements
// =====================================================

const source = document.getElementById("source");
const destination = document.getElementById("destination");

const startDate = document.getElementById("startDate");
const endDate = document.getElementById("endDate");

const budget = document.getElementById("budget");
const travelers = document.getElementById("travelers");

const tripType = document.getElementById("tripType");
const interest = document.getElementById("interest");

const hotel = document.getElementById("hotel");
const transport = document.getElementById("transport");

const generateBtn = document.querySelector(".generate-btn");
const demoBanner = document.getElementById("demoBanner");

// =====================================================
// Preview Elements
// =====================================================

const previewSource = document.getElementById("previewSource");
const previewDestination = document.getElementById("previewDestination");
const previewDates = document.getElementById("previewDates");

const previewBudget = document.getElementById("previewBudget");
const previewTravelers = document.getElementById("previewTravelers");

const previewTripType = document.getElementById("previewTripType");
const previewInterest = document.getElementById("previewInterest");

const previewHotel = document.getElementById("previewHotel");
const previewTransport = document.getElementById("previewTransport");

const previewImage = document.getElementById("previewImage");

// Optional Title (if exists)

const previewTitle = document.getElementById("previewTitle");

// =====================================================
// Show Demo Banner
// =====================================================

if (demoBanner) {

    demoBanner.style.display =
        isDemo ? "block" : "none";

}

// =====================================================
// Destination Images
// =====================================================

const destinationImages = {

    Goa:
        "../images/goa.jpeg",
    Ooty:
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200",

    Munnar:
        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200",

    Coorg:
        "https://images.unsplash.com/photo-1472396961693-142e6e269027?w=1200",

    Manali:
        "https://images.unsplash.com/photo-1501785888041-af3ef285b470?w=1200",

    Shimla:
        "https://imgs.search.brave.com/e1uas18JFINaTsUJ7D3nJQD1l0IpQczi_uJOGn6670Y/rs:fit:860:0:0:0/g:ce/aHR0cHM6Ly9tZWRp/YS5pc3RvY2twaG90/by5jb20vaWQvMTQx/ODc2NDA5Ni9waG90/by92YXJpb3VzLXZp/ZXdzLW9mLXNoaW1s/YS1pbi1tb25zb29u/LmpwZz9zPTYxMng2/MTImdz0wJms9MjAm/Yz11QzdWaFU1czZK/bHdxT0IxU2p2ZEZZ/Mk5PUUhnRTVTUFZH/RXloaFlzbGFjPQ",

    Kashmir:
        "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200",

    Ladakh:
        "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200",

    Darjeeling:
        "https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1200",

    Jaipur:
        "https://images.unsplash.com/photo-1477587458883-47145ed94245?w=1200",

    Agra:
        "https://images.unsplash.com/photo-1564507592333-c60657eea523?w=1200",

    Varanasi:
        "https://images.unsplash.com/photo-1561361513-2d000a50f0dc?w=1200",

    Rishikesh:
        "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=1200",

    Andaman:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200",

    Lakshadweep:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200",

    Bali:
        "https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=1200",

    Dubai:
        "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200",

    Singapore:
        "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=1200",

    Thailand:
        "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1200",

    Malaysia:
        "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200",

    Japan:
        "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=1200",

    "South Korea":
        "https://images.unsplash.com/photo-1538485399081-7c8971d0b7e0?w=1200",

    Paris:
        "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=1200",

    London:
        "https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=1200",

    Switzerland:
        "https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200",

    Maldives:
        "https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=1200",

    Italy:
        "https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=1200",

    "New York":
        "https://images.unsplash.com/photo-1499092346589-b9b6be3e94b2?w=1200",

    Australia:
        "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=1200"

};

// =====================================================
// Change Preview Image
// =====================================================

function changeImage(place) {

    previewImage.src =
        destinationImages[place] ||
        destinationImages["Goa"];

}

// =====================================================
// Update Preview
// =====================================================

function updatePreview() {

    previewSource.textContent =
        source.value || "Not Selected";

    previewDestination.textContent =
        destination.value || "Not Selected";

    if (startDate.value && endDate.value) {

        previewDates.textContent =
            `${startDate.value} → ${endDate.value}`;

    } else {

        previewDates.textContent =
            "Not Selected";

    }

    previewBudget.textContent =
        budget.value
            ? `₹${Number(budget.value).toLocaleString()}`
            : "Not Entered";

    previewTravelers.textContent =
        travelers.value
            ? `${travelers.value} Traveler${travelers.value > 1 ? "s" : ""}`
            : "Not Selected";

    previewTripType.textContent =
        tripType.value || "Not Selected";

    previewInterest.textContent =
        interest.value || "Not Selected";

    console.log("Interest:", interest.value);
console.log("Hotel:", hotel.value);

previewInterest.textContent = interest.value || "Not Selected";
previewHotel.textContent = hotel.value || "Not Selected";;

    if (previewTitle) {

        previewTitle.textContent =
            destination.value
                ? `${destination.value} Trip`
                : "Your Upcoming Journey";

    }

    changeImage(destination.value);

}
// =====================================================
// Live Events
// =====================================================

source.addEventListener("input", updatePreview);

destination.addEventListener("input", updatePreview);

budget.addEventListener("input", updatePreview);

travelers.addEventListener("change", updatePreview);

tripType.addEventListener("change", updatePreview);

interest.addEventListener("change", updatePreview);

hotel.addEventListener("change", updatePreview);

transport.addEventListener("change", updatePreview);

startDate.addEventListener("change", updatePreview);

endDate.addEventListener("change", updatePreview);

// =====================================================
// Initial Preview
// =====================================================

updatePreview();

// =====================================================
// Generate Trip
// =====================================================

generateBtn.addEventListener("click", () => {

    // ==========================================
    // Validation
    // ==========================================

    if (!source.value.trim()) {

        alert("Please enter the source location.");

        source.focus();

        return;

    }

    if (!destination.value.trim()) {

        alert("Please select a destination.");

        destination.focus();

        return;

    }

    if (!startDate.value) {

        alert("Please select the start date.");

        startDate.focus();

        return;

    }

    if (!endDate.value) {

        alert("Please select the end date.");

        endDate.focus();

        return;

    }

    if (!budget.value || Number(budget.value) <= 0) {

        alert("Please enter a valid budget.");

        budget.focus();

        return;

    }

    const start = new Date(startDate.value);

    const end = new Date(endDate.value);

    if (end < start) {

        alert("End Date must be after Start Date.");

        endDate.focus();

        return;

    }

    // ==========================================
    // Calculate Duration
    // ==========================================

    const duration =

        Math.floor(

            (end - start) /

            (1000 * 60 * 60 * 24)

        ) + 1;

    // ==========================================
    // Disable Button
    // ==========================================

    generateBtn.disabled = true;

    // ==========================================
    // AI Loading Messages
    // ==========================================

    const loadingMessages = [

        "🤖 Analysing your trip...",

        "📍 Finding best destinations...",

        "🏨 Searching hotels...",

        "🍽 Finding restaurants...",

        "🌦 Checking weather...",

        "💰 Calculating budget...",

        "🗺 Creating itinerary...",

        "✈ Almost Ready..."

    ];

    let index = 0;

    generateBtn.innerHTML = `

        <i class="ri-loader-4-line ri-spin"></i>

        ${loadingMessages[index]}

    `;

    const loadingInterval = setInterval(() => {

        index++;

        if (index < loadingMessages.length) {

            generateBtn.innerHTML = `

                <i class="ri-loader-4-line ri-spin"></i>

                ${loadingMessages[index]}

            `;

        }

    }, 400);

    // ==========================================
    // Create Trip Object
    // ==========================================

    const tripData = {

        source: source.value,

        destination: destination.value,

        startDate: startDate.value,

        endDate: endDate.value,

        duration: `${duration} Days`,

        budget: budget.value,

        travelers: travelers.value,

        tripType: tripType.value,

        interest: interest.value,

        hotel: hotel.value,

        transport: transport.value,

        image: previewImage.src,

        demo: isDemo,

        createdAt: new Date().toISOString()

    };

    console.log("Trip Data");

    console.table(tripData);

    // ==========================================
    // Save in Session Storage
    // ==========================================

    sessionStorage.removeItem("tripData");

    sessionStorage.setItem(

        "tripData",

        JSON.stringify(tripData)

    );

    console.log(

        JSON.parse(

            sessionStorage.getItem("tripData")

        )

    );

    // ==========================================
    // Redirect
    // ==========================================

    setTimeout(() => {

        clearInterval(loadingInterval);

        generateBtn.innerHTML = `

            <i class="ri-check-line"></i>

            AI Trip Generated

        `;

        window.location.href = "trip-details.html";

    }, 3500);

});
