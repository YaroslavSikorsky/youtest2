<template>
  <form class="event-form" @submit.prevent="submit">
    <div class="event-form__head">
      <h3 class="event-form__title">Новое событие</h3>
      <button type="button" class="event-form__close" aria-label="Закрыть" @click="$emit('cancel')">
        <AppIcon name="x" />
      </button>
    </div>

    <label class="field">
      <span class="field__label">Название</span>
      <input v-model="title" type="text" maxlength="80" class="input" placeholder="День рождения друга" />
    </label>

    <div class="event-form__row event-form__row--stacked">
      <div class="field">
        <span class="field__label">Дата</span>
        <p class="event-form__plate">
          <AppIcon name="calendar" />
          <span>{{ prettyDate }}</span>
          <span class="event-form__plate-note">выбрана в календаре</span>
        </p>
      </div>

      <label class="field">
        <span class="field__label">Время</span>
        <input
            v-if="!allDay"
            v-model="time"
            type="time"
            class="input"
        />
        <p v-else class="event-form__plate event-form__plate--static">Весь день</p>
      </label>
    </div>

    <label class="check">
      <input v-model="allDay" type="checkbox" />
      Весь день
    </label>

    <div class="field">
      <span class="field__label">Категория</span>
      <div class="cat-chips" role="group" aria-label="Категория события">
        <button
            v-for="c in categories"
            :key="c.value"
            type="button"
            class="cat-chip"
            :class="{ 'cat-chip--active': category === c.value }"
            :aria-pressed="category === c.value"
            @click="category = c.value"
        >
          <span class="type-dot" :style="{ background: c.color }" aria-hidden="true"></span>
          {{ c.label }}
        </button>
      </div>
    </div>

    <label class="check">
      <input v-model="repeat" type="checkbox" />
      Повторять каждый год
    </label>

    <label class="check" :class="{ 'check--disabled': !hasMembers }" :title="hasMembers ? '' : 'Сначала добавьте участника в настройках'">
      <input v-model="shared" type="checkbox" :disabled="!hasMembers" />
      Поделиться в пространстве «Мы»
    </label>

    <p class="event-form__note">Пока события хранятся только в этом браузере.</p>

    <div class="event-form__actions">
      <button type="button" class="btn btn--outline" @click="$emit('cancel')">Отмена</button>
      <button type="submit" class="btn btn--primary">Создать событие</button>
    </div>
  </form>
</template>

<script>
import AppIcon from "@/components/AppIcon.vue";
import { EVENT_CATEGORIES } from "@/utils/events";
import { showToast } from "@/composables/toast";
import { spaceState } from "@/composables/space";
import { parseLocalDate } from "@/utils/date";

export default {
  name: "EventForm",
  components: { AppIcon },
  props: {
    initialDate: { type: String, required: true },
    defaultShared: { type: Boolean, default: false }
  },
  emits: ["save", "cancel"],

  data() {
    return {
      title: "",
      date: this.initialDate,
      allDay: true,
      time: "09:00",
      category: "birthday",
      repeat: false,
      shared: this.defaultShared && spaceState.members.length > 0,
      categories: EVENT_CATEGORIES
    };
  },

  computed: {
    hasMembers() {
      return spaceState.members.length > 0;
    },

    prettyDate() {
      const date = parseLocalDate(this.date);
      if (!date) return "Дата не выбрана";
      return date
          .toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })
          .replace(/\s*г\.?$/, "");
    }
  },

  watch: {
    initialDate(value) {
      this.date = value;
    }
  },

  methods: {
    submit() {
      if (!this.title.trim()) {
        showToast("Введите название события", "error");
        return;
      }
      if (!this.date) {
        showToast("Выберите дату", "error");
        return;
      }

      this.$emit("save", {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        title: this.title.trim(),
        date: this.date,
        time: this.allDay ? null : this.time,
        category: this.category,
        repeat: this.repeat ? "yearly" : null,
        shared: this.shared
      });
    }
  }
};
</script>

<style scoped>
.event-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 20px;
  margin-bottom: 20px;
  border-radius: var(--ui-radius-lg);
  background: var(--ui-surface-muted);
  border: 1px solid var(--ui-border);
}

.event-form__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.event-form__title {
  font-size: 18px;
  font-weight: 700;
  color: var(--ui-primary);
}

.event-form__close {
  display: inline-flex;
  border: none;
  background: transparent;
  color: var(--ui-text-muted);
  padding: 4px;
  border-radius: var(--ui-radius-sm);
  cursor: pointer;
}

.event-form__close:hover {
  background: var(--ui-hover);
}

.event-form__row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.event-form__row--stacked {
  grid-template-columns: 1fr;
  gap: 12px;
}

.event-form__plate {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 12px 15px;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-md);
  background: var(--ui-bg);
  color: var(--ui-text);
  font-size: 14px;
}

.event-form__plate :deep(.app-icon) {
  width: 15px;
  height: 15px;
  color: var(--ui-primary);
}

.event-form__plate--static {
  color: var(--ui-text-muted);
}

.event-form__plate-note {
  margin-left: auto;
  font-size: 12px;
  color: var(--ui-text-muted);
}

.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.field__label {
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-text-muted);
}

.check {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--ui-text);
  cursor: pointer;
}

.check--disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

.cat-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cat-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 13px;
  border-radius: 999px;
  border: 1px solid var(--ui-border-strong);
  background: var(--ui-surface);
  color: var(--ui-text);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s var(--ui-ease), border-color 0.2s var(--ui-ease), color 0.2s var(--ui-ease);
}

.cat-chip--active {
  background: var(--ui-primary);
  border-color: var(--ui-primary);
  color: #fff;
}

.type-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.event-form__note {
  font-size: 12px;
  color: var(--ui-text-muted);
}

.event-form__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

@media (max-width: 600px) {
  .event-form__row {
    grid-template-columns: 1fr;
  }
}
</style>
