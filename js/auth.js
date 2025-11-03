// Nieuwe Auth implementatie als ES-module met centrale Firebase config
import { auth, db } from './firebase-config.js';
import { 
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    updateProfile
} from 'https://www.gstatic.com/firebasejs/12.3.0/firebase-auth.js';
import {
    doc,
    setDoc,
    getDoc
} from 'https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js';

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    if (loginForm) setupLoginForm();
    if (registerForm) setupRegisterForm();
});

// Helper voor navigatie met ondersteuning voor GitHub Pages base pad, dynamisch afgeleid
function getBasePrefix() {
    const isGithubPages = location.hostname.endsWith('github.io');
    if (!isGithubPages) return '/';
    const firstSegment = location.pathname.split('/').filter(Boolean)[0];
    return `/${firstSegment}/`;
}

function navigateTo(path) {
    const base = getBasePrefix();
    const normalized = path.startsWith('/') ? path.slice(1) : path;
    window.location.href = base + normalized;
}

// Exporteer globale logout voor bestaande UI-knoppen
window.logout = async function() {
    try {
        await signOut(auth);
        console.log('Gebruiker uitgelogd');
        navigateTo('pages/login.html');
    } catch (error) {
        console.error('Logout error:', error);
    }
};

function showError(element, message) {
    element.textContent = message;
    element.style.display = 'block';
}

function showSuccess(element, message) {
    element.textContent = message;
    element.style.display = 'block';
}

function hideMessage(element) {
    element.style.display = 'none';
}

function getErrorMessage(errorCode) {
    const errorMessages = {
        'auth/user-not-found': 'Geen gebruiker gevonden met dit emailadres',
        'auth/wrong-password': 'Onjuist wachtwoord',
        'auth/email-already-in-use': 'Dit emailadres is al in gebruik',
        'auth/weak-password': 'Wachtwoord is te zwak',
        'auth/invalid-email': 'Ongeldig emailadres',
        'auth/user-disabled': 'Dit account is uitgeschakeld',
        'auth/too-many-requests': 'Te veel pogingen. Probeer het later opnieuw',
        'auth/network-request-failed': 'Netwerkfout. Controleer je internetverbinding',
        'auth/operation-not-allowed': 'Deze operatie is niet toegestaan',
        'auth/invalid-credential': 'Ongeldige inloggegevens',
        'permission-denied': 'Geen toegang tot database. Controleer de security rules',
        'unavailable': 'Database tijdelijk niet beschikbaar'
    };

    return errorMessages[errorCode] || `Onbekende fout: ${errorCode}`;
}

function setupLoginForm() {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('errorMessage');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const submitBtn = loginForm.querySelector('button[type="submit"]');

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading"></span>Inloggen...';
        hideMessage(errorMessage);

        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            console.log('Gebruiker ingelogd:', user.email);

            await setDoc(doc(db, 'users', user.uid), { lastLogin: new Date() }, { merge: true });

            navigateTo('pages/index.html');

        } catch (error) {
            console.error('Login error:', error);
            showError(errorMessage, getErrorMessage(error.code));
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Login';
        }
    });
}

function setupRegisterForm() {
    const registerForm = document.getElementById('registerForm');
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const name = document.getElementById('name').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        const submitBtn = registerForm.querySelector('button[type="submit"]');

        if (password !== confirmPassword) {
            showError(errorMessage, 'Wachtwoorden komen niet overeen');
            return;
        }

        if (password.length < 6) {
            showError(errorMessage, 'Wachtwoord moet minimaal 6 karakters lang zijn');
            return;
        }

        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="loading"></span>Registreren...';
        hideMessage(errorMessage);
        hideMessage(successMessage);

        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            await updateProfile(user, { displayName: name });

            const userData = {
                name,
                email,
                createdAt: new Date(),
                lastLogin: new Date()
            };

            await setDoc(doc(db, 'users', user.uid), userData);

            showSuccess(successMessage, 'Account succesvol aangemaakt! Je wordt doorgestuurd...');

            setTimeout(() => {
                navigateTo('pages/index.html');
            }, 1500);

        } catch (error) {
            console.error('Registration error:', error);
            const errorMsg = error.code ? getErrorMessage(error.code) : (error.message || 'Er is een onbekende fout opgetreden');
            showError(errorMessage, errorMsg);
        } finally {
            submitBtn.disabled = false;
            submitBtn.innerHTML = 'Registreren';
        }
    });
}