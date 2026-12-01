<template>
  <div class="settings-page">
    <div class="settings-layout">

      <!-- SIDE NAV -->
      <aside class="rail">
        <div class="rail__owner">
          <span class="rail__avatar">
            <img v-if="user.avatar" :src="user.avatar" alt="" class="rail__photo" />
            <template v-else>{{ ownerInitial }}</template>
          </span>
          <div class="rail__owner-text">
            <span class="rail__name">{{ ownerName }}</span>
            <span class="rail__email">{{ user.email }}</span>
          </div>
        </div>

        <nav class="rail__nav" aria-label="Разделы настроек">
          <a href="#space" class="rail__link">Пространство «Мы»</a>
          <a href="#types" class="rail__link">Типы заметок</a>
          <a href="#note-form" class="rail__link">Форма заметки</a>
          <a href="#defaults" class="rail__link">По умолчанию</a>
        </nav>
      </aside>

      <!-- CONTENT -->
      <form class="settings-form" @submit.prevent="save">
        <header class="page-head">
          <h1 class="page-head__title">Настройки</h1>
          <p class="page-head__hint">Что вы видите и с кем делите пространство.</p>
        </header>

        <!-- SPACE -->
        <section id="space" class="panel">
          <div class="panel__head">
            <h2 class="panel__title">Пространство «Мы»</h2>
            <span class="tag">{{ participantsLabel }}</span>
          </div>
          <p class="panel__hint">
            Люди из этого списка получат доступ к общим заметкам и календарю на вкладке «Мы».
            Пока приглашения хранятся в браузере — рассылка появится вместе с серверной группой.
          </p>

          <ul class="members">
            <li class="member">
              <span class="member__avatar member__avatar--owner">
                <img v-if="user.avatar" :src="user.avatar" alt="" class="member__photo" />
                <template v-else>{{ ownerInitial }}</template>
              </span>
              <div class="member__text">
                <span class="member__name">{{ ownerName }}</span>
                <span class="member__email">{{ user.email }}</span>
              </div>
              <span class="member__role">Владелец</span>
            </li>

            <li v-for="member in members" :key="member.email" class="member">
              <span class="member__avatar">{{ letterOf(member) }}</span>
              <div class="member__text">
                <span class="member__name">{{ member.name || member.email }}</span>
                <span class="member__email">{{ member.email }}</span>
              </div>
              <span class="member__role member__role--pending">Ожидает</span>
              <button
                  type="button"
                  class="member__remove"
                  :aria-label="'Убрать ' + member.email"
                  @click="removeMember(member)"
              >
                <AppIcon name="x" />
              </button>
            </li>
          </ul>

          <div class="invite">
            <label class="visually-hidden" for="inviteEmail">Почта участника</label>
            <input
                id="inviteEmail"
                v-model.trim="inviteEmail"
                class="input invite__input"
                type="email"
                placeholder="Почта участника"
                autocomplete="off"
                @keydown.enter.prevent="invite"
            />
            <button type="button" class="btn btn--primary invite__button" @click="invite">
              Добавить
            </button>
          </div>
          <p v-if="inviteError" class="panel__error">{{ inviteError }}</p>
        </section>

        <!-- TYPES -->
        <section id="types" class="panel">
          <div class="panel__head">
            <h2 class="panel__title">Видимые типы заметок</h2>
            <button type="button" class="panel__link" @click="toggleAllTypes">
              {{ allTypesVisible ? "Снять все" : "Выбрать все" }}
            </button>
          </div>
          <p class="panel__hint">Скрытые типы не показываются в фильтрах и списке заметок.</p>

          <div class="chips">
            <button
                v-for="type in allTypes"
                :key="type"
                type="button"
                class="chip"
                :class="{ 'chip--active': settings.visibleTypes.includes(type) }"
                :aria-pressed="settings.visibleTypes.includes(type)"
                @click="toggleType(type)"
            >
              <span class="chip__dot" :style="{ background: typeColor(type) }"></span>
              {{ typeLabel(type) }}
            </button>
          </div>
        </section>

        <!-- NOTE FORM -->
        <section id="note-form" class="panel">
          <h2 class="panel__title">Форма заметки</h2>
          <p class="panel__hint">Что показывать внутри заметки. Скрытое можно вернуть в любой момент.</p>

          <ul class="switch-list">
            <li v-for="element in allModalElements" :key="element.value" class="switch-row">
              <div class="switch-row__text">
                <span class="switch-row__title">{{ element.label }}</span>
                <span class="switch-row__hint">{{ element.hint }}</span>
              </div>
              <button
                  type="button"
                  class="switch"
                  role="switch"
                  :aria-checked="settings.visibleElements.includes(element.value)"
                  @click="toggleElement(element.value)"
              >
                <span class="switch__knob"></span>
              </button>
            </li>
          </ul>
        </section>

        <!-- DEFAULTS -->
        <section id="defaults" class="panel">
          <h2 class="panel__title">По умолчанию</h2>
          <p class="panel__hint">Как открывать список заметок. На телефоне всегда показывается список.</p>

          <div class="radio-row" role="radiogroup" aria-label="Вид заметок по умолчанию">
            <button
                v-for="view in views"
                :key="view.value"
                type="button"
                class="radio"
                role="radio"
                :aria-checked="settings.defaultView === view.value"
                :class="{ 'radio--active': settings.defaultView === view.value }"
                @click="settings.defaultView = view.value"
            >
              <span class="radio__mark"></span>
              <span class="radio__text">
                <span class="radio__title">{{ view.label }}</span>
                <span class="radio__hint">{{ view.hint }}</span>
              </span>
            </button>
          </div>
        </section>

        <transition name="save-bar">
          <div v-if="dirty" class="save-bar">
            <span class="save-bar__text">Изменения не сохранены</span>
            <div class="save-bar__actions">
              <button type="button" class="btn btn--ghost" @click="reset">Отменить</button>
              <button type="submit" class="btn btn--primary">Сохранить</button>
            </div>
          </div>
        </transition>
      </form>
    </div>
  </div>
