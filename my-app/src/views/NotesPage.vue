<template>
  <div class="notes-screen">
    <main class="notes-main">
      <header class="notes-main__header">
        <div>
          <h1 class="notes-main__title">
            {{ pageTitle }}
          </h1>
          <p class="notes-main__count">Заметок: {{ currentCount }}</p>
        </div>

        <div class="notes-actions">
          <div v-if="hasNotes" class="segmented" role="group" aria-label="Вид списка">
            <button
                class="segmented__item"
                :class="{ 'segmented__item--active': viewMode === 'list' }"
                :aria-pressed="viewMode === 'list'"
                @click="setView('list')"
            >
              Список
            </button>
            <button
                class="segmented__item"
                :class="{ 'segmented__item--active': viewMode === 'kanban' }"
                :aria-pressed="viewMode === 'kanban'"
                @click="setView('kanban')"
            >
              Канбан
            </button>
          </div>

          <button v-if="!isShared" class="btn btn--primary" @click="toggleMode">
            {{ mode === "edit" ? "Закрыть" : "+ Новая заметка" }}
          </button>
        </div>
      </header>

      <SpaceStrip v-if="isShared" />

      <div class="filter-wrap">
        <button
            v-if="canScrollLeft"
            type="button"
            class="filter-arrow filter-arrow--left"
            aria-label="Предыдущие категории"
            @click="scrollChips(-1)"
        >
          ‹
        </button>

        <nav
            class="filter-bar"
            :class="{ 'filter-bar--fade': chipsFade }"
            ref="filterBar"
            aria-label="Фильтр по типу"
            @scroll="updateChipsFade"
        >
          <button
              class="filter-chip"
              :class="{ 'filter-chip--active': !selectedType }"
              :aria-pressed="!selectedType"
              @click="selectedType = null"
          >
            Все
            <span class="filter-chip__count">{{ totalCount }}</span>
          </button>

          <button
              v-for="t in types"
              :key="t"
              class="filter-chip"
              :class="{ 'filter-chip--active': selectedType === t, 'filter-chip--empty': !typeCounts[t] }"
              :aria-pressed="selectedType === t"
              @click="selectedType = t"
          >
            <span class="type-dot" :style="{ background: typeColor(t) }" aria-hidden="true"></span>
            {{ typeLabel(t) }}
            <span class="filter-chip__count">{{ typeCounts[t] || 0 }}</span>
          </button>
        </nav>

        <button
            v-if="chipsFade"
            type="button"
            class="filter-arrow filter-arrow--right"
            aria-label="Ещё категории"
            @click="scrollChips(1)"
        >
          ›
        </button>
      </div>

      <!-- ADD -->
      <AddNote
          v-if="mode === 'edit' && !isShared"
          :user-id="userId"
          :note-type="selectedType"
          :types="types"
          @added="onAdded"
      />

      <!-- LIST -->
      <NotesList
          v-if="mode !== 'edit' && effectiveView === 'list'"
          :user-id="userId"
          :type="selectedType"
          :refresh-key="refreshKey"
          :shared-only="isShared"
          @create="mode = 'edit'"
      />

      <!-- KANBAN -->
      <NotesKanban
          v-if="mode !== 'edit' && effectiveView === 'kanban'"
          :user-id="userId"
          :type="selectedType"
          :refresh-key="refreshKey"
          :shared-only="isShared"
      />
    </main>
  </div>
</template>

<script>
import { getTypes, getNotes, addNote } from "@/api";
import AddNote from "@/components/AddNote.vue";
import NotesList from "@/components/NotesList.vue";
import NotesKanban from "@/components/NotesKanban.vue";
import SpaceStrip from "@/components/SpaceStrip.vue";
import { typeLabel, typeColor } from "@/utils/labels";
import { isPendingDelete } from "@/composables/pendingDelete";
import { spaceState, isNoteShared } from "@/composables/space";

