<template>
  <div class="dp" ref="root">
    <button
        type="button"
        class="dp__trigger"
        :aria-expanded="open"
        @click="toggle"
    >
      <AppIcon name="calendar" />
      <span>{{ label }}</span>
    </button>

    <Teleport to="body">
    <transition name="dp">
      <div v-if="open" ref="panel" class="dp__panel" role="dialog" aria-label="Выбор даты" :style="panelStyle">
        <header class="dp__head">
          <button type="button" class="dp__nav" aria-label="Предыдущий месяц" @click="shiftMonth(-1)">‹</button>
          <span class="dp__title">{{ monthTitle }}</span>
          <button type="button" class="dp__nav" aria-label="Следующий месяц" @click="shiftMonth(1)">›</button>
        </header>

        <div class="dp__week" aria-hidden="true">
          <span v-for="w in weekdays" :key="w">{{ w }}</span>
        </div>

        <div class="dp__grid">
          <button
              v-for="day in days"
              :key="day.key"
              type="button"
              class="dp__day"
              :class="{
                'dp__day--muted': !day.inMonth,
                'dp__day--today': day.isToday,
                'dp__day--selected': day.isSelected
              }"
              :aria-label="day.aria"
              @click="pick(day)"
          >
            {{ day.day }}
          </button>
        </div>
      </div>
    </transition>
    </Teleport>
  </div>
</template>

<script>
import AppIcon from "@/components/AppIcon.vue";
import { parseLocalDate, todayISODate } from "@/utils/date";

const MONTHS = [
  "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
  "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
];

function iso(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
      date.getDate()
  ).padStart(2, "0")}`;
}

export default {
  name: "DatePicker",
  components: { AppIcon },

  props: {
    modelValue: { type: String, default: "" }
  },

  emits: ["update:modelValue"],

  data() {
    const base = parseLocalDate(this.modelValue) || new Date();
    return {
      open: false,
      anchor: null,
      month: base.getMonth(),
      year: base.getFullYear(),
      weekdays: ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"]
    };
  },

  computed: {
    label() {
      const date = parseLocalDate(this.modelValue);
      if (!date) return "Выбрать дату";
      return date
          .toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })
          .replace(/\s*г\.?$/, "");
    },

    monthTitle() {
      return `${MONTHS[this.month]} ${this.year}`;
    },

    panelStyle() {
      const rect = this.anchor || { top: 0, bottom: 0, left: 0, width: 0 };
      const width = 252;
      const height = 300;
      const margin = 8;
      const left = Math.min(
          Math.max(margin, rect.left + rect.width / 2 - width / 2),
          window.innerWidth - width - margin
      );
      const below = rect.bottom + margin;
      const fitsBelow = below + height < window.innerHeight;
      const top = fitsBelow ? below : Math.max(margin, rect.top - height - margin);
      return { top: `${top}px`, left: `${left}px` };
    },

    days() {
      const today = todayISODate();
      const first = new Date(this.year, this.month, 1);
      let lead = first.getDay() - 1;
      if (lead === -1) lead = 6;

      const start = new Date(this.year, this.month, 1 - lead);
      const list = [];

      for (let i = 0; i < 42; i++) {
        const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
        const value = iso(date);
        list.push({
          key: value,
          day: date.getDate(),
          inMonth: date.getMonth() === this.month,
          isToday: value === today,
          isSelected: value === this.modelValue,
          aria: date.toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })
        });
      }

      return list;
    }
  },

  mounted() {
    document.addEventListener("click", this.onOutside);
    document.addEventListener("keydown", this.onKeydown);
    window.addEventListener("resize", this.close);
    document.addEventListener("scroll", this.close, true);
  },

  beforeUnmount() {
    document.removeEventListener("click", this.onOutside);
    document.removeEventListener("keydown", this.onKeydown);
    window.removeEventListener("resize", this.close);
    document.removeEventListener("scroll", this.close, true);
  },

  methods: {
    toggle() {
      if (this.open) {
        this.close();
        return;
      }
      this.anchor = this.$refs.root.getBoundingClientRect();
      this.open = true;
    },

    close() {
      this.open = false;
    },

    shiftMonth(step) {
      const next = new Date(this.year, this.month + step, 1);
      this.month = next.getMonth();
      this.year = next.getFullYear();
    },

    pick(day) {
      this.open = false;
      this.month = parseLocalDate(day.key).getMonth();
      this.year = parseLocalDate(day.key).getFullYear();
      this.$emit("update:modelValue", day.key);
    },

    onOutside(event) {
      if (!this.open) return;
      const inside = this.$refs.root?.contains(event.target) || this.$refs.panel?.contains(event.target);
      if (!inside) this.close();
    },

    onKeydown(event) {
      if (event.key === "Escape" && this.open) this.open = false;
    }
  }
};
</script>

<style scoped>
.dp {
  position: relative;
  display: inline-flex;
}

.dp__trigger {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-md);
  background: var(--ui-bg);
  color: var(--ui-text);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color 0.15s var(--ui-ease), background-color 0.15s var(--ui-ease);
}

.dp__trigger:hover {
  border-color: var(--ui-primary);
}

.dp__trigger :deep(.app-icon) {
  width: 15px;
  height: 15px;
  color: var(--ui-primary);
}

.dp__panel {
  position: fixed;
  z-index: 1200;
  width: 252px;
  padding: 14px;
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-lg);
  background: var(--ui-surface);
  box-shadow: var(--shadow-lg);
}

.dp__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.dp__title {
  font-size: 13px;
  font-weight: 700;
  color: var(--ui-text);
}

.dp__nav {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: none;
  border-radius: var(--ui-radius-sm);
  background: transparent;
  color: var(--ui-text-muted);
  font-family: inherit;
  font-size: 16px;
  cursor: pointer;
}

.dp__nav:hover {
  background: var(--ui-hover);
  color: var(--ui-text);
}

.dp__week,
.dp__grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}

.dp__week {
  margin-bottom: 4px;
}

.dp__week span {
  font-size: 11px;
  font-weight: 600;
  color: var(--ui-text-muted);
  text-align: center;
}

.dp__day {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  padding: 0;
  border: none;
  border-radius: 8px;
  background: transparent;
  color: var(--ui-text);
  font-family: inherit;
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  cursor: pointer;
  transition: background-color 0.12s var(--ui-ease), color 0.12s var(--ui-ease);
}

.dp__day:hover {
  background: var(--ui-hover);
}

.dp__day--muted {
  color: var(--ui-text-muted);
  opacity: 0.45;
}

.dp__day--today {
  box-shadow: inset 0 0 0 1px var(--ui-sage-300);
}

.dp__day--selected {
  background: var(--ui-primary);
  color: #fff;
}

.dp-enter-active,
.dp-leave-active {
  transition: opacity 0.15s var(--ui-ease), transform 0.15s var(--ui-ease);
}

.dp-enter-from,
.dp-leave-to {
  opacity: 0;
  transform: translateY(4px);
}
</style>
