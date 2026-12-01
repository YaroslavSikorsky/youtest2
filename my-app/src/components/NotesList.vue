<template>
  <div class="notes-list">
    <!-- Загрузка -->
    <div v-if="loading" class="notes-grid" aria-busy="true" aria-label="Загрузка заметок">
      <div v-for="n in 6" :key="n" class="skeleton-card"></div>
    </div>

    <!-- Ошибка -->
    <div v-else-if="error" class="notes-error">
      {{ error }}
      <button class="btn-retry" @click="reload">Попробовать снова</button>
    </div>

    <!-- Пустой список -->
    <div v-else-if="visibleNotes.length === 0" class="notes-empty">
      <div class="empty-icon">
        <AppIcon :name="sharedOnly ? 'user' : 'file'" />
      </div>
      <p class="empty-title">{{ sharedOnly ? "Здесь пока пусто" : "Заметок пока нет" }}</p>
      <p class="empty-subtitle">
        {{
          sharedOnly
              ? "Откройте свою заметку и включите «Общая с пространством» — она появится здесь"
              : "Первая мысль, задача или план появятся здесь"
        }}
      </p>
      <button v-if="!sharedOnly" class="btn btn--primary empty-action" @click="$emit('create')">
        Создать первую заметку
      </button>
    </div>

    <!-- Список заметок -->
    <div v-else class="notes-grid">
      <NoteCard
          v-for="note in visibleNotes"
          :key="note.id"
          :note="note"
          @open="openNote"
      />
    </div>

    <!-- Модальное окно -->
    <NoteDetailsModal
        v-if="activeNote"
        :note="activeNote"
        @close="closeNote"
        @changed="reload"
    />
  </div>
</template>

<script>
import { getNotes } from "@/api";
import NoteCard from "./NoteCard.vue";
import NoteDetailsModal from "./NoteDetailsModal.vue";
import AppIcon from "@/components/AppIcon.vue";
import { isPendingDelete } from "@/composables/pendingDelete";
import { spaceState, isNoteShared } from "@/composables/space";

export default {
  name: "NotesList",
  components: { NoteCard, NoteDetailsModal, AppIcon },
  emits: ["create"],

  computed: {
    visibleNotes() {
      const notes = this.notes.filter(n => !isPendingDelete(n.id));
      if (!this.sharedOnly) return notes;
      void spaceState.sharedVersion;
      return notes.filter(n => isNoteShared(n.id));
    }
  },

  props: {
    userId: {
      type: String,
      required: true
    },
    type: {
      type: String,
      default: ""
    },
    refreshKey: {
      type: Number,
      default: 0
    },
    sharedOnly: {
      type: Boolean,
      default: false
    }
  },

  data() {
    return {
      notes: [],
      activeNote: null,
      loading: false,
      error: null
    };
  },

  watch: {
    userId: "reload",
    type: "reload",
    refreshKey: "reload"
  },

  mounted() {
    this.reload();
  },

  methods: {
    async reload() {
      if (!this.userId) {
        console.warn("NotesList: userId не указан");
        return;
      }

      this.loading = true;
      this.error = null;

      try {
        this.notes = await getNotes(this.userId, this.type);
      } catch (error) {
        console.error("Ошибка загрузки заметок:", error);
        this.error = "Не удалось загрузить заметки";
        this.notes = [];
      } finally {
        this.loading = false;
      }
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
.notes-list {
  min-height: 300px;
}

/* GRID */
.notes-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
  padding-bottom: 40px;
}

/* LOADING */
.notes-loading {
  text-align: center;
  padding: 80px 20px;
  color: var(--ui-text-muted);
  font-size: 16px;
}

/* ERROR */
.notes-error {
  text-align: center;
  padding: 60px 20px;
  color: #d64545;
  font-size: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  align-items: center;
}

.btn-retry {
  background: var(--ui-primary);
  color: #fff;
  border: none;
  padding: 10px 24px;
  border-radius: var(--ui-radius-md);
  cursor: pointer;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  transition: background-color 0.2s var(--ui-ease), transform 0.2s var(--ui-ease), box-shadow 0.2s var(--ui-ease);
}

.btn-retry:hover {
  background: var(--ui-primary-600);
  transform: translateY(-1px);
  box-shadow: var(--shadow-md);
}

/* EMPTY STATE */
.notes-empty {
  text-align: center;
  padding: 80px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: var(--ui-hover);
  color: var(--ui-text-muted);
  margin-bottom: 8px;
}

.empty-icon .app-icon {
  width: 30px;
  height: 30px;
}

.empty-action {
  margin-top: 8px;
}

.skeleton-card {
  height: 150px;
  border-radius: var(--ui-radius-lg);
  background: var(--ui-hover);
  border: 1px solid var(--ui-border);
  animation: skeleton-pulse 1.6s var(--ui-ease) infinite;
}

@keyframes skeleton-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.55; }
}

.empty-title {
  font-size: 20px;
  font-weight: 650;
  letter-spacing: -0.01em;
  color: var(--ui-text);
  margin: 0;
}

.empty-subtitle {
  font-size: 14px;
  color: var(--ui-text-muted);
  margin: 0;
}

/* MOBILE */
@media (max-width: 768px) {
  .notes-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
}
</style>