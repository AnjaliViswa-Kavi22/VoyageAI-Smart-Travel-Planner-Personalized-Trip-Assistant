/*=========================================
        VOYAGEAI PROFILE PAGE
=========================================*/
import { auth } from "../firebase/firebase-config.js";

import {
    onAuthStateChanged,
    signOut
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-auth.js";

import {
    getFirestore,
    doc,
    getDoc,
    setDoc
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

import {
    collection,
    query,
    where,
    getDocs
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";
/*=========================================
        ELEMENTS
=========================================*/
const db = getFirestore();
const userName = document.getElementById("userName");
const email = document.getElementById("email");
const phone = document.getElementById("phone");
const locationInput = document.getElementById("location");

const joinedDate = document.getElementById("joinedDate");
const lastLogin = document.getElementById("lastLogin");

const editBtn = document.getElementById("editBtn");
const saveBtn = document.getElementById("saveBtn");
const logoutBtn = document.getElementById("logoutBtn");

const profileImage = document.getElementById("profileImage");
const changePhoto = document.querySelector(".change-photo");
const totalTrips = document.getElementById("totalTrips");

const savedTrips = document.getElementById("savedTrips");
const emailToggle = document.getElementById("emailNotificationToggle");
const countriesVisited = document.getElementById("countriesVisited");

const favoriteDestination =
document.getElementById("favoriteDestination");

/*=========================================
        AUTH STATE
=========================================*/

let currentUser = null;

/*=========================================
        LOAD FIREBASE USER
=========================================*/

onAuthStateChanged(auth, (user) => {

    if (!user) {

        window.location.href = "login.html";
        return;
    }

    currentUser = user;

    userName.textContent =
        user.displayName || "VoyageAI User";

    email.value = user.email || "";

    // if (user.photoURL) {
    //     profileImage.src = user.photoURL;
    // }

    if (user.metadata.creationTime) {

        joinedDate.value =
            new Date(user.metadata.creationTime)
            .toLocaleDateString("en-IN", {

                day: "numeric",
                month: "long",
                year: "numeric"

            });

    }

    if (user.metadata.lastSignInTime) {

        lastLogin.value =
            new Date(user.metadata.lastSignInTime)
            .toLocaleString("en-IN");

    }

    loadSavedProfile();
    loadProfileStats();

});
/*=========================================
        LOAD PROFILE STATS
=========================================*/

async function loadProfileStats() {

    if (!currentUser) return;

    try {

        const q = query(
            collection(db, "trips"),
            where("uid", "==", currentUser.uid)
        );

        const snapshot = await getDocs(q);

        let total = 0;
        let countries = new Set();
        let favorite = "None";

        total = snapshot.size;

        const destinationCount = {};

        snapshot.forEach((doc) => {

            const trip = doc.data().tripData;

            if (!trip) return;

            const destination = trip.destination;

            if (destination) {

                countries.add(destination);

                destinationCount[destination] =
                    (destinationCount[destination] || 0) + 1;

            }

        });

        // Find favorite destination
        let max = 0;

        for (const destination in destinationCount) {

            if (destinationCount[destination] > max) {

                max = destinationCount[destination];
                favorite = destination;

            }

        }

        totalTrips.textContent = total;
        savedTrips.textContent = total;
        countriesVisited.textContent = countries.size;
        favoriteDestination.textContent = favorite;

    }

    catch (error) {

        console.error("Profile Stats Error:", error);

    }

}
/*=========================================
        LOAD LOCAL PROFILE
=========================================*/

/*=========================================
        LOAD USER PROFILE
=========================================*/

async function loadSavedProfile() {

    if (!currentUser) return;

    try {

        const docRef = doc(db, "users", currentUser.uid);
        const docSnap = await getDoc(docRef);

        if (!docSnap.exists()) return;

        const profile = docSnap.data();

        // Load profile details
        phone.value = profile.phone || "";
        locationInput.value = profile.location || "";

        if (emailToggle) {
            emailToggle.checked = profile.emailNotifications ?? true;
        }

        favoriteDestination.textContent =
            profile.favoriteDestination || "None";

        // Load profile image
        if (profile.image && profile.image.trim() !== "") {

            profileImage.onload = () => {
                profileImage.style.opacity = "1";
            };

            profileImage.src = profile.image;

        } else if (currentUser.photoURL) {

            profileImage.onload = () => {
                profileImage.style.opacity = "1";
            };

            profileImage.src = currentUser.photoURL;

        } else {

            profileImage.style.opacity = "1";

        }

    } catch (error) {

        console.error("Error loading profile:", error);

    }

}
/*=========================================
        DEFAULT READ ONLY
=========================================*/

function disableEditing() {

    phone.readOnly = true;
    locationInput.readOnly = true;

    // phone.style.backgroundColor = "#f5f5f5";
    // locationInput.style.backgroundColor = "#f5f5f5";

}

function enableEditing() {

    phone.readOnly = false;
    locationInput.readOnly = false;

    // phone.style.backgroundColor = "#ffffff";
    // locationInput.style.backgroundColor = "#ffffff";

    phone.focus();

}

disableEditing();

/*=========================================
        EDIT PROFILE
=========================================*/

editBtn.addEventListener("click", () => {

    enableEditing();

});

/*=========================================
        SAVE PROFILE
=========================================*/
saveBtn.addEventListener("click", async () => {

    console.log("Current User:", currentUser);

    try {

        const profile = {

            name: userName.textContent,

            email: email.value,

            phone: phone.value,

            location: locationInput.value,

            image: profileImage.src

        };

        console.log("Profile Data:", profile);

        await setDoc(
            doc(db, "users", currentUser.uid),
            profile,
            { merge: true }
        );

        console.log("Saved Successfully!");

const status = document.getElementById("profileStatus");

status.textContent = "✅ Profile updated successfully!";
status.className = "profile-status success";
status.style.display = "block";

setTimeout(() => {

    status.style.display = "none";

}, 3000);

    }

    catch (error) {

        console.error("Firestore Error:", error);
        console.error("Error Code:", error.code);
        console.error("Error Message:", error.message);

        const status = document.getElementById("profileStatus");

status.textContent = "❌ " + error.message;
status.className = "profile-status error";
status.style.display = "block";

setTimeout(() => {

    status.style.display = "none";

}, 3000);

    }

});
/*=========================================
        CHANGE PHOTO
=========================================*/

changePhoto.addEventListener("click", () => {

    const fileInput = document.createElement("input");

    fileInput.type = "file";

    fileInput.accept = "image/*";

    fileInput.click();

    fileInput.onchange = function () {

        const file = this.files[0];

        if (!file) return;

        const reader = new FileReader();

        reader.onload = function (e) {

            profileImage.src = e.target.result;

        };

        reader.readAsDataURL(file);

    };

});

/*=========================================
        FIREBASE LOGOUT
=========================================*/

/*=========================================
        FIREBASE LOGOUT
=========================================*/

logoutBtn.addEventListener("click", async () => {

    try {

        await signOut(auth);

        window.location.href = "login.html";

    }

    catch (error) {

        console.error(error);

    }

});
const locationToggle = document.getElementById("locationToggle");

locationToggle.addEventListener("change", () => {

    if (locationToggle.checked) {

        getCurrentLocation();

    }

});
function getCurrentLocation() {

    if (!navigator.geolocation) {

        alert("Geolocation is not supported.");

        return;

    }

    navigator.geolocation.getCurrentPosition(

        success,

        error

    );

}
async function success(position) {

    const latitude = position.coords.latitude;
    const longitude = position.coords.longitude;

    try {

        const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`;

        const response = await fetch(url);

        const data = await response.json();

        console.log(data);

        const address = data.address;

        const location = [
            address.city ||
            address.town ||
            address.village ||
            address.county,

            address.state,

            address.country
        ].filter(Boolean).join(", ");

        console.log(location);

        // Update input field
        locationInput.value = location;

    } catch (err) {

        console.error(err);

    }

}
function error(err) {

    alert("Unable to get your location.");

    console.log(err);

}
/*=========================================
        LOCATION ACCESS
=========================================*/

// Your location code here...


/*=========================================
        EMAIL NOTIFICATIONS
=========================================*/


emailToggle.addEventListener("change", async () => {

    if (!currentUser) return;

    try {

        await setDoc(
            doc(db, "users", currentUser.uid),
            {
                emailNotifications: emailToggle.checked
            },
            { merge: true }
        );

        console.log("Email notification preference saved.");

    } catch (error) {

        console.error(error);

    }

});