import { reactive } from "vue";
import { showToast } from "@/composables/toast";

export const pendingState = reactive({ ids: [] });

const timers = new Map();

export function isPendingDelete(id) {
  return pendingState.ids.includes(id);
}

export function scheduleDelete(id, run, delay = 5000) {
  pendingState.ids.push(id);

  const timer = setTimeout(async () => {
    timers.delete(id);
    try {
      await run();
    } catch (error) {
      console.error("Ошибка при удалении заметки:", error);
      const index = pendingState.ids.indexOf(id);
      if (index !== -1) pendingState.ids.splice(index, 1);
      showToast("Не удалось удалить заметку. Попробуйте еще раз.", "error");
    }
  }, delay);

  timers.set(id, timer);

  showToast("Заметка удалена", "info", delay, {
    label: "Отменить",
    onClick: () => undoDelete(id)
  });
}

export function undoDelete(id) {
  clearTimeout(timers.get(id));
  timers.delete(id);
  const index = pendingState.ids.indexOf(id);
  if (index !== -1) pendingState.ids.splice(index, 1);
  showToast("Удаление отменено", "success");
}
