// ---- Configuration ----
// Replace with your deployed Google Apps Script Web App URL (see README.md).
const APPS_SCRIPT_URL = 'PASTE_YOUR_APPS_SCRIPT_WEB_APP_URL_HERE';

const EVENT = {
  title: 'Βάπτιση Αλέξανδρου',
  // 2026-09-12 17:00–19:00 Europe/Athens (EEST, UTC+3 in September)
  startUTC: '20260912T140000Z',
  endUTC: '20260912T160000Z',
  location: 'Ι.Μ. Αγίας Αναστασίας της Φαρμακολύτριας, Βασιλικά',
  mapsUrl: 'https://maps.app.goo.gl/jyiU931hHWrzov1n8',
  description: 'Θα ακολουθήσει δεξίωση στο εστιατόριο «Αναστασίτικο» στο χώρο της Ι.Μ.'
};

// ---- Add to calendar ----
function escapeICSText(text) {
  return String(text)
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\n/g, '\\n');
}

function buildICS() {
  const description = `${EVENT.description} ${EVENT.mapsUrl}`;
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Baptism Invitation//EL',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:baptism-alexandros-${Date.now()}@invitation`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
    `DTSTART:${EVENT.startUTC}`,
    `DTEND:${EVENT.endUTC}`,
    `SUMMARY:${escapeICSText(EVENT.title)}`,
    `LOCATION:${escapeICSText(EVENT.location)}`,
    `DESCRIPTION:${escapeICSText(description)}`,
    `URL:${EVENT.mapsUrl}`,
    'END:VEVENT',
    'END:VCALENDAR'
  ];
  return lines.join('\r\n');
}

function downloadICS() {
  const icsContent = buildICS();
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = 'Vaptisi-Alexandrou.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

document.getElementById('calendarBtn').addEventListener('click', downloadICS);

// ---- RSVP toggle ----
const rsvpToggleBtn = document.getElementById('rsvpToggleBtn');
const rsvpSection = document.getElementById('rsvpSection');

rsvpToggleBtn.addEventListener('click', () => {
  const isHidden = rsvpSection.hasAttribute('hidden');
  if (isHidden) {
    rsvpSection.removeAttribute('hidden');
    rsvpSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  } else {
    rsvpSection.setAttribute('hidden', '');
  }
});

// ---- RSVP form submission ----
const rsvpForm = document.getElementById('rsvpForm');
const submitBtn = document.getElementById('submitBtn');
const thankYou = document.getElementById('thankYou');
const formError = document.getElementById('formError');

rsvpForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!rsvpForm.checkValidity()) {
    rsvpForm.reportValidity();
    return;
  }

  formError.hidden = true;
  submitBtn.disabled = true;
  submitBtn.classList.add('loading');

  const firstName = document.getElementById('firstName').value.trim();
  const lastName = document.getElementById('lastName').value.trim();
  const guests = document.getElementById('guests').value;

  const body = new URLSearchParams({ firstName, lastName, guests });

  try {
    await fetch(APPS_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      body
    });

    // With no-cors we can't read the response, so optimistically
    // treat a resolved fetch (no network error) as success.
    rsvpForm.hidden = true;
    thankYou.hidden = false;
  } catch (err) {
    formError.hidden = false;
    submitBtn.disabled = false;
    submitBtn.classList.remove('loading');
  }
});
