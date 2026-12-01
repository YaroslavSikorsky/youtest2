<template>
  <div class="calendar-page">
    <div class="calendar-container">
      <div class="calendar-layout">
        <!-- LEFT: CALENDAR -->
        <div class="calendar-left">
          <!-- HEADER -->
          <div class="calendar-header">
            <button class="btn-nav" @click="prevMonth">‹</button>
            <h2 class="calendar-title">
              {{ monthName }} {{ currentYear }}
            </h2>
            <button class="btn-nav" @click="nextMonth">›</button>
          </div>

          <!-- WEEKDAYS -->
          <div class="calendar-weekdays">
            <div v-for="day in weekdays" :key="day" class="weekday">
              {{ day }}
            </div>
          </div>

          <!-- DAYS -->
          <div class="calendar-days">
            <div
                v-for="(day, index) in calendarDays"
                :key="index"
                class="day-cell"
                :class="{
                'day-cell--other': day.isOtherMonth,
                'day-cell--today': day.isToday,
                'day-cell--selected': day.isSelected,
                'day-cell--has-notes': day.hasNotes
              }"
                @click="selectDate(day)"
            >
              <div class="day-number">{{ day.day }}</div>
              <div v-if="day.notesCount > 0" class="day-notes-badge">
                {{ day.notesCount }}
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT: EVENTS AND NOTES -->
        <div class="calendar-right">
          <SpaceStrip v-if="isShared" class="calendar-space" />

          <div class="calendar-right__top">
            <button class="btn btn--primary" @click="showEventForm = !showEventForm">
              {{ showEventForm ? "Закрыть" : "+ Событие" }}
            </button>
          </div>

          <EventForm
              v-if="showEventForm"
              :initial-date="formDefaultDate"
              :default-shared="isShared"
              @save="saveEvent"
              @cancel="showEventForm = false"
          />

          <div v-if="!selectedDate" class="notes-empty">
            Выберите день в календаре
          </div>

          <div v-else class="selected-date-notes">
            <h3 class="selected-date-title">
              {{ formatDate(selectedDate) }}
            </h3>

            <div v-if="selectedEvents.length" class="event-list">
              <div v-for="e in selectedEvents" :key="e.id" class="event-item">
                <span class="type-dot" :style="{ background: categoryOf(e.category).color }" aria-hidden="true"></span>
                <div class="event-item__body">
                  <span class="event-item__title">{{ e.title }}</span>
                  <span class="event-item__meta">
                    {{ categoryOf(e.category).label }} · {{ e.time || "Весь день" }}{{ e.repeat ? " · каждый год" : "" }}{{ e.shared ? " · общее" : "" }}
                  </span>
                </div>
                <button
                    class="event-item__share"
                    :class="{ 'event-item__share--on': e.shared }"
                    :title="e.shared ? 'Убрать из общего пространства' : 'Поделиться в «Мы»'"
                    @click="toggleShared(e)"
                >
                  {{ e.shared ? "Мы" : "+ Мы" }}
                </button>
                <button class="event-item__delete" aria-label="Удалить событие" @click="deleteEvent(e.id)">
                  <AppIcon name="trash" />
                </button>
              </div>
            </div>

            <h4 class="selected-date-subtitle">Заметки</h4>

            <div v-if="loading" class="calendar-skeleton" aria-busy="true" aria-label="Загрузка заметок">
              <div class="skeleton-line"></div>
              <div class="skeleton-line skeleton-line--short"></div>
              <div class="skeleton-line"></div>
            </div>

            <div v-else-if="visibleSelectedDateNotes.length === 0" class="notes-empty">
              На эту дату заметок нет
            </div>

            <div v-else class="notes-list">
              <div
                  v-for="note in visibleSelectedDateNotes"
                  :key="note.id"
                  class="note-item"
                  @click="openNote(note)"
              >
                <div class="note-item__header">
                  <span class="note-item__title">{{ note.title }}</span>
                  <span class="note-item__type">{{ typeLabel(note.type) }}</span>
                </div>
                <div class="note-item__text">{{ note.text }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- MODAL -->
    <NoteDetailsModal
        v-if="activeNote"
        :note="activeNote"
        @close="closeNote"
        @changed="loadCalendarNotes"
    />
  </div>
</template>

<script>
import { getCalendarNotes, getNotesByDate } from "@/api";
import NoteDetailsModal from "@/components/NoteDetailsModal.vue";
import EventForm from "@/components/EventForm.vue";
import AppIcon from "@/components/AppIcon.vue";
import { typeLabel } from "@/utils/labels";
import { isPendingDelete } from "@/composables/pendingDelete";
import { showToast } from "@/composables/toast";
import { categoryOf, loadEvents, saveEvents, eventOccursOn } from "@/utils/events";
import { parseLocalDate, todayISODate } from "@/utils/date";
import { spaceState, isNoteShared } from "@/composables/space";
import SpaceStrip from "@/components/SpaceStrip.vue";

export default {
  name: "CalendarPage",
  components: { NoteDetailsModal, EventForm, AppIcon, SpaceStrip },

  data() {
    const now = new Date();
    return {
      currentMonth: now.getMonth(),
      currentYear: now.getFullYear(),
      selectedDate: null,
      calendarNotes: [],
      selectedDateNotes: [],
      loading: false,
      activeNote: null,
      weekdays: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"],
      events: [],
      showEventForm: false
    };
  },

  computed: {
    isShared() {
      return spaceState.mode === "us";
    },

    visibleSelectedDateNotes() {
      const notes = this.selectedDateNotes.filter(n => !isPendingDelete(n.id));
      if (!this.isShared) return notes;
      void spaceState.sharedVersion;
      return notes.filter(n => isNoteShared(n.id));
    },

    selectedEvents() {
      if (!this.selectedDate) return [];
      void spaceState.sharedVersion;
      const dateStr = this.dateToString(this.selectedDate);
      return this.events.filter(
          e => eventOccursOn(e, dateStr) && (!this.isShared || e.shared)
      );
    },

    formDefaultDate() {
      return this.selectedDate ? this.dateToString(this.selectedDate) : todayISODate();
    },

    monthName() {
      return [
        "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
        "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
      ][this.currentMonth];
    },

    calendarDays() {
      const year = this.currentYear;
      const month = this.currentMonth;

      const firstDay = new Date(year, month, 1);
      const lastDay = new Date(year, month + 1, 0);

      let firstDayWeek = firstDay.getDay() - 1;
      if (firstDayWeek === -1) firstDayWeek = 6;

      const days = [];
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const prevMonthLastDay = new Date(year, month, 0).getDate();
      for (let i = firstDayWeek - 1; i >= 0; i--) {
        const day = prevMonthLastDay - i;
        const date = new Date(year, month - 1, day);
        days.push({
          day,
          date,
          isOtherMonth: true,
          isToday: false,
          isSelected: false,
          hasNotes: this.hasNotesOnDate(date),
          notesCount: this.getNotesCountOnDate(date)
        });
      }

      for (let day = 1; day <= lastDay.getDate(); day++) {
        const date = new Date(year, month, day);
        const isToday = date.getTime() === today.getTime();
        const isSelected =
            this.selectedDate &&
            date.getTime() === new Date(this.selectedDate).getTime();

        days.push({
          day,
          date,
          isOtherMonth: false,
          isToday,
          isSelected,
          hasNotes: this.hasNotesOnDate(date),
          notesCount: this.getNotesCountOnDate(date)
        });
      }

      const remainingDays = 42 - days.length;
      for (let day = 1; day <= remainingDays; day++) {
        const date = new Date(year, month + 1, day);
        days.push({
          day,
          date,
          isOtherMonth: true,
          isToday: false,
          isSelected: false,
          hasNotes: this.hasNotesOnDate(date),
          notesCount: this.getNotesCountOnDate(date)
        });
      }

      return days;
    }
  },

  async mounted() {
    const user = JSON.parse(localStorage.getItem("user"));
    this.events = user?.id ? loadEvents(user.id) : [];
    await this.loadCalendarNotes();
  },

  methods: {
    typeLabel,
    categoryOf,

    async loadCalendarNotes() {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user?.id) return;

      this.calendarNotes = await getCalendarNotes(user.id);
    },

    hasNotesOnDate(date) {
      return this.getNotesCountOnDate(date) > 0;
    },

    getNotesCountOnDate(date) {
      const dateStr = this.dateToString(date);
      void spaceState.sharedVersion;
      const notes = this.calendarNotes.filter(n => {
        if (n.calendarDate !== dateStr || isPendingDelete(n.id)) return false;
        return !this.isShared || isNoteShared(n.id);
      }).length;
      const events = this.events.filter(
          e => eventOccursOn(e, dateStr) && (!this.isShared || e.shared)
      ).length;
      return notes + events;
    },

    saveEvent(event) {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user?.id) return;

      this.events = [...this.events, event];
      saveEvents(user.id, this.events);
      this.showEventForm = false;

      const date = parseLocalDate(event.date);
      this.currentMonth = date.getMonth();
      this.currentYear = date.getFullYear();
      this.selectDate({ date });
      showToast("Событие создано", "success");
    },

    deleteEvent(id) {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user?.id) return;

      this.events = this.events.filter(e => e.id !== id);
      saveEvents(user.id, this.events);
      showToast("Событие удалено", "info");
    },

    toggleShared(event) {
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user?.id) return;

      if (!event.shared && !spaceState.members.length) {
        showToast("Сначала добавьте участника в настройках", "error");
        return;
      }

      this.events = this.events.map(e =>
          e.id === event.id ? { ...e, shared: !e.shared } : e
      );
      saveEvents(user.id, this.events);
      spaceState.sharedVersion += 1;
      showToast(event.shared ? "Событие убрано из общего пространства" : "Событие появилось в «Мы»");
    },

    async selectDate(dayObj) {
      this.selectedDate = dayObj.date;
      const user = JSON.parse(localStorage.getItem("user"));
      if (!user?.id) return;

      this.loading = true;
      try {
        this.selectedDateNotes = await getNotesByDate(
            user.id,
            this.dateToString(dayObj.date)
        );
      } finally {
        this.loading = false;
      }
    },

    dateToString(date) {
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(
          2,
          "0"
      )}-${String(date.getDate()).padStart(2, "0")}`;
    },

    formatDate(date) {
      return new Date(date).toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric"
      });
    },

    prevMonth() {
      this.currentMonth === 0
          ? ((this.currentMonth = 11), this.currentYear--)
          : this.currentMonth--;
      this.selectedDate = null;
      this.selectedDateNotes = [];
    },

    nextMonth() {
      this.currentMonth === 11
          ? ((this.currentMonth = 0), this.currentYear++)
          : this.currentMonth++;
      this.selectedDate = null;
      this.selectedDateNotes = [];
    },

    openNote(note) {
      this.activeNote = note;
    },

    closeNote() {
      this.activeNote = null;
    }
  }
};
</script>

<style scoped>
/* PAGE */
.calendar-page {
  height: calc(100vh - 62px);
  margin-top: 62px;
  background: var(--ui-bg);
  display: flex;
  overflow: hidden;
}

/* CONTAINER */
.calendar-container {
  max-width: 1200px;
  margin: 0 auto;
  background: var(--ui-surface);
  border-radius: 16px;
  padding: 32px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);

  flex: 1;
  display: flex;
}

/* MAIN LAYOUT */
.calendar-layout {
  display: grid;
  grid-template-columns: 420px 1fr;
  gap: 32px;
  width: 100%;
  height: 100%;
}

/* LEFT COLUMN */
.calendar-left {
  display: flex;
  flex-direction: column;
  min-height: 0;
}

/* HEADER */
.calendar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.calendar-title {
  font-size: 22px;
  font-weight: 700;
  color: var(--ui-primary);
  margin: 0;
}

.btn-nav {
  background: transparent;
  border: 1px solid var(--ui-border-strong);
  width: 40px;
  height: 40px;
  border-radius: var(--ui-radius-md);
  cursor: pointer;
  font-size: 20px;
  color: var(--ui-text);
  transition: background-color 0.2s var(--ui-ease), color 0.2s var(--ui-ease), border-color 0.2s var(--ui-ease);
}

.btn-nav:hover {
  background: var(--ui-primary);
  color: #fff;
  border-color: var(--ui-primary);
}

/* WEEKDAYS */
.calendar-weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 8px;
  margin-bottom: 8px;
}

.weekday {
  text-align: center;
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-text-muted);
  padding: 6px 0;
}

/* DAYS GRID */
.calendar-days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  grid-auto-rows: 1fr;
  gap: 8px;

  flex: 1;
  max-height: 520px; /* ключевой момент */
}

/* DAY CELL */
.day-cell {
  display: flex;
  align-items: center;
  justify-content: center;

  border-radius: var(--ui-radius-sm);
  border: 1px solid var(--ui-border);
  cursor: pointer;
  transition: background-color 0.2s var(--ui-ease), border-color 0.2s var(--ui-ease), color 0.2s var(--ui-ease);
  position: relative;
  background: var(--ui-surface);
}

.day-cell:hover {
  background: var(--ui-hover);
  border-color: var(--ui-border-strong);
}

.day-cell--other {
  color: var(--ui-text-muted);
  opacity: 0.4;
}

.day-cell--today {
  background: var(--ui-accent-soft);
  border-color: var(--ui-accent);
  font-weight: 700;
}

.day-cell--selected {
  background: var(--ui-primary);
  color: #fff;
  border-color: var(--ui-primary);
}

.day-cell--has-notes {
  border-color: var(--ui-primary-600);
  border-width: 2px;
}

.day-number {
  font-size: 15px;
}

.day-notes-badge {
  position: absolute;
  top: 4px;
  right: 4px;
  background: var(--ui-primary-600);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* RIGHT COLUMN */
.calendar-space {
  margin-bottom: 12px;
  padding: 10px 12px;
}

.calendar-space :deep(.space-strip__avatar) {
  width: 24px;
  height: 24px;
  font-size: 10px;
}

.calendar-right {
  border-left: 1px solid var(--ui-border);
  padding-left: 24px;
  overflow-y: auto;

  display: flex;
  flex-direction: column;
  min-height: 0;
}

/* NOTES */
.selected-date-notes {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}

.calendar-right__top {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 16px;
}

.event-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 20px;
}

.event-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  border-radius: var(--ui-radius-md);
  background: var(--ui-surface-muted);
  border: 1px solid var(--ui-border);
}

.type-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.event-item__body {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.event-item__title {
  font-size: 15px;
  font-weight: 600;
  color: var(--ui-text);
}

.event-item__meta {
  font-size: 12px;
  color: var(--ui-text-muted);
}

.event-item__share {
  padding: 4px 8px;
  border: 1px solid var(--ui-border-strong);
  border-radius: 999px;
  background: transparent;
  font-family: inherit;
  font-size: 11px;
  font-weight: 600;
  color: var(--ui-text-muted);
  cursor: pointer;
  white-space: nowrap;
  transition: background-color 0.15s var(--ui-ease), border-color 0.15s var(--ui-ease), color 0.15s var(--ui-ease);
}

.event-item__share:hover {
  border-color: var(--ui-primary);
  color: var(--ui-primary);
}

.event-item__share--on {
  background: var(--ui-primary);
  border-color: var(--ui-primary);
  color: #fff;
}

.event-item__delete {
  display: inline-flex;
  border: none;
  background: transparent;
  color: var(--ui-text-muted);
  padding: 4px;
  border-radius: var(--ui-radius-sm);
  cursor: pointer;
}

.event-item__delete:hover {
  background: var(--ui-hover);
  color: #b93a3a;
}

.selected-date-subtitle {
  font-size: 14px;
  font-weight: 600;
  color: var(--ui-text-muted);
  margin: 0 0 12px;
}

.selected-date-title {
  font-size: 18px;
  font-weight: 700;
  color: var(--ui-primary);
  margin: 0 0 16px 0;
}

.calendar-skeleton {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 8px 0;
}

.skeleton-line {
  height: 64px;
  border-radius: var(--ui-radius-md);
  background: var(--ui-hover);
  animation: skeleton-pulse 1.6s var(--ui-ease) infinite;
}

.skeleton-line--short {
  width: 70%;
}

@keyframes skeleton-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.55; }
}

.notes-loading,
.notes-empty {
  text-align: center;
  padding: 24px;
  color: var(--ui-text-muted);
  font-size: 14px;
}

.notes-list {
  flex: 1;
  overflow-y: auto;
  padding-right: 8px;

  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* NOTE ITEM */
.note-item {
  background: var(--ui-surface-muted);
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-md);
  padding: 16px;
  cursor: pointer;
  transition: border-color 0.2s var(--ui-ease), box-shadow 0.2s var(--ui-ease), transform 0.2s var(--ui-ease);
}

.note-item:hover {
  border-color: var(--ui-border-strong);
  box-shadow: var(--shadow-md);
  transform: translateY(-1px);
}

.note-item__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  gap: 12px;
}

.note-item__title {
  font-weight: 600;
  color: var(--ui-text);
  font-size: 15px;
}

.note-item__type {
  font-size: 11px;
  font-weight: 600;
  background: var(--ui-hover);
  color: var(--ui-text);
  padding: 4px 8px;
  border-radius: 6px;
  text-transform: uppercase;
}

.note-item__text {
  font-size: 14px;
  color: var(--ui-text-muted);
  line-height: 1.5;
  max-height: 40px;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* MOBILE */
@media (max-width: 768px) {
  .calendar-page {
    height: auto;
    display: block;
    overflow: visible;
  }

  .calendar-container {
    display: block;
  }

  .calendar-layout {
    grid-template-columns: 1fr;
    height: auto;
  }

  .calendar-right {
    border-left: none;
    padding-left: 0;
    margin-top: 24px;
  }

  .calendar-days {
    max-height: none;
  }
}
</style>

