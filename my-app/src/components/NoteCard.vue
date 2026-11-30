<template>
  <div class="note-card" @click="$emit('open', note)">
    <!-- Header -->
    <div class="note-card__header">
      <span class="note-card__dot" :class="statusClass"></span>
      <div class="note-card__title">{{ note.title || typeLabel(note.type) }}</div>

      <!-- Индикаторы -->
      <div class="note-card__badges">
        <span v-if="note.status === 'DONE'" class="badge badge--done" title="Выполнено">
          <AppIcon name="check" />
        </span>
        <span v-if="note.calendar" class="badge badge--calendar" title="В календаре">
          <AppIcon name="calendar" />
        </span>
      </div>
    </div>

    <!-- Text -->
    <div class="note-card__text">{{ note.text }}</div>

    <!-- Footer -->
    <div class="note-card__footer">
      <span class="note-card__type" :style="{ color: typeColor(note.type), background: typeColor(note.type) + '1a' }">{{ typeLabel(note.type) }}</span>
      <span class="note-card__date">{{ formattedDate }}</span>
    </div>

    <!-- Status Bar -->
    <div class="note-card__status-bar" :class="statusClass"></div>
  </div>
</template>

<script>
import AppIcon from "@/components/AppIcon.vue";
import { typeLabel, typeColor } from "@/utils/labels";
import { parseLocalDate } from "@/utils/date";

export default {
  name: "NoteCard",
  components: { AppIcon },
  props: {
    note: {
      type: Object,
      required: true
    }
  },

  methods: { typeLabel, typeColor },

  computed: {
    formattedDate() {
      if (!this.note.createdAt) return "Без даты";

      const date = parseLocalDate(this.note.createdAt);
      const now = new Date();
      const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

      if (diffDays === 0) return "Сегодня";
      if (diffDays === 1) return "Вчера";
      if (diffDays < 7) return `${diffDays} дн. назад`;

      return date.toLocaleDateString("ru-RU", {
        day: "2-digit",
        month: "2-digit"
      });
    },

    statusClass() {
      const status = this.note.status || 'TODO';
      return `status--${status.toLowerCase()}`;
    }
  }
};
</script>

<style scoped>
.note-card {
  background: var(--ui-surface);
  border-radius: var(--ui-radius-lg);
  padding: 20px 22px 22px;
  border: 1px solid var(--ui-border);
  box-shadow: var(--shadow-sm);
  transition:
    transform 0.25s var(--ui-ease),
    box-shadow 0.25s var(--ui-ease),
    border-color 0.25s var(--ui-ease);
  display: flex;
  flex-direction: column;
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.note-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--shadow-md);
  border-color: var(--ui-border-strong);
}

/* HEADER */
.note-card__header {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
  gap: 10px;
}

.note-card__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
  transition: background-color 0.2s var(--ui-ease);
}

.note-card__dot.status--todo {
  background: #d9a441;
}

.note-card__dot.status--in_progress {
  background: var(--ui-accent);
  animation: pulse 2.4s var(--ui-ease) infinite;
}

.note-card__dot.status--done {
  background: #2f9e6e;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

.note-card__title {
  font-weight: 650;
  font-size: 16px;
  letter-spacing: -0.01em;
  color: var(--ui-text);
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.note-card__badges {
  display: flex;
  gap: 6px;
  flex-shrink: 0;
}

.badge {
  font-size: 13px;
  padding: 3px 6px;
  border-radius: 6px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.badge .app-icon {
  width: 14px;
  height: 14px;
}

.badge--done {
  background: #e3f5ec;
  color: #1d6b4a;
}

.badge--calendar {
  background: var(--ui-accent-soft);
  font-size: 12px;
}

/* TEXT */
.note-card__text {
  font-size: 14px;
  color: var(--ui-text-muted);
  line-height: 1.55;
  margin-bottom: 16px;
  max-height: 65px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

/* FOOTER */
.note-card__footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: var(--ui-text-muted);
  gap: 8px;
}

.note-card__type {
  font-weight: 600;
  background: var(--ui-hover);
  color: var(--ui-text);
  padding: 4px 9px;
  border-radius: 6px;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.note-card__date {
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

/* STATUS BAR */
.note-card__status-bar {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 2px;
}

.note-card__status-bar.status--todo {
  background: #d9a441;
}

.note-card__status-bar.status--in_progress {
  background: var(--ui-accent);
}

.note-card__status-bar.status--done {
  background: #2f9e6e;
}

/* MOBILE */
@media (max-width: 640px) {
  .note-card {
    padding: 16px;
  }

  .note-card__title {
    font-size: 15px;
  }

  .note-card__text {
    font-size: 13px;
    max-height: 60px;
  }
}
</style>