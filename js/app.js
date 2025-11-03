import { db } from './firebase-config.js';
import { collection, getDocs, doc, getDoc, getDocFromCache } from "https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js";

// Offline indicator functionaliteit
function createOfflineIndicator() {
    const indicator = document.createElement('div');
    indicator.id = 'offline-indicator';
    indicator.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: #ff6b6b;
        color: white;
        text-align: center;
        padding: 8px;
        font-size: 14px;
        z-index: 9999;
        transform: translateY(-100%);
        transition: transform 0.3s ease;
        box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    `;
    indicator.innerHTML = '📡 Offline - Laatst opgehaalde gegevens worden getoond';
    document.body.appendChild(indicator);
    return indicator;
}

function showOfflineIndicator() {
    let indicator = document.getElementById('offline-indicator');
    if (!indicator) {
        indicator = createOfflineIndicator();
    }
    indicator.style.transform = 'translateY(0)';
    console.log('App: Offline modus geactiveerd');
}

function hideOfflineIndicator() {
    const indicator = document.getElementById('offline-indicator');
    if (indicator) {
        indicator.style.transform = 'translateY(-100%)';
        console.log('App: Online modus geactiveerd');
    }
}

// Monitor online/offline status
window.addEventListener('online', hideOfflineIndicator);
window.addEventListener('offline', showOfflineIndicator);

// Check initial status
if (!navigator.onLine) {
    showOfflineIndicator();
}

// Router logic
document.addEventListener('DOMContentLoaded', () => {
    const path = window.location.pathname;

    if (path.includes('wandeltochtenLijst.html')) {
        initWandeltochtenLijst();
    } else if (path.includes('wandeltochtenSpecifiek.html')) {
        initWandeltochtSpecifiek();
    } else if (path.includes('wandeltochtGestart.html')) {
        initWandeltochtGestart();
    } else if (path.includes('wandeltochtInformatie.html')) {
        initWandeltochtInformatie();
    }
});


// --- Logic for wandeltochtenLijst.html ---
function initWandeltochtenLijst() {
    const hikeList = document.querySelector('#hike-list');
    if (!hikeList) return;

    function renderWandeltocht(WandeltochtDoc) {
        let wandeltocht = document.createElement('div');
        wandeltocht.classList.add('hike-card');
        wandeltocht.setAttribute('data-id', WandeltochtDoc.id);

        wandeltocht.innerHTML = `
            <img src="../../img/wandelaars.png" alt="Groep wandelaars" class="hike-image">
            <div class="hike-details">
                <h2>${WandeltochtDoc.data().naam}</h2>
                <div class="rating">${WandeltochtDoc.data().rating}</div>
                <p class="hike-description">${WandeltochtDoc.data().omschrijving}</p>
                <p class="hike-info">
                    <span>${WandeltochtDoc.data().afstand_in_km} km</span>
                    | 
                    <span>${WandeltochtDoc.data().afstand_in_minuten} min</span>
                </p>
            </div>
            <a href="wandeltochtenSpecifiek.html?id=${WandeltochtDoc.id}"><button class="arrow-button">
                <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><line x1='5' y1='12' x2='19' y2='12'></line><polyline points='12 5 19 12 12 19'></polyline></svg>" alt="Ga naar" class="arrow-icon" style="width: 20px; height: 20px; filter: invert(0.2);">
            </button></a>
        `;

        hikeList.appendChild(wandeltocht);
    }

    const wandeltochtenCol = collection(db, 'wandeltochten');
    getDocs(wandeltochtenCol).then((snapshot) => {
        snapshot.forEach(WandeltochtDoc => {
            renderWandeltocht(WandeltochtDoc);
        });
    }).catch((error) => {
        console.log('Firebase error, probeer offline data:', error);
        showOfflineIndicator();
        // Probeer lokale cache of fallback data
        loadOfflineWandeltochten();
    });
}

// Fallback functie voor offline wandeltochten
function loadOfflineWandeltochten() {
    const hikeList = document.querySelector('#hike-list');
    if (!hikeList) return;
    
    // Fallback data voor offline gebruik
    const offlineData = [
        {
            id: 'offline-1',
            data: () => ({
                naam: 'Offline Wandeltocht',
                rating: '⭐⭐⭐⭐',
                omschrijving: 'Offline data - Verbind met internet voor actuele informatie',
                afstand_in_km: '?',
                afstand_in_minuten: '?'
            })
        }
    ];
    
    offlineData.forEach(wandeltochtDoc => {
        const wandeltocht = document.createElement('div');
        wandeltocht.classList.add('hike-card', 'offline-card');
        wandeltocht.setAttribute('data-id', wandeltochtDoc.id);
        
        wandeltocht.innerHTML = `
            <img src="../../img/wandelaars.png" alt="Groep wandelaars" class="hike-image" style="opacity: 0.6;">
            <div class="hike-details">
                <h2>${wandeltochtDoc.data().naam}</h2>
                <div class="rating">${wandeltochtDoc.data().rating}</div>
                <p class="hike-description">${wandeltochtDoc.data().omschrijving}</p>
                <p class="hike-info">
                    <span>${wandeltochtDoc.data().afstand_in_km} km</span>
                    | 
                    <span>${wandeltochtDoc.data().afstand_in_minuten} min</span>
                </p>
            </div>
            <button class="arrow-button" disabled style="opacity: 0.5;">
                <img src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'><line x1='5' y1='12' x2='19' y2='12'></line><polyline points='12 5 19 12 12 19'></polyline></svg>" alt="Offline" class="arrow-icon" style="width: 20px; height: 20px; filter: invert(0.2);">
            </button>
        `;
        
        hikeList.appendChild(wandeltocht);
    });
}

// --- Logic for wandeltochtenSpecifiek.html ---
async function initWandeltochtSpecifiek() {
    const params = new URLSearchParams(window.location.search);
    const hikeId = params.get('id');

    if (hikeId) {
        try {
            const hikeDocRef = doc(db, 'wandeltochten', hikeId);
            const hikeDocSnap = await getDoc(hikeDocRef);

            if (hikeDocSnap.exists()) {
                renderWandeltochtDetails(hikeDocSnap.data());
            } else {
                console.log("Geen document gevonden!");
                loadOfflineWandeltochtDetails(hikeId);
            }
        } catch (error) {
            console.log('Firebase error, probeer offline data:', error);
            showOfflineIndicator();
            loadOfflineWandeltochtDetails(hikeId);
        }
    }
}

// Fallback functie voor offline wandeltocht details
function loadOfflineWandeltochtDetails(hikeId) {
    const offlineData = {
        naam: 'Offline Wandeltocht',
        omschrijving: 'Offline data - Verbind met internet voor actuele informatie',
        afstand_in_km: '?',
        afstand_in_minuten: '?',
        rating: '⭐⭐⭐⭐',
        moeilijkheidsgraad: 'Onbekend',
        locaties: []
    };
    
    renderWandeltochtDetails(offlineData);
}

async function renderWandeltochtDetails(data) {
    const container = document.getElementById('hike-detail-container');
    if (!container) return;

    const locationNames = [];
    if (data.locations) {
        for (const locRef of data.locations) {
            const locSnap = await getDoc(locRef);
            if (locSnap.exists()) {
                locationNames.push(locSnap.data().naam);
            }
        }
    }

    let reviewsHtml = '';
    if (data.reviews) {
        const generateStars = (count) => {
            return '<span>★</span>'.repeat(count);
        };

        for (const reviewRef of data.reviews) {
            const reviewSnap = await getDoc(reviewRef);
            if (reviewSnap.exists()) {
                const reviewData = reviewSnap.data();
                const reviewDate = reviewData.datum.toDate().toLocaleDateString('nl-NL');
                
                reviewsHtml += `
                <div class="review-card">
                    <div class="review-header">
                        <span class="reviewer-name">${reviewData.naam}</span>
                        <span class="review-date">${reviewDate}</span>
                    </div>
                    <div class="rating">
                        ${generateStars(reviewData.sterren)}
                    </div>
                    <p class="review-text">${reviewData.beschrijving}</p>
                </div>
                `;
            }
        }
    }

    container.innerHTML = `
        <div class="header">
            <h1 data-translate="walkingTours.tourName">${data.naam}</h1>
            <a href="../profiel.html"><div class="profile-pic">
                <i class="fa-regular fa-circle-user" style="color: #ffffff;"></i>
            </div></a>
        </div>

        <img src="img/kaart.png" alt="Kaart van de wandeltocht" class="map-image">
        
        <a href="wandeltochtGestart.html?id=${new URLSearchParams(window.location.search).get('id')}"><button class="start-button">Start wandeltocht</button></a>

        <div class="section">
            <h2 class="section-title" data-translate="walkingTours.description">Beschrijving</h2>
            <div class="section-content">
                <p class="description-text">${data.omschrijving}</p>
                <p class="route-info">${locationNames.join(' | ')}</p>
            </div>
        </div>

        <div class="section">
            <h2 class="section-title" data-translate="walkingTours.data">Gegevens</h2>
            <div class="stats-grid">
                <div class="stat-card">
                    <h2>${data.afstand_in_km}</h2>
                    <p data-translate="walkingTours.kilometer">Kilometer</p>
                </div>
                <div class="stat-card">
                    <h2>${data.afstand_in_minuten}</h2>
                    <p><span data-translate="walkingTours.minutes">Minuten</span></p>
                </div>
                <div class="stat-card">
                    <h2>${data.aantal_kcal}</h2>
                    <p>Kcal</p>
                </div>
            </div>
        </div>
        
        <div class="section">
            <h2 class="section-title" data-translate="walkingTours.reviews">Reviews</h2>
            <div class="rating">${data.rating}</div>
            ${reviewsHtml}
        </div>
    `;
}

// --- Logic for wandeltochtGestart.html ---
async function initWandeltochtGestart() {
    const params = new URLSearchParams(window.location.search);
    const hikeId = params.get('id');

    if (hikeId) {
        const hikeDocRef = doc(db, 'wandeltochten', hikeId);
        const hikeDocSnap = await getDoc(hikeDocRef);

        if (hikeDocSnap.exists()) {
            renderRouteSteps(hikeDocSnap.data());
        } else {
            console.log("No such document!");
        }
    }
}

async function renderRouteSteps(data) {
    const container = document.getElementById('route-steps-container');
    if (!container) return;

    let stepsHtml = `
        <div class="header">
            <h1 data-translate="walkingTours.tourName">${data.naam}</h1>
            <a href="../profiel.html"><div class="profile-pic">
                <i class="fa-regular fa-circle-user" style="color: #ffffff;"></i>
            </div></a>
        </div>
        <img src="img/kaart.png" alt="Kaart van de wandeltocht" class="map-image">
        <h2 class="section-title" data-translate="walkingTours.routeDescription">Routebeschrijving</h2>
    `;

    if (data.locations) {
        let stopCounter = 1;
        for (const locRef of data.locations) {
            const locSnap = await getDoc(locRef);
            if (locSnap.exists()) {
                const locData = locSnap.data();
                const lat = locData.coordinaten.latitude;
                const lng = locData.coordinaten.longitude;
                const mapsLink = `https://www.google.com/maps/place/${lat},${lng}`;
                const infoLink = `wandeltochtInformatie.html?id=${locSnap.id}`;

                stepsHtml += `
                <div class="route-step">
                    <span class="route-bullet">•</span>
                    <div class="step-details">
                        <h3><span data-translate="walkingTours.stop">Stop</span> ${stopCounter}: ${locData.naam}</h3>
                        <p data-translate="walkingTours.useButton">Gebruik bij aankomst onderstaande knop voor info, of klik op de push notification</p>
                        <div class="button-group">
                            <a href="${mapsLink}" target="_blank"><button class="step-button" data-translate="walkingTours.route">Route</button></a>
                            <a href="${infoLink}"><button class="step-button" data-translate="walkingTours.information">Informatie</button></a>
                        </div>
                    </div>
                </div>
                `;
                stopCounter++;
            }
        }
    }

    stepsHtml += `<button class="end-button" data-translate="walkingTours.endTour">Beëindig wandeltocht</button>`;
    container.innerHTML = stepsHtml;
}

