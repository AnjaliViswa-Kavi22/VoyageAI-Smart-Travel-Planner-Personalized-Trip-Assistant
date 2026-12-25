/*==========================================
        FIREBASE IMPORTS
==========================================*/

import { auth } from "../firebase/firebase-config.js";
import { db } from "../firebase/firebase-config.js";
import { loadWeather } from "./weather.js";
import {
    doc,
    getDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import {
    collection,
    getDocs,
    query,
    where
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

/*==========================================
        DASHBOARD STATISTICS
==========================================*/
async function loadDashboardProfile(user) {

    const profileImg = document.getElementById("profileImage");

    if (!profileImg) return;

    try {

        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {

            const profile = docSnap.data();

            if (profile.image && profile.image.trim() !== "") {

                profileImg.src = profile.image;
                return;

            }

        }

        if (user.photoURL) {

            profileImg.src = user.photoURL;

        }

    } catch (error) {

        console.error("Dashboard Profile Error:", error);

        if (user.photoURL) {

            profileImg.src = user.photoURL;

        }

    }

}

async function loadDashboardStats(uid) {

    try {

        const q = query(
            collection(db, "trips"),
            where("uid", "==", uid)
        );

        const snapshot = await getDocs(q);

        const trips = snapshot.docs.map(doc => doc.data());

        const totalTrips = trips.length;

        let totalBudget = 0;

        let upcomingTrips = 0;

        const countries = new Set();

        const today = new Date();

        trips.forEach(trip => {

            const budget = Number(trip.tripData.budget || 0);

            totalBudget += budget;

            countries.add(trip.tripData.destination);

            const startDate =
                new Date(trip.tripData.startDate);

            if (startDate >= today) {

                upcomingTrips++;

            }

        });

        document.getElementById("totalTrips").textContent =
            totalTrips;

        document.getElementById("totalBudget").textContent =
            `₹${totalBudget.toLocaleString("en-IN")}`;

        document.getElementById("upcomingTrips").textContent =
            upcomingTrips;

        document.getElementById("countriesVisited").textContent =
            countries.size;

    }

    catch (error) {

        console.error(error);

    }

}
/*==========================================
        RECENT TRIPS
==========================================*/

async function loadRecentTrips(uid) {

    try {

        const q = query(
            collection(db, "trips"),
            where("uid", "==", uid)
        );

        const snapshot = await getDocs(q);

        const container =
            document.getElementById("recentTripsContainer");

        if (!container) return;

        container.innerHTML = "";

        snapshot.forEach(doc => {

            const trip = doc.data().tripData;

            container.innerHTML += `

            <div class="trip-card">

                <h3>${trip.destination}</h3>

                <p>${trip.startDate} - ${trip.endDate}</p>

                <p>Budget : ₹${trip.budget}</p>

                <p>${trip.tripType}</p>

            </div>

            `;

        });

    }

    catch (error) {

        console.error(error);

    }

}

function loadCurrentLocationWeather() {

    if (!navigator.geolocation) {
        console.log("Geolocation not supported");
        return;
    }

    navigator.geolocation.getCurrentPosition(async (position) => {

        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        try {

            // Reverse geocode to get city name
            const response = await fetch(
                `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`
            );

            const data = await response.json();

            const city =
                data.address.city ||
                data.address.town ||
                data.address.village;

            if (city) {
                loadWeather(city);
            }

        } catch (error) {

            console.error(error);

        }

    });

}
/*==========================================
        CURRENT USER
==========================================*/

let currentUser = null;


/*==========================================
        VOYAGEAI DASHBOARD
==========================================*/

document.addEventListener("DOMContentLoaded", () => {

    // Check Login Status

    onAuthStateChanged(auth, (user) => {

        if (!user) {

            window.location.href = "login.html";

            return;

        }

        currentUser = user;

        loadUserInfo(user);

        welcomeGreeting();
        
        loadDashboardProfile(user);

        loadDashboardStats(user.uid);

        loadRecentTrips(user.uid);
        
        loadCurrentLocationWeather();

    });

    animateStats();

    navbarShadow();

    plannerForm();

    notificationButton();

    profileButton();

    weatherAnimation();

    logoutButton();

});

/*==========================================
        DASHBOARD STATISTICS
==========================================*/

/*==========================================
        LOAD USER
==========================================*/

/*==========================================
        LOAD USER
==========================================*/

function loadUserInfo(user) {

    const userName = document.getElementById("userName");

    const userRole = document.getElementById("userRole");

    const profileImage = document.getElementById("profileImage");

    if (!userName || !user) return;

    let name = "Traveler";

    if (user.displayName && user.displayName.trim() !== "") {

        name = user.displayName;

    }

    else if (user.email) {

        name = user.email.split("@")[0];

    }

    userName.textContent = name;

    if (userRole) {

        userRole.textContent = "Traveler";

    }

}


/*==========================================
        GREETING
==========================================*/

function welcomeGreeting() {

    const heading =
        document.getElementById("welcomeMessage");

    if (!heading) return;

    const hour = new Date().getHours();

    let greeting = "Good Evening";

    if (hour < 12) {

        greeting = "Good Morning";

    }

    else if (hour < 17) {

        greeting = "Good Afternoon";

    }

    const name =
        currentUser?.displayName ||
        currentUser?.email.split("@")[0] ||
        "Traveler";

    heading.innerHTML =
        `${greeting}, ${name} 👋`;

}


/*==========================================
        LOGOUT
==========================================*/

function logoutButton() {

    const button =
        document.getElementById("logoutBtn");

    if (!button) return;

    button.addEventListener("click", async () => {

        try {

            await signOut(auth);

            window.location.href =
                "login.html";

        }

        catch (error) {

            alert(error.message);

        }

    });

}
/*==========================================
        RECENT TRIPS BUTTONS
==========================================*/

const tripButtons = document.querySelectorAll(".trip-card button");

tripButtons.forEach((button) => {

    button.addEventListener("click", () => {

        alert("Trip Details page will open here.");

    });

});


/*==========================================
        AI TIPS BUTTON
==========================================*/

const aiButton = document.querySelector(".ai-tips button");

if (aiButton) {

    aiButton.addEventListener("click", () => {

        alert("VoyageAI Assistant Coming Soon!");

    });

}


/*==========================================
        DARK MODE (Coming Soon)
==========================================*/

// const moonButton = document.querySelectorAll(".nav-btn")[1];

// if (moonButton) {

//     moonButton.addEventListener("click", () => {

//         alert("Dark / Light Mode Coming Soon!");

//     });

// }


/*==========================================
        CARD HOVER EFFECT
==========================================*/

const cards = document.querySelectorAll(".card, .stat-card");

cards.forEach((card) => {

    card.addEventListener("mouseenter", () => {

        card.style.transform = "translateY(-8px)";

    });

    card.addEventListener("mouseleave", () => {

        card.style.transform = "translateY(0px)";

    });

});


/*==========================================
        END
==========================================*/
