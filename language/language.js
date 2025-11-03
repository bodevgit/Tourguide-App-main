// Language translations
const translations = {
    nl: {
        // Common
        title: "TourGuide App",
        settings: "Instellingen",
        greeting: "Hi Mark",
        welcome: "Leuk je weer te zien!",
        account: "Account",
        notifications: "Meldingen",
        map: "Kaart",
        weather: "Weer",
        language: "Taal",
        dutch: "Nederlands",
        english: "English",
        german: "Deutsch",
        
        // Home page
        weatherSection: "Het weer",
        statsSection: "Statistieken",
        kmWalked: "KM Gelopen",
        toursCompleted: "Tochten Gelopen",
        caloriesBurned: "Kcal Verbrand",
        hoursWalked: "Uren Gewandeld",
        
        // Walking tours
        walkingTours: "Wandeltochten",
        toursList: "Tochten Lijst",
        tourInfo: "Tocht Informatie",
         about: "Over",
         photos: "Foto's",
        tourStarted: "Tocht Gestart",
         routeDescription: "Routebeschrijving",
         stop: "Stop",
         useButton: "Gebruik bij aankomst onderstaande knop voor info, of klik op de push notification",
         route: "Route",
         information: "Informatie",
         endTour: "Beëindig wandeltocht",
        specificTour: "Specifieke Tocht",
         startTour: "Start Tocht",
         startWalkingTour: "Start wandeltocht",
         description: "Beschrijving",
         data: "Gegevens",
         kilometer: "Kilometer",
         minutes: "Minuten",
            reviews: "Beoordelingen",
         anonymous: "Anoniempje",
        tourName: "Wandeltochtnaam",
        duration: "1u, 40 Min",
        km: "KM",
        min: "Min",
        
        // Profile
        profile: "Profiel",
        leaderboard: "Leaderbord",
        january: "Januari",
        statistics: "Statistieken",
        routesWalked: "Routes gelopen",
        preferences: "Voorkeuren",
        walkingHistory: "Wandelhistorie",
        history: "Historie",
        
        // Navigation
        home: "Home",
        tours: "Tochten",
        
        // Weather
        rotterdam: "Rotterdam"
    },
    en: {
        // Common
        title: "TourGuide App",
        settings: "Settings",
        greeting: "Hi Mark",
        welcome: "Nice to see you again!",
        account: "Account",
        notifications: "Notifications",
        map: "Map",
        weather: "Weather",
        language: "Language",
        dutch: "Dutch",
        english: "English",
        german: "German",
        
        // Home page
        weatherSection: "The weather",
        statsSection: "Statistics",
        kmWalked: "KM Walked",
        toursCompleted: "Tours Completed",
        caloriesBurned: "Kcal Burned",
        hoursWalked: "Hours Walked",
        
        // Walking tours
        walkingTours: "Walking Tours",
        toursList: "Tours List",
        tourInfo: "Tour Information",
        about: "Über",
        photos: "Fotos",
        tourStarted: "Tour Gestartet",
         routeDescription: "Route Description",
         stop: "Stop",
         useButton: "Use the button below for info upon arrival, or click on the push notification",
         route: "Route",
         information: "Information",
         endTour: "End walking tour",
        specificTour: "Specific Tour",
         startTour: "Start Tour",
         startWalkingTour: "Start walking tour",
         description: "Description",
         data: "Data",
         kilometer: "Kilometer",
         minutes: "Minuten",
            reviews: "Bewertungen",
         anonymous: "Anonymous",
        tourName: "Tour Name",
        description: "Short description | Extra info | And more...",
        duration: "1h, 40 Min",
        km: "KM",
        min: "Min",
        
        // Profile
        profile: "Profile",
        leaderboard: "Leaderboard",
        january: "January",
        statistics: "Statistics",
        routesWalked: "Routes walked",
        preferences: "Preferences",
        walkingHistory: "Walking History",
        history: "History",
        
        // Navigation
        home: "Home",
        tours: "Tours",
        
        // Weather
        rotterdam: "Rotterdam"
    },
    de: {
        // Common
        title: "TourGuide App",
        settings: "Einstellungen",
        greeting: "Hallo Mark",
        welcome: "Schön, dich wiederzusehen!",
        account: "Konto",
        notifications: "Benachrichtigungen",
        map: "Karte",
        weather: "Wetter",
        language: "Sprache",
        dutch: "Niederländisch",
        english: "Englisch",
        german: "Deutsch",
        
        // Home page
        weatherSection: "Das Wetter",
        statsSection: "Statistiken",
        kmWalked: "KM Gelaufen",
        toursCompleted: "Touren Abgeschlossen",
        caloriesBurned: "Kcal Verbrannt",
        hoursWalked: "Stunden Gelaufen",
        
        // Walking tours
        walkingTours: "Wandertouren",
        toursList: "Tourenliste",
        tourInfo: "Tour Information",
        tourStarted: "Tour Gestartet",
         routeDescription: "Routenbeschreibung",
         stop: "Stopp",
         useButton: "Verwenden Sie bei der Ankunft die Schaltfläche unten für Informationen oder klicken Sie auf die Push-Benachrichtigung",
         route: "Route",
         information: "Information",
         endTour: "Wandertour beenden",
        specificTour: "Spezifische Tour",
         startTour: "Tour Starten",
         startWalkingTour: "Wandertour starten",
         description: "Beschreibung",
         data: "Daten",
         kilometer: "Kilometer",
         minutes: "Minuten",
         reviews: "Bewertungen",
         anonymous: "Anonym",
        tourName: "Tourname",
        description: "Kurze Beschreibung | Extra Info | Und mehr...",
        duration: "1Std, 40 Min",
        km: "KM",
        min: "Min",
        
        // Profile
        profile: "Profil",
        leaderboard: "Bestenliste",
        january: "Januar",
        statistics: "Statistiken",
        routesWalked: "Routen gelaufen",
        preferences: "Einstellungen",
        walkingHistory: "Wanderhistorie",
        history: "Historie",
        
        // Navigation
        home: "Startseite",
        tours: "Touren",
        
        // Weather
        rotterdam: "Rotterdam"
    }
};