</template>

<script>
import { getTypes } from "@/api";
import { typeLabel, typeColor } from "@/utils/labels";
import { showToast } from "@/composables/toast";
import { refreshMembers } from "@/composables/space";
import AppIcon from "@/components/AppIcon.vue";

const EMPTY_SETTINGS = {
  visibleTypes: [],
  visibleElements: ["done", "calendar", "calendarDate"],
  defaultView: "list"
};

export default {
  name: "SettingsPage",
  components: { AppIcon },

  data() {
    return {
      user: {},
      allTypes: [],
      allModalElements: [
        { value: "done", label: "Сделано", hint: "Отметка о выполнении и статус в канбане" },
        { value: "calendar", label: "В календарь", hint: "Кнопка добавления заметки в календарь" },
        { value: "calendarDate", label: "Выбор даты", hint: "Поле с датой и временем" }
      ],
      views: [
        { value: "list", label: "Список", hint: "Одна колонка, спокойный просмотр" },
        { value: "kanban", label: "Канбан", hint: "Три колонки по статусам" }
      ],
      settings: { ...EMPTY_SETTINGS, visibleTypes: [] },
      savedSettings: { ...EMPTY_SETTINGS, visibleTypes: [] },
      members: [],
      savedMembers: [],
      inviteEmail: "",
      inviteError: ""
    };
  },

  computed: {
    ownerInitial() {
      return (this.user.firstName?.[0] || this.user.email?.[0] || "?").toUpperCase();
    },

    ownerName() {
      const name = [this.user.firstName, this.user.lastName].filter(Boolean).join(" ");
      return name || "Вы";
    },

    allTypesVisible() {
      return this.allTypes.length > 0 && this.allTypes.every(t => this.settings.visibleTypes.includes(t));
    },

    participantsLabel() {
      const count = this.members.length;
      if (!count) return "Только вы";

      const mod10 = count % 10;
      const mod100 = count % 100;
      let word = "участников";
      if (mod10 === 1 && mod100 !== 11) word = "участник";
      else if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) word = "участника";

      return `+${count} ${word}`;
    },

    dirty() {
      return (
          JSON.stringify(this.settings) !== JSON.stringify(this.savedSettings) ||
          JSON.stringify(this.members) !== JSON.stringify(this.savedMembers)
      );
    }
  },

  async mounted() {
    const savedUser = localStorage.getItem("user");
    if (!savedUser) {
      this.$router.push("/login");
      return;
    }

    this.user = JSON.parse(savedUser);

    try {
      this.allTypes = await getTypes();
    } catch {
      this.allTypes = ["GAME", "HOME", "FILMS", "WISHLIST", "PARENT", "APARTMENT", "TODO", "PROJECT", "PLACE"];
    }

    const saved = JSON.parse(localStorage.getItem("settings")) || {};
    this.settings = {
      visibleTypes: saved.visibleTypes?.length ? [...saved.visibleTypes] : [...this.allTypes],
      visibleElements: saved.visibleElements?.length
          ? [...saved.visibleElements]
          : [...EMPTY_SETTINGS.visibleElements],
      defaultView: saved.defaultView || localStorage.getItem("notes:viewMode") || "list"
    };
    this.savedSettings = JSON.parse(JSON.stringify(this.settings));

    this.members = JSON.parse(localStorage.getItem("groupMembers")) || [];
    this.savedMembers = JSON.parse(JSON.stringify(this.members));
  },

  methods: {
    typeLabel,
    typeColor,

    letterOf(member) {
      return (member.name?.[0] || member.email?.[0] || "?").toUpperCase();
    },

    toggleType(type) {
      const index = this.settings.visibleTypes.indexOf(type);
      if (index === -1) this.settings.visibleTypes.push(type);
      else this.settings.visibleTypes.splice(index, 1);
    },

    toggleAllTypes() {
      this.settings.visibleTypes = this.allTypesVisible ? [] : [...this.allTypes];
    },

    toggleElement(value) {
      const list = this.settings.visibleElements;
      const index = list.indexOf(value);
      if (index === -1) list.push(value);
      else list.splice(index, 1);
    },

    invite() {
      const email = this.inviteEmail.toLowerCase();
      this.inviteError = "";

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        this.inviteError = "Проверьте адрес: нужен вид имя@домен.ru";
        return;
      }

      if (email === String(this.user.email).toLowerCase()) {
        this.inviteError = "Это ваш собственный адрес";
        return;
      }

      if (this.members.some(m => m.email.toLowerCase() === email)) {
        this.inviteError = "Этот человек уже в списке";
        return;
      }

      this.members.push({
        name: email.split("@")[0],
        email,
        status: "pending",
        invitedAt: new Date().toISOString()
      });
      this.inviteEmail = "";
      showToast("Участник добавлен в пространство", "success");
    },

    removeMember(member) {
      this.members = this.members.filter(m => m.email !== member.email);
      showToast("Участник убран из пространства");
    },

    save() {
      const current = JSON.parse(localStorage.getItem("settings")) || {};
      localStorage.setItem(
          "settings",
          JSON.stringify({
            ...current,
            visibleTypes: this.settings.visibleTypes,
            visibleElements: this.settings.visibleElements,
            defaultView: this.settings.defaultView
          })
      );

      localStorage.setItem("notes:viewMode", this.settings.defaultView);
      localStorage.setItem("groupMembers", JSON.stringify(this.members));

      this.savedSettings = JSON.parse(JSON.stringify(this.settings));
      this.savedMembers = JSON.parse(JSON.stringify(this.members));
      refreshMembers();
      showToast("Настройки сохранены", "success");
    },

    reset() {
      this.settings = JSON.parse(JSON.stringify(this.savedSettings));
      this.members = JSON.parse(JSON.stringify(this.savedMembers));
      this.inviteError = "";
    }
  }
};
</script>

