/*=========================================
        VOYAGEAI MY TRIPS
=========================================*/

import { auth, db } from "../firebase/firebase-config.js";

import {
    collection,
    query,
    where,
    getDocs,
    deleteDoc,
    doc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const searchInput = document.getElementById("searchTrip");
const filterType = document.getElementById("filterType");
const filterInterest = document.getElementById("filterInterest");

const tripsGrid = document.getElementById("tripsGrid");
const emptyState = document.querySelector(".empty-state");

let allTrips = [];

/*=========================================
        LOAD TRIPS
=========================================*/

async function loadTrips() {

    tripsGrid.innerHTML = "";
    allTrips = [];

    const user = auth.currentUser;

    if (!user) {

        tripsGrid.innerHTML =
            "<h2>Please login first.</h2>";

        return;

    }

    const q = query(
        collection(db, "trips"),
        where("uid", "==", user.uid)
    );

    const snapshot = await getDocs(q);

    snapshot.forEach(document => {

        allTrips.push({

            id: document.id,

            ...document.data()

        });

    });

    renderTrips(allTrips);

}

/*=========================================
        RENDER TRIPS
=========================================*/

function renderTrips(trips) {

    tripsGrid.innerHTML = "";

    if (trips.length === 0) {

        emptyState.style.display = "block";
        return;

    }

    emptyState.style.display = "none";

    trips.forEach(item => {

        const trip = item.tripData;

        const card = document.createElement("div");

        card.className = "trip-card";

        card.innerHTML = `

            <img src="${trip.image}" alt="Trip Image">

            <div class="trip-content">

                <h2>${trip.destination}</h2>

                <p>
                    <i class="fa-solid fa-calendar-days"></i>
                    ${trip.startDate} - ${trip.endDate}
                </p>

                <p>
                    <i class="fa-solid fa-users"></i>
                    ${trip.tripType}
                </p>

                <p>
                    <i class="fa-solid fa-wallet"></i>
                    ₹${trip.budget}
                </p>

                <div class="trip-buttons">

                    <button
                        class="view-btn"
                        data-id="${item.id}">
                        View
                    </button>

                    <button
                        class="delete-btn"
                        data-id="${item.id}">
                        Delete
                    </button>

                </div>

            </div>

        `;

        tripsGrid.appendChild(card);

    });

    addButtonEvents();

}

/*=========================================
        SEARCH + FILTER
=========================================*/

function filterTrips() {

    const search =
        searchInput.value.toLowerCase();

    const type =
        filterType.value.toLowerCase();

    const interest =
        filterInterest.value.toLowerCase();

    const filtered = allTrips.filter(item => {

        const trip = item.tripData;

        const matchDestination =
            trip.destination
                .toLowerCase()
                .includes(search);

        const matchType =
            !type ||
            trip.tripType
                .toLowerCase() === type;

        const matchInterest =
            !interest ||
            trip.interests
                .toLowerCase() === interest;

        return (
            matchDestination &&
            matchType &&
            matchInterest
        );

    });

    renderTrips(filtered);

}

searchInput.addEventListener(
    "keyup",
    filterTrips
);

filterType.addEventListener(
    "change",
    filterTrips
);

filterInterest.addEventListener(
    "change",
    filterTrips
);

/*=========================================
        BUTTON EVENTS
=========================================*/

function addButtonEvents() {

    document
        .querySelectorAll(".delete-btn")
        .forEach(button => {

            button.onclick =
                deleteTrip;

        });

    document
        .querySelectorAll(".view-btn")
        .forEach(button => {

            button.onclick =
                viewTrip;

        });

}

/*=========================================
        DELETE
=========================================*/

async function deleteTrip(event) {

    const id =
        event.target.dataset.id;

    const confirmDelete =
        confirm("Delete this trip?");

    if (!confirmDelete)
        return;

    await deleteDoc(
        doc(db, "trips", id)
    );

    loadTrips();

}

/*=========================================
        VIEW
=========================================*/

function viewTrip(event) {

    const id =
        event.target.dataset.id;

    const trip =
        allTrips.find(
            item => item.id === id
        );

    sessionStorage.setItem(
        "tripData",
        JSON.stringify(trip.tripData)
    );

    sessionStorage.setItem(
        "aiTrip",
        JSON.stringify(trip.aiTrip)
    );

    window.location.href =
        "trip-details.html";

}

/*=========================================
        AUTH
=========================================*/

auth.onAuthStateChanged(user => {

    if (user) {

        loadTrips();

    }

});