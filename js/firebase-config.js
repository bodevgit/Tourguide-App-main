// Firebase Configuration (v12 unified)
import { initializeApp } from 'https://www.gstatic.com/firebasejs/12.3.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/12.3.0/firebase-auth.js';
import { getFirestore } from 'https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js';

export const firebaseConfig = {
    apiKey: "AIzaSyCfjUM14mqiiz-9jQF5YLHb8kshpT-L-nE",
    authDomain: "tourguideapp-fc322.firebaseapp.com",
    projectId: "tourguideapp-fc322",
    storageBucket: "tourguideapp-fc322.firebasestorage.app",
    messagingSenderId: "216541270859",
    appId: "1:216541270859:web:ee30d05f820da9268bcece"
};

// Initialize Firebase once and export services
let app;
let auth;
let db;

try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    
} catch (error) {
    console.error('❌ Firebase initialization error:', error);
    throw error;
}

// Export Firebase services
export { app, auth, db };

// Instructies voor het instellen van Firebase:
// 1. Ga naar https://console.firebase.google.com/
// 2. Maak een nieuw project aan of selecteer een bestaand project
// 3. Ga naar Project Settings > General > Your apps
// 4. Klik op "Add app" en selecteer "Web"
// 5. Registreer je app met een naam (bijv. "Tourguide App")
// 6. Kopieer de config waarden en vervang de waarden hierboven
// 7. Ga naar Authentication > Sign-in method
// 8. Schakel "Email/Password" in
// 9. Ga naar Firestore Database en maak een database aan
// 10. Stel de security rules in voor je database

/*
Voorbeeld Firestore Security Rules:
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users kunnen alleen hun eigen gegevens lezen/schrijven
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Andere collecties kunnen hier worden toegevoegd
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
*/