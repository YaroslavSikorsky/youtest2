<template>
  <div class="modal-backdrop" @click.self="$emit('close')">
    <div class="modal-card">

      <!-- HEADER -->
      <header class="modal-header">
        <h2 class="modal-title">{{ localNote.title || typeLabel(localNote.type) }}</h2>
        <div class="modal-actions">
          <button class="btn-icon" @click="toggleEdit" :title="editing ? 'Отменить' : 'Редактировать'" :aria-label="editing ? 'Отменить' : 'Редактировать'">
            <AppIcon :name="editing ? 'x' : 'pencil'" />
          </button>
          <button class="btn-icon btn-danger" @click="remove" title="Удалить" aria-label="Удалить">
            <AppIcon name="trash" />
          </button>
          <button class="btn-icon" @click="$emit('close')" title="Закрыть" aria-label="Закрыть">
            <AppIcon name="x" />
          </button>
        </div>
      </header>

      <!-- CONTENT -->
      <div class="modal-content">
        <!-- Редактирование заголовка -->
        <input
            v-if="editing"
            v-model="localNote.title"
            type="text"
            class="edit-input"
            placeholder="Заголовок заметки"
            maxlength="50"
        />

        <!-- Редактирование текста -->
        <textarea
            v-if="editing"
            v-model="localNote.text"
            class="edit-textarea"
            placeholder="Текст заметки"
            maxlength="255"
        ></textarea>

        <!-- Просмотр текста -->
        <p v-else class="modal-text">
          {{ localNote.text }}
        </p>

        <!-- Мета-информация -->
        <div class="modal-meta">
          <!-- Чекбокс "В календарь" -->
          <label class="check" v-if="visibleElements.includes('calendar')">
            <input type="checkbox" v-model="localNote.calendar" @change="onCalendarChange" />
            В календарь
          </label>

          <!-- Выбор даты (только если включен календарь) -->
          <input
              v-if="localNote.calendar && visibleElements.includes('calendarDate')"
              type="date"
              v-model="localNote.calendarDate"
              class="input-date"
          />

          <!-- Чекбокс "Сделано" -->
          <label class="check" v-if="visibleElements.includes('done')">
            <input type="checkbox" v-model="localNote.done" @change="onDoneChange" />
            Сделано
          </label>

          <!-- Общая заметка -->
          <label
              class="check"
              :class="{ 'check--disabled': !hasMembers }"
              :title="hasMembers ? '' : 'Сначала добавьте участника в настройках'"
          >
            <input
                type="checkbox"
                :checked="shared"
                :disabled="!hasMembers"
                @change="onShareChange"
            />
            Общая с пространством «Мы»
          </label>

          <!-- Дата создания -->
          <span class="modal-date">{{ formattedDate }}</span>
        </div>
      </div>

      <!-- FOOTER (кнопки сохранения при редактировании) -->
      <footer v-if="editing" class="modal-footer">
        <button class="btn btn-primary" @click="save" :disabled="saving">
          {{ saving ? 'Сохранение...' : 'Сохранить' }}
        </button>
        <button class="btn btn-ghost" @click="cancel">Отмена</button>
      </footer>

    </div>
  </div>
</template>

<script>
import { updateNote, deleteNote } from "@/api";
import AppIcon from "@/components/AppIcon.vue";
import { typeLabel } from "@/utils/labels";
import { showToast } from "@/composables/toast";
import { scheduleDelete } from "@/composables/pendingDelete";
import { parseLocalDate, todayISODate } from "@/utils/date";
import { spaceState, isNoteShared, toggleNoteShared } from "@/composables/space";

