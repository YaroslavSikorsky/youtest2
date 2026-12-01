<template>
  <header class="app-header">
    <div class="app-header__inner">
      <router-link to="/" class="brand">МЫС.</router-link>

      <nav v-if="user" class="sections" aria-label="Разделы">
        <router-link to="/notes" class="sections__link" aria-label="Заметки">
          <AppIcon name="pencil" class="sections__icon" />
          <span class="sections__label">Заметки</span>
        </router-link>
        <router-link to="/calendar" class="sections__link" aria-label="Календарь">
          <AppIcon name="calendar" class="sections__icon" />
          <span class="sections__label">Календарь</span>
        </router-link>
      </nav>
      <div v-else></div>

      <div class="nav">
        <div v-if="user" class="space-switch" role="group" aria-label="Пространство">
          <button
              class="space-switch__item"
              :class="{ 'space-switch__item--active': space === 'me' }"
              :aria-pressed="space === 'me'"
              @click="setSpace('me')"
          >
            Я
          </button>
          <button
              class="space-switch__item"
              :class="{ 'space-switch__item--active': space === 'us' }"
              :aria-pressed="space === 'us'"
              @click="setSpace('us')"
          >
            Мы
          </button>
        </div>

        <div v-if="user" class="user-dropdown" ref="dropdownRef">
          <button class="user-trigger" :aria-expanded="dropdownOpen" aria-label="Меню аккаунта" @click="toggleDropdown">
            <span class="user-trigger__avatar">
              <img v-if="user.avatar" :src="user.avatar" alt="" class="user-trigger__photo" />
              <template v-else>{{ userInitial }}</template>
            </span>
            <span class="user-trigger__email">{{ user.email }}</span>
            <AppIcon name="chevron" class="arrow" :class="{ open: dropdownOpen }" />
          </button>

          <transition name="fade">
            <div v-if="dropdownOpen" class="dropdown-menu">
              <div class="dropdown-head">
                <span class="dropdown-head__avatar">
                  <img v-if="user.avatar" :src="user.avatar" alt="" class="user-trigger__photo" />
                  <template v-else>{{ userInitial }}</template>
                </span>
                <div class="dropdown-head__text">
                  <span class="dropdown-head__email">{{ user.email }}</span>
                  <span class="dropdown-head__hint">{{ accountHint }}</span>
                </div>
              </div>

              <div class="dropdown-divider"></div>

              <router-link to="/profile" class="dropdown-item">
                <AppIcon name="user" class="dropdown-item__icon" />
                <span>Профиль</span>
              </router-link>

              <router-link
                  v-for="item in menuItems"
                  :key="item.label"
                  :to="item.path"
                  class="dropdown-item"
              >
                <AppIcon :name="item.icon" class="dropdown-item__icon" />
                <span>{{ item.label }}</span>
              </router-link>

              <div class="dropdown-divider"></div>

              <button
                  class="dropdown-item dropdown-item--danger"
                  @click="logout"
              >
                <AppIcon name="logout" class="dropdown-item__icon" />
                <span>Выйти</span>
              </button>
            </div>
          </transition>
        </div>

        <router-link v-else to="/login" class="btn btn--primary">
          Войти
        </router-link>
      </div>
    </div>
  </header>
</template>

<script>
import AppIcon from "@/components/AppIcon.vue";
import { spaceState, setSpace as applySpace, refreshMembers } from "@/composables/space";

