import { auth, db } from "./firebase-config.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

export async function saveTripToFirestore(tripData, aiTrip) {

    if (!auth.currentUser) {
        throw new Error("Please login first.");
    }

    const docRef = await addDoc(
        collection(db, "trips"),
        {
            uid: auth.currentUser.uid,
            tripData,
            aiTrip,
            createdAt: serverTimestamp()
        }
    );

    return docRef.id;
}