export default {
  name: "NoteDetailsModal",
  components: { AppIcon },
  props: {
    note: {
      type: Object,
      required: true
    }
  },
  emits: ["close", "changed"],

  data() {
    const settings = JSON.parse(localStorage.getItem("settings")) || {};
    const visibleElements = settings.visibleElements || ["done", "calendar", "calendarDate"];

    return {
      editing: false,
      saving: false,
      localNote: {
        ...this.note,
        // Устанавливаем значения по умолчанию, если их нет
        done: this.note.status === 'DONE',
        calendar: this.note.calendar ?? false,
        calendarDate: this.note.calendarDate || todayISODate(),
        status: this.note.status || 'TODO'
      },
      originalNote: null, // для отмены изменений
      visibleElements,
      shared: isNoteShared(this.note.id)
    };
  },

  computed: {
    hasMembers() {
      return spaceState.members.length > 0;
    },

    formattedDate() {
      const date = parseLocalDate(this.localNote.createdAt);
      if (!date) return "Без даты";

      return date.toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "long",
        year: "numeric"
      });
    }
  },

  mounted() {
    document.addEventListener("keydown", this.onKeydown);
  },

  beforeUnmount() {
    document.removeEventListener("keydown", this.onKeydown);
  },

  methods: {
    typeLabel,

    onKeydown(e) {
      if (e.key === "Escape") this.$emit("close");
    },

    toggleEdit() {
      if (this.editing) {
        this.cancel();
      } else {
        // Сохраняем оригинальное состояние для отмены
        this.originalNote = JSON.parse(JSON.stringify(this.localNote));
        this.editing = true;
      }
    },

    onDoneChange() {
      this.localNote.status = this.localNote.done ? 'DONE' : 'TODO';
    },

    onShareChange() {
      const shared = toggleNoteShared(this.localNote.id);
      this.shared = shared;
      showToast(shared ? "Заметка появилась в пространстве «Мы»" : "Заметка убрана из общего пространства");
    },

    onCalendarChange() {
      // Если календарь выключен, очищаем дату
      if (!this.localNote.calendar) {
        this.localNote.calendarDate = null;
      } else {
        // Если включен, но даты нет - ставим текущую
        if (!this.localNote.calendarDate) {
          this.localNote.calendarDate = todayISODate();
        }
      }
    },

    async save() {
      // Валидация
      if (!this.localNote.title?.trim()) {
        showToast("Введите заголовок заметки", "error");
        return;
      }
      if (!this.localNote.text?.trim()) {
        showToast("Введите текст заметки", "error");
        return;
      }

      this.saving = true;

      try {
        // Подготавливаем данные для отправки
        const payload = {
          title: this.localNote.title.trim(),
          text: this.localNote.text.trim(),
          type: this.localNote.type,
          status: this.localNote.status,
          done: this.localNote.status === 'DONE',
          calendar: this.localNote.calendar,
          calendarDate: this.localNote.calendar ? this.localNote.calendarDate : null
        };

        await updateNote(this.localNote.id, payload);

        this.editing = false;
        this.originalNote = null;

        this.$emit("changed");
        showToast("Заметка сохранена", "success");
        this.$emit("close");
      } catch (error) {
        console.error("Ошибка при сохранении заметки:", error);
        showToast("Не удалось сохранить заметку. Попробуйте еще раз.", "error");
      } finally {
        this.saving = false;
      }
    },

    cancel() {
      // Восстанавливаем оригинальное состояние
      if (this.originalNote) {
        this.localNote = JSON.parse(JSON.stringify(this.originalNote));
        this.originalNote = null;
      }
      this.editing = false;
    },

    remove() {
      const id = this.localNote.id;
      scheduleDelete(id, async () => {
        await deleteNote(id);
        this.$emit("changed");
      });
      this.$emit("close");
    }
  }
};
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(14, 15, 18, 0.45);
  backdrop-filter: blur(6px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.modal-card {
  background: var(--ui-surface);
  border-radius: var(--ui-radius-lg);
  padding: 26px 28px;
  width: 100%;
  max-width: 580px;
  max-height: 85vh;
  overflow-y: auto;
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  gap: 20px;
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* HEADER */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}

.modal-title {
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ui-text);
  margin: 0;
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.modal-actions {
  display: flex;
  gap: 8px;
}

.btn-icon {
  background: transparent;
  border: none;
  font-size: 18px;
  cursor: pointer;
  padding: 6px 10px;
  border-radius: var(--ui-radius-sm);
  transition: background-color 0.2s var(--ui-ease), color 0.2s var(--ui-ease);
  color: var(--ui-text);
}

.btn-icon:hover {
  background: var(--ui-hover);
}

.btn-icon.btn-danger {
  color: #d64545;
}

.btn-icon.btn-danger:hover {
  background: rgba(214, 69, 69, 0.08);
}

/* CONTENT */
.modal-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.edit-input {
  width: 100%;
  padding: 12px 14px;
  border-radius: var(--ui-radius-md);
  border: 1px solid var(--ui-border-strong);
  font-size: 18px;
  font-weight: 600;
  color: var(--ui-text);
  background: var(--ui-surface);
  transition: border-color 0.2s var(--ui-ease), box-shadow 0.2s var(--ui-ease);
}

.edit-input:focus {
  outline: none;
  border-color: var(--ui-accent);
  box-shadow: 0 0 0 4px var(--ui-accent-soft);
}

.modal-text {
  font-size: 16px;
  line-height: 1.6;
  color: var(--ui-text);
  white-space: pre-wrap;
  word-wrap: break-word;
  margin: 0;
}

.edit-textarea {
  width: 100%;
  min-height: 150px;
  padding: 12px 14px;
  border-radius: var(--ui-radius-md);
  border: 1px solid var(--ui-border-strong);
  font-size: 16px;
  line-height: 1.6;
  resize: vertical;
  font-family: inherit;
  background: var(--ui-surface);
  color: var(--ui-text);
  transition: border-color 0.2s var(--ui-ease), box-shadow 0.2s var(--ui-ease);
}

.edit-textarea:focus {
  outline: none;
  border-color: var(--ui-accent);
  box-shadow: 0 0 0 4px var(--ui-accent-soft);
}

.modal-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 14px;
  padding-top: 8px;
  font-size: 14px;
  color: var(--ui-text-muted);
  align-items: center;
  border-top: 1px solid var(--ui-border);
}

