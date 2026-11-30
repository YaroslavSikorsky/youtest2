import { reactive } from "vue";

export const toastState = reactive({ items: [] });

let nextId = 1;

export function showToast(message, type = "info", duration = 3500, action = null) {
  const id = nextId++;
  toastState.items.push({ id, message, type, action });
  setTimeout(() => dismissToast(id), duration);
}

export function dismissToast(id) {
  const index = toastState.items.findIndex(t => t.id === id);
  if (index !== -1) toastState.items.splice(index, 1);
}