export default {
  name: "AppHeader",
  components: { AppIcon },
  data() {
    return {
      user: null,
      dropdownOpen: false,
      menuItems: [
        { label: "Заметки", path: "/notes", icon: "pencil" },
        { label: "Календарь", path: "/calendar", icon: "calendar" },
        { label: "Настройки", path: "/settings", icon: "settings" },
        { label: "Подписка", path: "/payment", icon: "card" }
      ]
    };
  },

  mounted() {
    this.syncUser();
    document.addEventListener("click", this.handleClickOutside);
    document.addEventListener("keydown", this.handleKeydown);
    window.addEventListener("user:updated", this.syncUser);
  },

  beforeUnmount() {
    document.removeEventListener("click", this.handleClickOutside);
    document.removeEventListener("keydown", this.handleKeydown);
    window.removeEventListener("user:updated", this.syncUser);
  },

  watch: {
    // 🔥 ключевое исправление
    $route() {
      this.syncUser();
    }
  },

  computed: {
    userInitial() {
      return this.user?.email?.[0]?.toUpperCase() ?? "?";
    },

    accountHint() {
      return this.space === "us" ? "Совместное пространство" : "Личный аккаунт";
    },

    space() {
      return spaceState.mode;
    }
  },

  methods: {
    syncUser() {
      const savedUser = localStorage.getItem("user");
      this.user = savedUser ? JSON.parse(savedUser) : null;
      refreshMembers();
    },

    toggleDropdown() {
      this.dropdownOpen = !this.dropdownOpen;
    },

    setSpace(space) {
      applySpace(space);
    },

    handleClickOutside(e) {
      const dropdown = this.$refs.dropdownRef;
      if (dropdown && !dropdown.contains(e.target)) {
        this.dropdownOpen = false;
      }
    },

    handleKeydown(e) {
      if (e.key === "Escape") this.dropdownOpen = false;
    },

    logout() {
      localStorage.removeItem("user");
      localStorage.removeItem("auth");
      this.user = null;
      this.dropdownOpen = false;
      this.$router.push("/login");
    }
  }
};
</script>

<style scoped>
.app-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: var(--ui-header-h);
  z-index: 1100;
}

.app-header__inner {
  max-width: 1280px;
  margin: 0 auto;
  height: 100%;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  padding: 0 28px;
}

.brand {
  justify-self: start;
  font-size: 26px;
  font-weight: 800;
  letter-spacing: -0.04em;
  color: var(--ui-primary);
  text-decoration: none;
}

.sections {
  display: flex;
  gap: 28px;
}

.sections__link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  font-size: 15px;
  font-weight: 500;
  color: var(--ui-text-muted);
  text-decoration: none;
  border-bottom: 2px solid transparent;
  transition: color 0.2s var(--ui-ease), border-color 0.2s var(--ui-ease);
}

.sections__icon {
  display: none;
  width: 20px;
  height: 20px;
}

.sections__link:hover {
  color: var(--ui-text);
}

.sections__link.router-link-active {
  color: var(--ui-text);
  font-weight: 600;
  border-bottom-color: var(--ui-primary);
}

.nav {
  justify-self: end;
  display: flex;
  align-items: center;
  gap: 12px;
}

.space-switch {
  display: inline-flex;
  flex-shrink: 0;
  padding: 3px;
  border-radius: 999px;
  background: var(--ui-sage-100);
}

.space-switch__item {
  border: none;
  background: transparent;
  color: var(--ui-primary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  padding: 6px 14px;
  border-radius: 999px;
  cursor: pointer;
  transition: background-color 0.2s var(--ui-ease), color 0.2s var(--ui-ease);
}

.space-switch__item--active {
  background: var(--ui-primary);
  color: #fff;
}

.user-dropdown {
  position: relative;
  display: inline-block;
  flex-shrink: 0;
}

.user-trigger {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 5px 12px 5px 5px;
  border: 1px solid var(--ui-border-strong);
  border-radius: 999px;
  background: var(--ui-surface);
  color: var(--ui-text);
  font-family: inherit;
  font-size: 14px;
  cursor: pointer;
  transition: background-color 0.2s var(--ui-ease), border-color 0.2s var(--ui-ease);
}

.user-trigger:hover {
  background: var(--ui-hover);
  border-color: var(--ui-text-muted);
}

.user-trigger[aria-expanded="true"] {
  background: var(--ui-sage-100);
  border-color: var(--ui-sage-300);
}

.user-trigger__avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  overflow: hidden;
  border-radius: 50%;
  background: var(--ui-primary);
  color: #fff;
  font-size: 13px;
  font-weight: 600;
}