.check {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  user-select: none;
  padding: 6px 10px;
  border-radius: 6px;
  transition: background 0.2s;
}

.check:hover {
  background: var(--ui-hover);
}

.check--disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.check--disabled:hover {
  background: transparent;
}

.check input[type="checkbox"] {
  cursor: pointer;
  width: 18px;
  height: 18px;
}

.check--disabled input[type="checkbox"] {
  cursor: not-allowed;
}

.input-date {
  padding: 6px 10px;
  border-radius: 6px;
  border: 1px solid var(--ui-border);
  font-size: 14px;
  background: var(--ui-bg);
  color: var(--ui-text);
  cursor: pointer;
  transition: border-color 0.2s;
}

.input-date:focus {
  outline: none;
  border-color: var(--ui-primary);
}

/* DATE */
.modal-date {
  margin-left: auto;
  font-size: 13px;
  color: var(--ui-text-muted);
  font-style: italic;
}

/* FOOTER */
.modal-footer {
  display: flex;
  gap: 10px;
  justify-content: flex-end;
  padding-top: 8px;
  border-top: 1px solid var(--ui-border);
}

.btn {
  padding: 10px 20px;
  border-radius: var(--ui-radius-md);
  cursor: pointer;
  font-family: inherit;
  font-size: 15px;
  font-weight: 600;
  transition: background-color 0.2s var(--ui-ease), border-color 0.2s var(--ui-ease), transform 0.2s var(--ui-ease), box-shadow 0.2s var(--ui-ease);
  border: none;
}

.btn-primary {
  background: var(--ui-primary);
  color: #fff;
}

.btn-primary:hover:not(:disabled) {
  background: var(--ui-primary-600);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

.btn-primary:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.btn-ghost {
  background: transparent;
  border: 1px solid var(--ui-border-strong);
  color: var(--ui-text);
}

.btn-ghost:hover {
  background: var(--ui-hover);
}

/* MOBILE */
@media (max-width: 640px) {
  .modal-card {
    max-width: calc(100% - 32px);
    padding: 20px;
  }

  .modal-title {
    font-size: 20px;
  }

  .edit-textarea {
    min-height: 120px;
  }
}
</style>