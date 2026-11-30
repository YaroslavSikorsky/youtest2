<template>
  <div class="note-create-card">
    <form @submit.prevent="submit">
      <input
          v-model="title"
          type="text"
          class="input note-title-input"
          placeholder="Введите название..."
          maxlength="50"
      />
      <textarea
          v-model="text"
          class="input note-textarea"
          placeholder="Введите заметку..."
          maxlength="255"
      ></textarea>
      <div class="field-counter">{{ text.length }}/255</div>
      <div class="type-chips" role="group" aria-label="Тип заметки">
        <button
            v-for="t in types"
            :key="t"
            type="button"
            class="type-chip"
            :class="{ 'type-chip--active': type === t }"
            :aria-pressed="type === t"
            @click="type = t"
        >
          {{ typeLabel(t) }}
        </button>
      </div>
      <button class="btn btn--primary" type="submit">Добавить</button>
    </form>
  </div>
</template>

<script>
import { showToast } from "@/composables/toast";
import { typeLabel } from "@/utils/labels";

export default {
  name: "AddNote",
  props: {
    userId: { type: String, required: true },
    noteType: { type: String, required: false },
    types: { type: Array, default: () => [] },
  },
  emits: ["added"],
  data() {
    return {
      title: "",
      text: "",
      type: this.noteType || "TODO",
    };
  },
  watch: {
    noteType(value) {
      if (value) this.type = value;
    },
  },
  methods: {
    typeLabel,

    async submit() {
      if (!this.title.trim()) {
        showToast("Введите заголовок заметки", "error");
        return;
      }
      if (!this.text.trim()) {
        showToast("Введите текст заметки", "error");
        return;
      }
      if (!this.userId) {
        showToast("Пользователь не найден", "error");
        return;
      }
      if (!this.type) {
        showToast("Выберите тип заметки", "error");
        return;
      }

      const payload = {
        title: this.title.trim(),
        text: this.text.trim(),
        type: this.type,
        userId: this.userId,
      };

      this.$emit("added", payload);
      this.title = "";
      this.text = "";
    },
  },
};
</script>

<style scoped>
.note-create-card {}

.field-counter {
  margin-top: 6px;
  text-align: right;
  font-size: 12px;
  color: var(--ui-text-muted);
  font-variant-numeric: tabular-nums;
}

.type-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 12px 0 16px;
}

.type-chip {
  padding: 7px 13px;
  border-radius: 999px;
  border: 1px solid var(--ui-border-strong);
  background: var(--ui-surface);
  color: var(--ui-text);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s var(--ui-ease), color 0.2s var(--ui-ease), border-color 0.2s var(--ui-ease);
}

.type-chip:hover {
  border-color: var(--ui-text-muted);
}

.type-chip--active {
  background: var(--ui-primary);
  border-color: var(--ui-primary);
  color: #fff;
}

.note-title-input {
  width: 100%;
  margin-bottom: 8px;
}

/* textarea теперь использует стили UI-kit */
.note-textarea {
  width: 100%;
  min-height: 96px;
  border-radius: var(--ui-radius-md);
  padding: 13px 15px;
  border: 1px solid var(--ui-border-strong);
  background: var(--ui-surface);
  font-family: var(--ui-font);
  font-size: 15px;
  line-height: 1.55;
  color: var(--ui-text);
  resize: vertical;
  outline: none;
  transition: border-color 0.2s var(--ui-ease), box-shadow 0.2s var(--ui-ease);
}

.note-textarea:focus {
  border-color: var(--ui-accent);
  box-shadow: 0 0 0 4px var(--ui-accent-soft);
}
</style>





