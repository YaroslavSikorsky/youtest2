export const EVENT_CATEGORIES = [
  { value: "birthday", label: "День рождения", color: "#c0808c" },
  { value: "family", label: "Семейная дата", color: "#7e9a7a" },
  { value: "meeting", label: "Встреча", color: "#6f8f9a" },
  { value: "task", label: "Дело", color: "#536c54" }
];

export function categoryOf(value) {
  return EVENT_CATEGORIES.find(c => c.value === value) || EVENT_CATEGORIES[0];
}

function storageKey(userId) {
  return `events:local:${userId}`;
}

export function loadEvents(userId) {
  try {
    return JSON.parse(localStorage.getItem(storageKey(userId))) || [];
  } catch {
    return [];
  }
}

export function saveEvents(userId, events) {
  localStorage.setItem(storageKey(userId), JSON.stringify(events));
}

export function eventOccursOn(event, dateStr) {
  if (event.repeat === "yearly") {
    return event.date.slice(5) === dateStr.slice(5);
  }
  return event.date === dateStr;
}
