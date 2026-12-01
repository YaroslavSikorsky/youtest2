<template>
  <div class="profile-page">
    <div class="profile-layout">

      <!-- IDENTITY RAIL -->
      <aside class="identity">
        <div class="identity__card">
          <div class="identity__avatar">
            <button type="button" class="identity__mark" aria-label="Изменить фото профиля" @click="pickAvatar">
              <img v-if="draft.avatar" :src="draft.avatar" alt="" class="identity__photo" />
              <span v-else class="identity__monogram">{{ initials || emailInitial }}</span>
              <span class="identity__mark-hint">Изменить</span>
            </button>

            <button
                v-if="draft.avatar"
                type="button"
                class="identity__remove"
                @click="removeAvatar"
            >
              Убрать фото
            </button>
            <p v-else class="identity__hint">JPG, PNG или WebP до 5 МБ</p>

            <input
                ref="avatarInput"
                class="visually-hidden"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                @change="onAvatarPick"
            />
          </div>

          <h1 class="identity__name">{{ displayName }}</h1>
          <p class="identity__email">{{ user.email }}</p>

          <div class="identity__tags">
            <span class="tag">{{ spaceLabel }}</span>
            <span class="tag tag--quiet">Бесплатный план</span>
          </div>

          <dl class="identity__meta">
            <div class="meta-row">
              <dt>На сайте с</dt>
              <dd>{{ memberSince }}</dd>
            </div>
            <div class="meta-row">
              <dt>ID</dt>
              <dd class="meta-row__id">{{ shortId }}</dd>
            </div>
          </dl>

          <div class="identity__links">
            <router-link to="/settings" class="identity__link">Настройки</router-link>
            <router-link to="/payment" class="identity__link">Подписка</router-link>
          </div>
        </div>
      </aside>

      <!-- EDITABLE FORM -->
      <form class="profile-form" @submit.prevent="save">
        <header class="form-head">
          <div>
            <h2 class="form-head__title">Профиль</h2>
            <p class="form-head__hint">Как вас видят в заметках и календаре. Пока видно только вам.</p>
          </div>
        </header>

        <section class="panel">
          <h3 class="panel__title">Личные данные</h3>

          <div class="grid-2">
            <div class="field">
              <label class="field__label" for="firstName">Имя</label>
              <input
                  id="firstName"
                  v-model.trim="draft.firstName"
                  class="input"
                  type="text"
                  maxlength="40"
                  autocomplete="given-name"
                  placeholder="Как к вам обращаться"
              />
            </div>

            <div class="field">
              <label class="field__label" for="lastName">Фамилия</label>
              <input
                  id="lastName"
                  v-model.trim="draft.lastName"
                  class="input"
                  type="text"
                  maxlength="40"
                  autocomplete="family-name"
                  placeholder="Необязательно"
              />
            </div>
          </div>

          <div class="grid-2">
            <div class="field">
              <label class="field__label" for="dateBirthday">Дата рождения</label>
              <input
                  id="dateBirthday"
                  v-model="draft.dateBirthday"
                  class="input"
                  type="date"
                  :max="today"
                  :aria-invalid="Boolean(errors.dateBirthday)"
              />
              <p v-if="errors.dateBirthday" class="field__error">{{ errors.dateBirthday }}</p>
              <p v-else class="field__hint">Пригодится для напоминаний о днях рождения близких.</p>
            </div>

            <div class="field">
              <label class="field__label" for="city">Город</label>
              <input
                  id="city"
                  v-model.trim="draft.city"
                  class="input"
                  type="text"
                  maxlength="40"
                  autocomplete="address-level2"
                  placeholder="Например, Москва"
              />
            </div>
          </div>
        </section>

        <section class="panel">
          <h3 class="panel__title">О себе</h3>

          <div class="field">
            <label class="field__label" for="bio">Заметка о себе</label>
            <textarea
                id="bio"
                v-model="draft.bio"
                class="input textarea"
                rows="3"
                maxlength="160"
                placeholder="Пара слов о том, что для вас важно"
            ></textarea>
            <div class="field__foot">
              <span class="field__hint">Пока её видите только вы.</span>
              <span class="field__count">{{ (draft.bio || "").length }}/160</span>
            </div>
          </div>
        </section>

        <section class="panel">
          <h3 class="panel__title">Напоминания</h3>
          <p class="panel__hint">Приходят на {{ user.email }}. Отключить можно в любой момент.</p>

          <ul class="switch-list">
            <li class="switch-row">
              <div class="switch-row__text">
                <span class="switch-row__title">События календаря</span>
                <span class="switch-row__hint">За день до дня рождения и семейной даты</span>
              </div>
              <button
                  type="button"
                  class="switch"
                  role="switch"
                  :aria-checked="notifications.events"
                  @click="notifications.events = !notifications.events"
              >
                <span class="switch__knob"></span>
              </button>
            </li>

            <li class="switch-row">
              <div class="switch-row__text">
                <span class="switch-row__title">Заметки с датой</span>
                <span class="switch-row__hint">Утром в день, на который назначена заметка</span>
              </div>
              <button
                  type="button"
                  class="switch"
                  role="switch"
                  :aria-checked="notifications.notes"
                  @click="notifications.notes = !notifications.notes"
              >
                <span class="switch__knob"></span>
              </button>
            </li>
          </ul>
        </section>

        <section class="panel panel--account">
          <h3 class="panel__title">Аккаунт</h3>

          <div class="account-row">
            <div class="account-row__text">
              <span class="account-row__label">Почта</span>
              <span class="account-row__value">{{ user.email }}</span>
            </div>
            <span class="account-row__note">Смена почты — в настройках</span>
          </div>

          <div class="account-row">
            <div class="account-row__text">
              <span class="account-row__label">Пароль</span>
              <span class="account-row__value">••••••••</span>
            </div>
            <button type="button" class="btn btn--ghost account-row__action" disabled>
              Сменить пароль
            </button>
          </div>
        </section>

        <p class="storage-note">
          Пока изменения сохраняются в этом браузере. После появления серверного профиля они переедут в аккаунт.
        </p>

        <transition name="save-bar">
          <div v-if="dirty" class="save-bar">
            <span class="save-bar__text">Изменения не сохранены</span>
            <div class="save-bar__actions">
              <button type="button" class="btn btn--ghost" @click="reset">Отменить</button>
              <button type="submit" class="btn btn--primary" :disabled="!isValid">Сохранить</button>
            </div>
          </div>
        </transition>
      </form>
    </div>
  </div>