<style scoped>
.settings-page {
  min-height: 100vh;
  background: var(--ui-bg);
}

.settings-layout {
  display: grid;
  grid-template-columns: 280px minmax(0, 1fr);
  gap: 32px;
  max-width: 1000px;
  margin: 0 auto;
  padding: calc(var(--ui-header-h) + 40px) 24px 96px;
  align-items: start;
}

/* Rail */
.rail {
  position: sticky;
  top: calc(var(--ui-header-h) + 24px);
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.rail__owner {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: var(--ui-surface);
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-lg);
}

.rail__avatar,
.member__avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  overflow: hidden;
  border-radius: 50%;
  background: var(--ui-sage-100);
  color: var(--ui-primary);
  font-size: 15px;
  font-weight: 700;
}

.rail__photo,
.member__photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.rail__owner-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.rail__name {
  font-size: 14px;
  font-weight: 600;
  color: var(--ui-text);
}

.rail__email {
  font-size: 12px;
  color: var(--ui-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.rail__nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.rail__link {
  padding: 9px 12px;
  border-radius: var(--ui-radius-sm);
  font-size: 14px;
  color: var(--ui-text-muted);
  text-decoration: none;
  transition: background-color 0.15s var(--ui-ease), color 0.15s var(--ui-ease);
}

.rail__link:hover {
  background: var(--ui-hover);
  color: var(--ui-text);
}

/* Form */
.settings-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.page-head__title {
  margin: 0;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--ui-text);
}

.page-head__hint {
  margin: 6px 0 0;
  font-size: 14px;
  color: var(--ui-text-muted);
}

.panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
  padding: 24px;
  background: var(--ui-surface);
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-lg);
  scroll-margin-top: calc(var(--ui-header-h) + 24px);
}

