/* ==========================================
   VOYAGEAI - TRIP DETAILS
   PART 1
========================================== */
import { saveTripToFirestore } from "../firebase/firestore.js";
import { loadWeather } from "./weather.js";
import { loadMap } from "./maps.js";
const trip = JSON.parse(sessionStorage.getItem("tripData"));
loadMap(
    trip.source,
    trip.destination
);

loadWeather(trip.destination);
document.addEventListener("DOMContentLoaded", () => {

    initializeTrip();
    generateAITrip();

    const trip = JSON.parse(sessionStorage.getItem("tripData"));

    // loadMap(trip.destination);
});


/* ==========================================
   GET TRIP DATA
========================================== */

function initializeTrip() {

    const tripData = JSON.parse(sessionStorage.getItem("tripData"));

    console.log("Trip Data Loaded:");
    console.table(tripData);

    if (!tripData) {
        alert("No trip data found!");
        window.location.href = "create-trip.html";
        return;
    }

    displayTripSummary(tripData);

    console.log("Summary Updated");

    loadHeroImage(tripData.image);

    showLoading();

}

function loadHeroImage(imageUrl) {

    const heroImage = document.getElementById("heroImage");

    heroImage.src = imageUrl;

}


/* ==========================================
   DISPLAY SUMMARY
========================================== */

function displayTripSummary(trip) {

    console.log("displayTripSummary() called");
    console.log(trip);
    console.log("duration =", trip.duration);
    console.log("transport =", trip.transport);
    console.log("accommodation =", trip.hotel);
    console.log("interests =", trip.interest);

    document.getElementById("tripDestination").textContent = trip.destination ?? "--";

    document.getElementById("tripDates").textContent =
        `${trip.startDate} - ${trip.endDate}`;

    document.getElementById("tripDuration").textContent =
        trip.duration ?? "--";

    document.getElementById("tripTravelers").textContent =
        trip.travelers ?? "--";

    document.getElementById("tripBudget").textContent =
        trip.budget ?? "--";

    document.getElementById("tripTransport").textContent =
        trip.transport ?? "--";

    document.getElementById("tripAccommodation").textContent =
        trip.hotel ?? "--";

    document.getElementById("tripInterests").textContent =
        trip.interest ?? "--";

    document.getElementById("tripTitle").textContent =
        `${trip.destination} Trip`;

}


/* ==========================================
   HERO IMAGE
========================================== */


/* ==========================================
   LOADING SCREEN
========================================== */

function showLoading() {

    const timeline = document.getElementById("timeline");

    timeline.innerHTML = `

        <div class="loading">

            <div class="spinner"></div>

            <h3>Generating AI Itinerary...</h3>

            <p>Please wait a few seconds.</p>

        </div>

    `;

}


/* ==========================================
   HIDE LOADING
========================================== */

function hideLoading() {

    document.getElementById("timeline").innerHTML = "";

}
/* ==========================================
   AI DATA DISPLAY
========================================== */

function displayAITrip(aiData) {

    hideLoading();

    generateTimeline(aiData.days);

    displayRecommendations(aiData);

    displayBudget(aiData);

}


/* ==========================================
   GENERATE ITINERARY
========================================== */

function generateTimeline(days) {

    const timeline = document.getElementById("timeline");

    timeline.innerHTML = "";

    days.forEach(day => {

        const card = document.createElement("div");

        card.className = "day fade-in";

        let activities = "";

        day.activities.forEach(activity => {

            activities += `

                <li>${activity}</li>

            `;

        });

        card.innerHTML = `

            <h3>

                <i class="ri-calendar-event-line"></i>

                Day ${day.day}

            </h3>

            <ul>

                ${activities}

            </ul>

        `;

        timeline.appendChild(card);

    });

}


/* ==========================================
   RECOMMENDATIONS
========================================== */

function displayRecommendations(aiData) {

    document.getElementById("hotelName").textContent =
        aiData.hotel || "--";

    document.getElementById("restaurantList").textContent =
        Array.isArray(aiData.restaurants)
            ? aiData.restaurants.join(", ")
            : "--";

    document.getElementById("mustVisit").textContent =
        Array.isArray(aiData.places)
            ? aiData.places.join(", ")
            : "--";

    document.getElementById("travelTips").textContent =
        aiData.travelTips || "--";

}


/* ==========================================
   BUDGET BREAKDOWN
========================================== */

function displayBudget(aiData) {

    const budget = aiData.budget || {};

    document.getElementById("transportCost").textContent =
        budget.transport || "--";

    document.getElementById("hotelCost").textContent =
        budget.hotel || "--";

    document.getElementById("foodCost").textContent =
        budget.food || "--";

    document.getElementById("activityCost").textContent =
        budget.activities || "--";

}
/* ==========================================
   FLASK API CONFIG
========================================== */

const API_URL = "https://voyage-ai-smart-travel-planner-pers-jet.vercel.app/generate-trip";


/* ==========================================
   GENERATE AI TRIP
========================================== */

async function generateAITrip() {

    const tripData = JSON.parse(sessionStorage.getItem("tripData"));

    console.log("Trip Data Sent To AI");
    console.table(tripData);

    if (!tripData) {

        alert("Trip data not found!");
        return;

    }

    try {

        showLoading();

        const response = await fetch(API_URL, {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(tripData)

        });

        if (!response.ok) {
    const errorData = await response.json();

    throw new Error(
        errorData.error || `Server error: ${response.status}`
    );
}

        const aiData = await response.json();

        console.log("AI Response");
        console.log(aiData);

        cacheAIResponse(aiData);

        displayAITrip(aiData);

    }

    catch (error) {

        console.error(error);

        showError(error.message);

    }

}