</template>

<script>
import { showToast } from "@/composables/toast";

const EMPTY_DRAFT = {
  firstName: "",
  lastName: "",
  dateBirthday: "",
  city: "",
  bio: "",
  avatar: ""
};

export default {
  name: "UserProfile",

  data() {
    return {
      user: {},
      draft: { ...EMPTY_DRAFT },
      savedDraft: { ...EMPTY_DRAFT },
      notifications: { events: true, notes: false },
      savedNotifications: { events: true, notes: false },
      space: localStorage.getItem("space:mode") || "me"
    };
  },

  computed: {
    initials() {
      const f = this.draft.firstName?.[0] || "";
      const l = this.draft.lastName?.[0] || "";
      return (f + l).toUpperCase();
    },

    emailInitial() {
      return this.user.email?.[0]?.toUpperCase() ?? "?";
    },

    displayName() {
      const name = [this.draft.firstName, this.draft.lastName].filter(Boolean).join(" ");
      return name || "Без имени";
    },

    spaceLabel() {
      return this.space === "us" ? "Совместное пространство" : "Личное пространство";
    },

    memberSince() {
      const value = this.user.createdAt;
      if (!value) return "—";
      const date = new Date(value);
      if (Number.isNaN(date.getTime())) return "—";
      return new Intl.DateTimeFormat("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(date);
    },

    shortId() {
      return this.user.id ? String(this.user.id).slice(0, 8) : "—";
    },

    today() {
      return new Date().toISOString().slice(0, 10);
    },

    errors() {
      const errors = {};
      if (this.draft.dateBirthday && this.draft.dateBirthday > this.today) {
        errors.dateBirthday = "Дата не может быть в будущем";
      }
      return errors;
    },

    isValid() {
      return Object.keys(this.errors).length === 0;
    },

    dirty() {
      if (!this.user) return false;
      const fields =
          JSON.stringify(this.draft) !== JSON.stringify(this.savedDraft) ||
          JSON.stringify(this.notifications) !== JSON.stringify(this.savedNotifications);
      return fields;
    }
  },

  mounted() {
    window.addEventListener("beforeunload", this.warnUnsaved);
    this.load();
  },

  beforeUnmount() {
    window.removeEventListener("beforeunload", this.warnUnsaved);
  },

  methods: {
    load() {
      const savedUser = localStorage.getItem("user");
      if (!savedUser) {
        this.$router.push("/login");
        return;
      }

      this.user = JSON.parse(savedUser);

      const draft = { ...EMPTY_DRAFT };
      Object.keys(EMPTY_DRAFT).forEach(key => {
        if (this.user[key]) draft[key] = this.user[key];
      });

      this.draft = draft;
      this.savedDraft = { ...draft };

      const savedNotifications = JSON.parse(localStorage.getItem("settings"))?.notifications;
      if (savedNotifications) {
        this.notifications = { ...this.notifications, ...savedNotifications };
      }
      this.savedNotifications = { ...this.notifications };
    },

    save() {
      if (!this.isValid) return;

      const settings = JSON.parse(localStorage.getItem("settings")) || {};
      localStorage.setItem("settings", JSON.stringify({ ...settings, notifications: this.notifications }));

      const updatedUser = {
        ...this.user,
        ...this.draft
      };

      this.user = updatedUser;
      localStorage.setItem("user", JSON.stringify(updatedUser));
      this.savedDraft = { ...this.draft };
      this.savedNotifications = { ...this.notifications };

      window.dispatchEvent(new CustomEvent("user:updated"));
      showToast("Профиль сохранён", "success");
    },

    reset() {
      this.draft = { ...this.savedDraft };
      this.notifications = { ...this.savedNotifications };
    },

    pickAvatar() {
      this.$refs.avatarInput?.click();
    },

    removeAvatar() {
      this.draft.avatar = "";
    },

    async onAvatarPick(event) {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;

      if (!file.type.startsWith("image/")) {
        showToast("Нужен файл изображения", "error");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        showToast("Файл больше 5 МБ", "error");
        return;
      }

      try {
        this.draft.avatar = await this.makeAvatar(file);
      } catch {
        showToast("Не удалось обработать фото", "error");
      }
    },

    makeAvatar(file) {
      return new Promise((resolve, reject) => {
        const objectUrl = URL.createObjectURL(file);
        const image = new Image();

        image.onload = () => {
          const side = Math.min(image.width, image.height);
          const size = 512;
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;

          canvas
              .getContext("2d")
              .drawImage(
                  image,
                  (image.width - side) / 2,
                  (image.height - side) / 2,
                  side,
                  side,
                  0,
                  0,
                  size,
                  size
              );

          URL.revokeObjectURL(objectUrl);
          resolve(canvas.toDataURL("image/jpeg", 0.85));
        };

        image.onerror = () => {
          URL.revokeObjectURL(objectUrl);
          reject(new Error("decode-error"));
        };

        image.src = objectUrl;
      });
    },

    warnUnsaved(event) {
      if (!this.dirty) return;
      event.preventDefault();
      event.returnValue = "";
    }
  }
};
</script>

<style scoped>
.profile-page {
  min-height: 100vh;
  background: var(--ui-bg);
}

.profile-layout {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  gap: 32px;
  max-width: 1060px;
  margin: 0 auto;
  padding: calc(var(--ui-header-h) + 40px) 24px 96px;
  align-items: start;
}

/* Identity */
.identity {
  position: sticky;
  top: calc(var(--ui-header-h) + 24px);
}

.identity__card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 28px 24px;
  background: var(--ui-surface);
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-lg);
  box-shadow: var(--shadow-sm);
}