// Language functionality
class LanguageManager {
    constructor() {
        this.currentLanguage = this.getSavedLanguage() || 'nl';
        this.init();
    }

    init() {
        // Set initial language
        this.setLanguage(this.currentLanguage);
        
        // Add event listener for language selector
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) {
            languageSelect.value = this.currentLanguage;
            languageSelect.addEventListener('change', (e) => {
                this.setLanguage(e.target.value);
            });
        }
    }

    setLanguage(lang) {
        if (!translations[lang]) {
            console.error(`Language ${lang} not supported`);
            return;
        }

        this.currentLanguage = lang;
        this.saveLanguage(lang);
        this.updatePageContent(lang);
        this.updateLanguageSelector(lang);
        
        // Update HTML lang attribute
        document.documentElement.lang = lang;
    }

    updatePageContent(lang) {
        const elements = document.querySelectorAll('[data-translate]');
        elements.forEach(element => {
            const key = element.getAttribute('data-translate');
            if (translations[lang][key]) {
                if (element.tagName === 'TITLE') {
                    element.textContent = translations[lang][key];
                } else {
                    element.textContent = translations[lang][key];
                }
            }
        });
    }

    updateLanguageSelector(lang) {
        const languageSelect = document.getElementById('languageSelect');
        if (languageSelect) {
            languageSelect.value = lang;
            
            // Update option texts
            const options = languageSelect.querySelectorAll('option');
            options.forEach(option => {
                const key = option.getAttribute('data-translate');
                if (key && translations[lang][key]) {
                    option.textContent = translations[lang][key];
                }
            });
        }
    }

    saveLanguage(lang) {
        localStorage.setItem('tourguide-language', lang);
    }

    getSavedLanguage() {
        return localStorage.getItem('tourguide-language');
    }

    getCurrentLanguage() {
        return this.currentLanguage;
    }
}

// Initialize language manager when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.languageManager = new LanguageManager();
});

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { LanguageManager, translations };
}