/* ==========================================
   SHOW ERROR
========================================== */

function showError(message) {

    const timeline = document.getElementById("timeline");

    timeline.innerHTML = `

        <div class="timeline-empty">

            <i class="ri-error-warning-line"></i>

            <h3>Something went wrong</h3>

            <p>${message}</p>

        </div>

    `;

}


/* ==========================================
   AUTO START AI GENERATION
========================================== */

// document.addEventListener("DOMContentLoaded", () => {

//     generateAITrip();

// });
/* ==========================================
   PART 4
   SAVE • PDF • SHARE
========================================== */


/* ==========================================
   SAVE TRIP
========================================== */

document.getElementById("saveTripBtn").addEventListener("click", saveTrip);

async function saveTrip() {

    const tripData = JSON.parse(sessionStorage.getItem("tripData"));
    const aiTrip = JSON.parse(sessionStorage.getItem("aiTrip"));

    if (!tripData || !aiTrip) {
        alert("Nothing to save!");
        return;
    }

    try {

        const tripId = await saveTripToFirestore(
            tripData,
            aiTrip
        );

        console.log("Saved Trip ID:", tripId);

        document.getElementById("statusMessage").textContent =
            "✅ Trip saved successfully!";

    }
    catch (error) {

        console.error(error);

        document.getElementById("statusMessage").textContent =
            "❌ " + error.message;

    }

}


/* ==========================================
   DOWNLOAD PDF
========================================== */

document.getElementById("downloadPdfBtn")
.addEventListener("click", downloadPDF);

function downloadPDF() {

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    // Get trip data
    const trip = JSON.parse(sessionStorage.getItem("tripData"));
    const aiTrip = JSON.parse(sessionStorage.getItem("aiTrip"));

    let y = 20;

    // ===== Title =====
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text("VoyageAI", 20, y);

    y += 10;

    doc.setFontSize(16);
    doc.text("AI Travel Itinerary", 20, y);

    y += 15;

    // ===== Trip Summary =====
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");

    doc.text(`Destination : ${trip.destination}`, 20, y); y += 8;
    doc.text(`Dates : ${trip.startDate} - ${trip.endDate}`, 20, y); y += 8;
    doc.text(`Duration : ${trip.duration}`, 20, y); y += 8;
    doc.text(`Travelers : ${trip.travelers}`, 20, y); y += 8;
    doc.text(`Budget : ₹${trip.budget}`, 20, y); y += 15;

    // ===== Itinerary =====
    doc.setFont("helvetica", "bold");
    doc.text("AI Itinerary", 20, y);

    y += 10;

    doc.setFont("helvetica", "normal");

    aiTrip.days.forEach(day => {

        doc.setFont("helvetica", "bold");
        doc.text(`Day ${day.day}`, 20, y);

        y += 8;

        doc.setFont("helvetica", "normal");

        day.activities.forEach(activity => {

            doc.text(`• ${activity}`, 28, y);

            y += 7;

        });

        y += 5;

    });

    // ===== Recommendations =====
    doc.setFont("helvetica", "bold");

    doc.text("Hotel", 20, y);

    y += 8;

    doc.setFont("helvetica", "normal");

    doc.text(aiTrip.hotel, 20, y);

    y += 10;

    doc.setFont("helvetica", "bold");

    doc.text("Restaurants", 20, y);

    y += 8;

    doc.setFont("helvetica", "normal");

    aiTrip.restaurants.forEach(r => {

        doc.text(`• ${r}`, 25, y);

        y += 7;

    });

    y += 5;

    doc.setFont("helvetica", "bold");

    doc.text("Travel Tips", 20, y);

    y += 8;

    doc.setFont("helvetica", "normal");

    doc.text(aiTrip.travelTips, 20, y);

    doc.save(`VoyageAI-${trip.destination}.pdf`);

}


/* ==========================================
   SHARE TRIP
========================================== */

document.getElementById("shareTripBtn")
.addEventListener("click", shareTrip);

async function shareTrip() {

    const destination =
        document.getElementById("tripDestination").textContent;

    const days =
        document.getElementById("tripDuration").textContent;

    const text =

`🌍 VoyageAI Trip

Destination : ${destination}

Duration : ${days}

Generated using VoyageAI ✈`;

    if (navigator.share) {

        try {

            await navigator.share({

                title:"VoyageAI Trip",

                text:text

            });

        }

        catch(error){

            console.log(error);

        }

    }

    else{

        navigator.clipboard.writeText(text);

        alert("Trip copied to clipboard!");

    }

}


/* ==========================================
   STORE AI RESPONSE
========================================== */

function cacheAIResponse(aiData){

    sessionStorage.setItem(

        "aiTrip",

        JSON.stringify(aiData)

    );

}


/* ==========================================
   UPDATE PART 3
========================================== */

/*

Inside generateAITrip()

AFTER

const aiData = await response.json();

ADD

cacheAIResponse(aiData);

BEFORE

displayAITrip(aiData);

Final code becomes

const aiData = await response.json();

cacheAIResponse(aiData);

displayAITrip(aiData);

*/


/* ==========================================
   PRINT STYLES
========================================== */

window.addEventListener("beforeprint",()=>{

    document.getElementById("statusMessage").textContent="";

});

window.addEventListener("afterprint",()=>{

    console.log("PDF Generated");

});


/* ==========================================
   END
========================================== */