.identity__avatar {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.identity__mark {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 76px;
  height: 76px;
  padding: 0;
  overflow: hidden;
  border: none;
  border-radius: 24px;
  background: linear-gradient(150deg, var(--ui-sage-100), var(--ui-sage-300));
  cursor: pointer;
}

.identity__mark:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: 2px;
}

.identity__photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.identity__mark-hint {
  position: absolute;
  inset: auto 0 0 0;
  padding: 4px 0;
  font-size: 11px;
  font-weight: 600;
  color: #fff;
  background: rgba(52, 69, 54, 0.72);
  opacity: 0;
  transition: opacity 0.2s var(--ui-ease);
}

.identity__mark:hover .identity__mark-hint,
.identity__mark:focus-visible .identity__mark-hint {
  opacity: 1;
}

.identity__remove,
.identity__hint {
  font-size: 12px;
  color: var(--ui-text-muted);
}

.identity__remove {
  padding: 0;
  border: none;
  background: none;
  font-family: inherit;
  color: var(--ui-text-muted);
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
}

.identity__remove:hover {
  color: var(--ui-text);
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

.identity__monogram {
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ui-primary);
}

.identity__name {
  margin: 0;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ui-text);
}

.identity__email {
  margin: 0;
  font-size: 14px;
  color: var(--ui-text-muted);
  overflow-wrap: anywhere;
}