export default {
  name: "NotesPage",
  components: {
    AddNote,
    NotesList,
    NotesKanban,
    SpaceStrip
  },

  data() {
    return {
      types: [],
      selectedType: null,
      userId: null,
      mode: "list",
      refreshKey: 0,
      viewMode: localStorage.getItem("notes:viewMode") || "list",
      allNotes: [],
      chipsFade: false,
      canScrollLeft: false,
      isMobile: false
    };
  },

  computed: {
    isShared() {
      return spaceState.mode === "us";
    },

    pageTitle() {
      if (this.selectedType) return typeLabel(this.selectedType);
      return this.isShared ? "Общие заметки" : "Мои заметки";
    },

    visibleNotes() {
      const notes = this.allNotes.filter(n => !isPendingDelete(n.id));
      if (!this.isShared) return notes;
      // читаем версию, чтобы пересчитать состав при изменении общих заметок
      void spaceState.sharedVersion;
      return notes.filter(n => isNoteShared(n.id));
    },

    totalCount() {
      return this.visibleNotes.length;
    },

    typeCounts() {
      return this.visibleNotes.reduce((counts, n) => {
        counts[n.type] = (counts[n.type] || 0) + 1;
        return counts;
      }, {});
    },

    currentCount() {
      return this.selectedType ? (this.typeCounts[this.selectedType] || 0) : this.totalCount;
    },

    hasNotes() {
      return this.currentCount > 0;
    },

    effectiveView() {
      return this.hasNotes && !this.isMobile ? this.viewMode : "list";
    }
  },

  watch: {
    refreshKey: "loadNotes",
    allNotes() {
      this.$nextTick(this.updateChipsFade);
    }
  },

  async mounted() {
    this.mobileQuery = window.matchMedia("(max-width: 760px)");
    this.isMobile = this.mobileQuery.matches;
    this.mobileQuery.addEventListener("change", this.onMobileChange);
    window.addEventListener("resize", this.updateChipsFade);
    try {
      this.types = await getTypes();
    } catch {
      this.types = [
        "GAME", "HOME", "FILMS", "WISHLIST",
        "PARENT", "APARTMENT", "TODO", "PROJECT", "PLACE"
      ];
    }

    const user = JSON.parse(localStorage.getItem("user"));
    this.userId = user?.id || null;
    this.loadNotes();
  },

  beforeUnmount() {
    window.removeEventListener("resize", this.updateChipsFade);
    this.mobileQuery?.removeEventListener("change", this.onMobileChange);
  },

  methods: {
    typeLabel,
    typeColor,

    onMobileChange(e) {
      this.isMobile = e.matches;
    },

    updateChipsFade() {
      const el = this.$refs.filterBar;
      if (!el) return;
      this.chipsFade = el.scrollWidth - el.clientWidth - el.scrollLeft > 4;
      this.canScrollLeft = el.scrollLeft > 4;
    },

    scrollChips(direction) {
      const el = this.$refs.filterBar;
      if (!el) return;
      el.scrollBy({ left: direction * 240, behavior: "smooth" });
      window.setTimeout(this.updateChipsFade, 320);
    },

    async loadNotes() {
      if (!this.userId) return;
      try {
        this.allNotes = await getNotes(this.userId, "");
      } catch {
        this.allNotes = [];
      }
    },

    toggleMode() {
      this.mode = this.mode === "edit" ? "list" : "edit";
    },

    setView(view) {
      this.viewMode = view;
      localStorage.setItem("notes:viewMode", view);
    },

    async onAdded(payload) {
      await addNote(payload);
      this.mode = "list";
      this.refreshKey++;
    }
  }
};
</script>

<style scoped>
.notes-screen {
  min-height: calc(100vh - var(--ui-header-h));
  margin-top: var(--ui-header-h);
}

.notes-main {
  max-width: 1280px;
  margin: 0 auto;
  padding: 36px 48px 56px;
}

.notes-main__header {
  margin-bottom: 20px;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
}

.notes-main__title {
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--ui-text);
}

.notes-main__count {
  margin-top: 4px;
  font-size: 14px;
  color: var(--ui-text-muted);
  font-variant-numeric: tabular-nums;
}

.notes-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.segmented {
  display: inline-flex;
  padding: 4px;
  border-radius: 999px;
  background: var(--ui-hover);
}

.segmented__item {
  border: none;
  background: transparent;
  color: var(--ui-text-muted);
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  padding: 7px 14px;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.2s var(--ui-ease), color 0.2s var(--ui-ease);
}

.segmented__item--active {
  background: var(--ui-surface);
  color: var(--ui-text);
  box-shadow: var(--shadow-sm);
}

.filter-wrap {
  position: relative;
  margin-bottom: 28px;
}

.filter-bar {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-bottom: 4px;
}

.filter-arrow {
  position: absolute;
  top: 50%;
  z-index: 2;
  display: none;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  padding: 0;
  border: 1px solid var(--ui-border);
  border-radius: 50%;
  background: var(--ui-surface);
  color: var(--ui-text);
  font-family: inherit;
  font-size: 20px;
  line-height: 1;
  cursor: pointer;
  box-shadow: var(--shadow-sm);
  transform: translateY(-50%);
  transition: background-color 0.15s var(--ui-ease), border-color 0.15s var(--ui-ease);
}

.filter-arrow:hover {
  border-color: var(--ui-primary);
  color: var(--ui-primary);
}

.filter-arrow--left {
  left: -8px;
}

.filter-arrow--right {
  right: -8px;
}

.filter-bar--fade {
  -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 36px), transparent);
  mask-image: linear-gradient(to right, #000 calc(100% - 36px), transparent);
}

.filter-chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  padding: 8px 14px;
  border-radius: 999px;
  border: 1px solid var(--ui-border-strong);
  background: var(--ui-surface);
  color: var(--ui-text);
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s var(--ui-ease), color 0.2s var(--ui-ease), border-color 0.2s var(--ui-ease), opacity 0.2s var(--ui-ease);
}

.filter-chip:hover {
  border-color: var(--ui-text-muted);
}

.filter-chip--empty:not(.filter-chip--active) {
  opacity: 0.5;
}

.filter-chip--active {
  background: var(--ui-primary);
  border-color: var(--ui-primary);
  color: #fff;
}

.filter-chip__count {
  min-width: 22px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--ui-hover);
  color: var(--ui-text-muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
  text-align: center;
}

.filter-chip--active .filter-chip__count {
  background: rgba(255, 255, 255, 0.18);
  color: #fff;
}

.type-dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

@media (max-width: 760px) {
  .segmented {
    display: none;
  }

  .notes-actions {
    width: 100%;
  }

  .notes-actions .btn {
    width: 100%;
  }

  .filter-wrap {
    margin-bottom: 22px;
  }

  .filter-bar {
    flex-wrap: nowrap;
    overflow-x: auto;
    scrollbar-width: none;
    padding-right: 34px;
  }

  .filter-bar::-webkit-scrollbar {
    display: none;
  }

  .filter-arrow {
    display: inline-flex;
  }
}

@media (max-width: 900px) {
  .notes-main {
    padding: 24px 20px 40px;
  }

  .notes-main__header {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>