// Proximity notificaties verwijderd conform vereiste: enkel globale toggle en meldingen tijdens app‑gebruik

// --- Logic for wandeltochtInformatie.html ---
async function initWandeltochtInformatie() {
    const params = new URLSearchParams(window.location.search);
    const locationId = params.get('id');

    if (locationId) {
        const locDocRef = doc(db, 'locations', locationId);
        const locDocSnap = await getDoc(locDocRef);

        if (locDocSnap.exists()) {
            renderLocationInfo(locDocSnap.data());
        } else {
            console.log("No such document!");
        }
    }
}

async function renderLocationInfo(data) {
    const container = document.getElementById('location-info-container');
    if (!container) return;

    let photosHtml = '';
    let mainImage = 'img/foto.png'; // Default image

    if (data.fotos && data.fotos.length > 0) {
        const photoPromises = data.fotos.map(photoRef => getDoc(photoRef));
        const photoSnaps = await Promise.all(photoPromises);
        
        const photoPaths = photoSnaps
            .map(snap => snap.exists() ? snap.data().file_path : null)
            .filter(path => path);

        if (photoPaths.length > 0) {
            mainImage = photoPaths[0];
            photosHtml = photoPaths.map(path => `<img src="${path}" alt="${data.naam}" class="photo-item">`).join('');
        }
    }

    container.innerHTML = `
        <div class="header">
            <h1 data-translate="walkingTours.tourName">${data.naam}</h1>
            <a href="../profiel.html"><div class="profile-pic">
                <i class="fa-regular fa-circle-user" style="color: #ffffff;"></i>
            </div></a>
        </div>

        <img src="${mainImage}" alt="${data.naam}" class="main-image">
        
        <div class="section">
            <h2 class="section-title" data-translate="walkingTours.about">Over</h2>
            <div class="section-content">
                <p class="description-text">${data.beschrijving}</p>
            </div>
        </div>

        <div class="section">
            <h2 class="section-title" data-translate="walkingTours.photos">Foto's</h2>
            <div class="photo-list">
                ${photosHtml}
            </div>
        </div>
    `;
}