.user-trigger__photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-trigger__email {
  max-width: 180px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.arrow {
  width: 16px;
  height: 16px;
  color: var(--ui-text-muted);
  transition: transform 0.2s var(--ui-ease);
}

.arrow.open {
  transform: rotate(180deg);
}

.dropdown-menu {
  position: absolute;
  top: calc(100% + 10px);
  right: 0;
  left: auto;
  width: 268px;
  background: var(--ui-surface);
  border: 1px solid var(--ui-border);
  border-radius: 18px;
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  padding: 8px;
  z-index: 2000;
  overflow: hidden;
  transform-origin: top right;
}

.dropdown-head {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px 10px;
}

.dropdown-head__avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 50%;
  background: var(--ui-sage-100);
  color: var(--ui-primary);
  font-size: 14px;
  font-weight: 700;
}

.dropdown-head__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.dropdown-head__email {
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dropdown-head__hint {
  font-size: 12px;
  color: var(--ui-text-muted);
}

.dropdown-divider {
  height: 1px;
  margin: 6px 4px;
  background: var(--ui-border);
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.2s var(--ui-ease), transform 0.2s var(--ui-ease);
}
.fade-enter-from, .fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}

.dropdown-item {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  padding: 9px 10px;
  border: none;
  background: transparent;
  border-radius: 10px;
  font-family: inherit;
  font-size: 14px;
  font-weight: 500;
  color: var(--ui-text);
  text-align: left;
  text-decoration: none;
  cursor: pointer;
  transition: background-color 0.15s var(--ui-ease), color 0.15s var(--ui-ease);
}

.dropdown-item__icon {
  width: 18px;
  height: 18px;
  flex-shrink: 0;
  color: var(--ui-text-muted);
  transition: color 0.15s var(--ui-ease);
}

.dropdown-item:hover {
  background: var(--ui-hover);
}

.dropdown-item:hover .dropdown-item__icon {
  color: var(--ui-primary);
}

.dropdown-item.router-link-active {
  background: var(--ui-sage-100);
  color: var(--ui-primary);
}

.dropdown-item.router-link-active .dropdown-item__icon {
  color: var(--ui-primary);
}

.dropdown-item:focus-visible {
  outline: 2px solid var(--ui-primary);
  outline-offset: -2px;
}

.dropdown-item--danger,
.dropdown-item--danger .dropdown-item__icon {
  color: #b93a3a;
}

.dropdown-item--danger:hover {
  background: rgba(185, 58, 58, 0.08);
}

@media (max-width: 760px) {
  .app-header__inner {
    grid-template-columns: auto 1fr auto;
    gap: 8px;
    padding: 0 12px;
  }

  .brand {
    font-size: 22px;
  }

  .sections {
    justify-self: center;
    gap: 4px;
  }

  .sections__label {
    display: none;
  }

  .sections__icon {
    display: inline-flex;
  }

  .sections__link {
    padding: 8px;
    border-bottom: none;
    border-radius: var(--ui-radius-sm);
  }

  .sections__link.router-link-active {
    border-bottom-color: transparent;
    background: var(--ui-sage-100);
    color: var(--ui-primary);
  }

  .nav {
    gap: 8px;
  }

  .space-switch {
    padding: 2px;
  }

  .space-switch__item {
    padding: 6px 10px;
    font-size: 12px;
  }

  .user-trigger {
    gap: 0;
    padding: 4px;
    border-color: transparent;
    background: transparent;
  }

  .user-trigger__email,
  .arrow {
    display: none;
  }

  .user-trigger__avatar {
    width: 32px;
    height: 32px;
  }
}
</style>