.panel__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.panel__title {
  margin: 0;
  font-size: 17px;
  font-weight: 700;
  color: var(--ui-text);
}

.panel__hint {
  margin: -6px 0 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--ui-text-muted);
  max-width: 62ch;
}

.panel__link {
  padding: 0;
  border: none;
  background: none;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-primary);
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

.panel__error {
  margin: -6px 0 0;
  font-size: 12px;
  color: #b93a3a;
}

.tag {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--ui-sage-100);
  color: var(--ui-primary);
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

/* Members */
.members {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.member {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  border-radius: var(--ui-radius-md);
  background: var(--ui-surface-muted);
}

.member__avatar--owner {
  background: var(--ui-primary);
  color: #fff;
}

.member__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  flex: 1;
}

.member__name {
  font-size: 14px;
  font-weight: 600;
  color: var(--ui-text);
}

.member__email {
  font-size: 12px;
  color: var(--ui-text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.member__role {
  font-size: 12px;
  font-weight: 600;
  color: var(--ui-primary);
  white-space: nowrap;
}

.member__role--pending {
  color: var(--ui-text-muted);
  font-weight: 500;
}

.member__remove {
  display: inline-flex;
  padding: 4px;
  border: none;
  border-radius: var(--ui-radius-sm);
  background: transparent;
  color: var(--ui-text-muted);
  cursor: pointer;
}

.member__remove :deep(.app-icon) {
  width: 16px;
  height: 16px;
}

.member__remove:hover {
  background: var(--ui-hover);
  color: #b93a3a;
}

.invite {
  display: flex;
  gap: 10px;
}

.invite__input {
  flex: 1;
  min-width: 0;
}

.invite__button {
  flex-shrink: 0;
}

/* Chips */
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.chip {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border: 1px solid var(--ui-border-strong);
  border-radius: 999px;
  background: var(--ui-surface);
  font-family: inherit;
  font-size: 14px;
  color: var(--ui-text);
  cursor: pointer;
  transition: background-color 0.15s var(--ui-ease), border-color 0.15s var(--ui-ease);
}

.chip:hover {
  border-color: var(--ui-text-muted);
}

.chip--active {
  background: var(--ui-primary);
  border-color: var(--ui-primary);
  color: #fff;
}

.chip__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

/* Switches */
.switch-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 14px;
  border-radius: var(--ui-radius-md);
  background: var(--ui-surface-muted);
}

.switch-row__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.switch-row__title {
  font-size: 14px;
  font-weight: 600;
  color: var(--ui-text);
}

.switch-row__hint {
  font-size: 12px;
  color: var(--ui-text-muted);
}

.switch {
  position: relative;
  flex-shrink: 0;
  width: 44px;
  height: 26px;
  padding: 0;
  border: 1px solid var(--ui-border-strong);
  border-radius: 999px;
  background: var(--ui-surface);
  cursor: pointer;
  transition: background-color 0.2s var(--ui-ease), border-color 0.2s var(--ui-ease);
}

.switch__knob {
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--ui-sage-400);
  transition: transform 0.2s var(--ui-ease), background-color 0.2s var(--ui-ease);
}