.identity__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.tag {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--ui-sage-100);
  color: var(--ui-primary);
  font-size: 12px;
  font-weight: 600;
}

.tag--quiet {
  background: var(--ui-surface-muted);
  border: 1px solid var(--ui-border);
  color: var(--ui-text-muted);
  font-weight: 500;
}

.identity__meta {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 6px 0 0;
  padding-top: 16px;
  border-top: 1px solid var(--ui-border);
}

.meta-row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
}

.meta-row dt {
  color: var(--ui-text-muted);
}

.meta-row dd {
  margin: 0;
  color: var(--ui-text);
  font-weight: 500;
}

.meta-row__id {
  font-variant-numeric: tabular-nums;
}

.identity__links {
  display: flex;
  gap: 8px;
  padding-top: 16px;
  border-top: 1px solid var(--ui-border);
}

.identity__link {
  padding: 8px 12px;
  border-radius: var(--ui-radius-sm);
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-primary);
  text-decoration: none;
  background: var(--ui-surface-muted);
  transition: background-color 0.2s var(--ui-ease);
}

.identity__link:hover {
  background: var(--ui-sage-100);
}

/* Form */
.profile-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
}

.form-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
}

.form-head__title {
  margin: 0;
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--ui-text);
}

.form-head__hint {
  margin: 6px 0 0;
  font-size: 14px;
  color: var(--ui-text-muted);
}

.panel {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 24px;
  background: var(--ui-surface);
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-lg);
}

.panel__title {
  margin: 0;
  font-size: 16px;
  font-weight: 700;
  color: var(--ui-text);
}

.panel__hint {
  margin: -10px 0 0;
  font-size: 13px;
  color: var(--ui-text-muted);
}

.grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.field__label {
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-text);
}

.field__hint,
.field__count {
  font-size: 12px;
  color: var(--ui-text-muted);
}

.field__error {
  font-size: 12px;
  color: #b93a3a;
}

.field__foot {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.textarea {
  min-height: 88px;
  resize: vertical;
  line-height: 1.5;
  padding-top: 12px;
}

/* Switches */
.switch-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.switch-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px;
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

/* Account */
.panel--account {
  gap: 14px;
}

.account-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 16px;
  border-radius: var(--ui-radius-md);
  background: var(--ui-surface-muted);
}

.account-row__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.account-row__label {
  font-size: 12px;
  color: var(--ui-text-muted);
}

.account-row__value {
  font-size: 14px;
  font-weight: 600;
  color: var(--ui-text);
  overflow-wrap: anywhere;
}

.account-row__note {
  font-size: 12px;
  color: var(--ui-text-muted);
  white-space: nowrap;
}

.account-row__action {
  flex-shrink: 0;
  font-size: 13px;
}

.storage-note {
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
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

.save-bar-enter-active,
.save-bar-leave-active {
  transition: opacity 0.2s var(--ui-ease), transform 0.2s var(--ui-ease);
}

.save-bar-enter-from,
.save-bar-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

.save-bar__actions {
  display: flex;
  gap: 8px;
}

@media (max-width: 900px) {
  .profile-layout {
    grid-template-columns: 1fr;
    gap: 20px;
    padding: calc(var(--ui-header-h) + 24px) 16px 80px;
  }

  .identity {
    position: static;
  }

  .identity__card {
    padding: 22px 20px;
  }

  .form-head {
    flex-direction: column;
    align-items: flex-start;
  }

  .grid-2 {
    grid-template-columns: 1fr;
  }

  .panel {
    padding: 20px;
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
