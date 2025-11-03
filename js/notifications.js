import { auth, db } from './firebase-config.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/12.3.0/firebase-auth.js';
import { doc, setDoc, getDoc } from 'https://www.gstatic.com/firebasejs/12.3.0/firebase-firestore.js';

const notificationsEnabledEl = document.getElementById('notificationsEnabled');
const permissionStatusEl = document.getElementById('permissionStatus');
const testNotificationBtn = document.getElementById('testNotification');
const notifMessage = document.getElementById('notifMessage');

const SETTINGS_KEY = 'notificationSettings';

function showMessage(msg, isError=false) {
  notifMessage.textContent = msg;
  notifMessage.style.color = isError ? '#d9534f' : '#2d8a34';
}

function loadLocalSettings() {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
}

function saveLocalSettings(settings) {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
}

async function saveRemoteSettings(uid, settings) {
  try {
    await setDoc(doc(db, 'users', uid), { notificationSettings: settings }, { merge: true });
  } catch (e) {
    console.warn('Kon remote settings niet opslaan:', e);
  }
}

async function loadRemoteSettings(uid) {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      const data = snap.data();
      return data.notificationSettings || null;
    }
  } catch (e) {
    console.warn('Kon remote settings niet laden:', e);
  }
  return null;
}

function updatePermissionStatus() {
  const status = Notification.permission;
  permissionStatusEl.textContent = status === 'granted' ? 'Toegestaan' : status === 'denied' ? 'Geweigerd' : 'Niet gevraagd';
}

async function ensurePermission() {
  updatePermissionStatus();
  if (Notification.permission === 'granted') return true;
  try {
    const result = await Notification.requestPermission();
    updatePermissionStatus();
    return result === 'granted';
  } catch (e) {
    updatePermissionStatus();
    return false;
  }
}

function getSettingsFromUI() {
  return { enabled: !!notificationsEnabledEl.checked };
}

function applySettingsToUI(settings) {
  notificationsEnabledEl.checked = !!settings.enabled;
}

async function showTestNotification() {
  if (Notification.permission !== 'granted') {
    showMessage('Sta eerst meldingen toe.', true);
    return;
  }
  try {
    const reg = await navigator.serviceWorker.ready;
    await reg.showNotification('Testmelding', {
      body: 'Dit is een voorbeeld notificatie',
      icon: 'icons/icon-192x192.png',
      badge: 'icons/icon-192x192.png'
    });
    showMessage('Testmelding verzonden');
  } catch (e) {
    console.error(e);
    showMessage('Kon geen melding tonen.', true);
  }
}

async function init() {
  updatePermissionStatus();
  let settings = loadLocalSettings() || { enabled: false };

  // Als user ingelogd is, remote settings inladen
  let currentUid = null;
  onAuthStateChanged(auth, async (user) => {
    if (user) {
      currentUid = user.uid;
      const remote = await loadRemoteSettings(user.uid);
      if (remote) settings = remote;
      applySettingsToUI(settings);
      saveLocalSettings(settings);
    } else {
      currentUid = null;
      applySettingsToUI(settings);
    }
  });

  // Toggle events
  notificationsEnabledEl.addEventListener('change', async () => {
    const allow = notificationsEnabledEl.checked;
    if (allow) {
      const granted = await ensurePermission();
      if (!granted) notificationsEnabledEl.checked = false;
    }
    const s = getSettingsFromUI();
    saveLocalSettings(s);
    if (currentUid) await saveRemoteSettings(currentUid, s);
  });

  // geen extra toggles meer

  testNotificationBtn.addEventListener('click', showTestNotification);
}

init();
  // Exposeer globale status zodat app-pagina's dit kunnen checken
  window.NOTIFICATIONS_ENABLED = !!notificationsEnabledEl.checked;
  notificationsEnabledEl.addEventListener('change', () => {
    window.NOTIFICATIONS_ENABLED = !!notificationsEnabledEl.checked;
  });