.switch[aria-checked="true"] {
  background: var(--ui-primary);
  border-color: var(--ui-primary);
}

.switch[aria-checked="true"] .switch__knob {
  background: #fff;
  transform: translateX(18px);
}

/* Radios */
.radio-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.radio {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 14px;
  border: 1px solid var(--ui-border-strong);
  border-radius: var(--ui-radius-md);
  background: var(--ui-surface);
  font-family: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color 0.15s var(--ui-ease), background-color 0.15s var(--ui-ease);
}

.radio:hover {
  border-color: var(--ui-text-muted);
}

.radio--active {
  border-color: var(--ui-primary);
  background: var(--ui-sage-100);
}

.radio__mark {
  position: relative;
  flex-shrink: 0;
  width: 18px;
  height: 18px;
  margin-top: 2px;
  border: 1.5px solid var(--ui-border-strong);
  border-radius: 50%;
  background: var(--ui-surface);
}

.radio--active .radio__mark {
  border-color: var(--ui-primary);
}

.radio--active .radio__mark::after {
  content: "";
  position: absolute;
  inset: 3px;
  border-radius: 50%;
  background: var(--ui-primary);
}

.radio__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.radio__title {
  font-size: 14px;
  font-weight: 600;
  color: var(--ui-text);
}

.radio__hint {
  font-size: 12px;
  color: var(--ui-text-muted);
}

/* Save bar */
.save-bar {
  position: sticky;
  bottom: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 12px 12px 12px 20px;
  border-radius: 999px;
  background: var(--ui-surface);
  border: 1px solid var(--ui-sage-300);
  box-shadow: var(--shadow-lg);
}

.save-bar__text {
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-primary);
}

.save-bar__actions {
  display: flex;
  gap: 8px;
}

.save-bar-enter-active,
.save-bar-leave-active {
  transition: opacity 0.2s var(--ui-ease), transform 0.2s var(--ui-ease);
}

.save-bar-enter-from,
.save-bar-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 860px) {
  .settings-layout {
    grid-template-columns: 1fr;
    gap: 20px;
    padding: calc(var(--ui-header-h) + 24px) 16px 80px;
  }

  .rail {
    position: static;
  }

  .rail__nav {
    flex-direction: row;
    flex-wrap: wrap;
    gap: 4px;
  }

  .rail__link {
    font-size: 13px;
    padding: 7px 10px;
    background: var(--ui-surface);
    border: 1px solid var(--ui-border);
  }

  .panel {
    padding: 20px;
  }

  .invite {
    flex-direction: column;
  }

  .radio-row {
    grid-template-columns: 1fr;
  }

  .save-bar {
    flex-direction: column;
    align-items: stretch;
    border-radius: var(--ui-radius-lg);
    padding: 14px;
  }

  .save-bar__actions .btn {
    flex: 1;
  }
}
</style>
