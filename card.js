// Shared by every card: RSVP by WhatsApp, "add to calendar" links, countdown.

// Form fields become "Label: value" lines; repeated names (checkboxes) join with commas.
export function rsvpText(title, entries) {
  const answers = new Map();
  for (const [name, value] of entries) {
    const v = String(value).trim();
    if (v) answers.set(name, answers.has(name) ? `${answers.get(name)}, ${v}` : v);
  }
  return [title, ...[...answers].map(([k, v]) => `${k}: ${v}`)].join('\n');
}

export function calendarUrl({ title, start, end, place }) {
  const utc = iso => new Date(iso).toISOString().replace(/[-:]|\.\d{3}/g, '');
  return 'https://calendar.google.com/calendar/render?' + new URLSearchParams({
    action: 'TEMPLATE', text: title, dates: `${utc(start)}/${utc(end)}`, location: place,
  });
}

if (typeof document !== 'undefined') {
  document.querySelectorAll('form[data-rsvp]').forEach(form => form.addEventListener('submit', event => {
    event.preventDefault();
    const text = rsvpText(form.dataset.rsvp, new FormData(form));
    // data-phone is the couple's number in international format, digits only. Empty lets the guest pick a chat.
    window.open(`https://wa.me/${form.dataset.phone || ''}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    form.querySelector('[role=status]').textContent = 'WhatsApp has your reply ready. Press send there.';
  }));

  document.querySelectorAll('a[data-start]').forEach(a => {
    a.href = calendarUrl(a.dataset);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  const day = t => Math.floor((+new Date(t) + 198e5) / 864e5); // calendar day in India (+5:30)
  document.querySelectorAll('[data-countdown]').forEach(el => {
    const days = day(el.dataset.countdown) - day(Date.now());
    if (days > 0) el.textContent = days;
    else el.closest('[data-countdown-box]').hidden = true;
  });
}
