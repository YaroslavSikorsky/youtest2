<template>
  <div class="space-strip" :class="{ 'space-strip--empty': !members.length }">
    <div class="space-strip__people">
      <span v-if="members.length" class="space-strip__avatars">
        <span class="space-strip__avatar space-strip__avatar--owner">
          <img v-if="user.avatar" :src="user.avatar" alt="" class="space-strip__photo" />
          <template v-else>{{ ownerInitial }}</template>
        </span>
        <span
            v-for="member in members.slice(0, 3)"
            :key="member.email"
            class="space-strip__avatar"
            :title="member.email"
        >
          {{ letterOf(member) }}
        </span>
        <span v-if="members.length > 3" class="space-strip__avatar space-strip__avatar--more">
          +{{ members.length - 3 }}
        </span>
      </span>
      <span v-else class="space-strip__add" aria-hidden="true">+</span>

      <div class="space-strip__text">
        <span class="space-strip__title">
          {{ members.length ? "Общее пространство" : "Пространство «Мы» пока пустое" }}
        </span>
        <span class="space-strip__hint">
          {{
            members.length
                ? "Общие заметки и календарь видны вам и участникам."
                : "Добавьте участника в настройках — и делитесь заметками и событиями."
          }}
        </span>
      </div>
    </div>

    <router-link to="/settings#space" class="space-strip__link">
      {{ members.length ? "Участники" : "Добавить участника" }}
    </router-link>
  </div>
</template>

<script>
import { spaceState, refreshMembers } from "@/composables/space";

export default {
  name: "SpaceStrip",

  mounted() {
    refreshMembers();
  },

  computed: {
    members() {
      return spaceState.members;
    },

    user() {
      try {
        return JSON.parse(localStorage.getItem("user")) || {};
      } catch {
        return {};
      }
    },

    ownerInitial() {
      return (this.user.firstName?.[0] || this.user.email?.[0] || "?").toUpperCase();
    }
  },

  methods: {
    letterOf(member) {
      return (member.name?.[0] || member.email?.[0] || "?").toUpperCase();
    }
  }
};
</script>

<style scoped>
.space-strip {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 20px;
  padding: 14px 18px;
  border: 1px solid var(--ui-sage-300);
  border-radius: var(--ui-radius-lg);
  background: var(--ui-sage-100);
}

.space-strip--empty {
  background: var(--ui-surface);
  border-color: var(--ui-border);
  border-style: dashed;
}

.space-strip__people {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.space-strip__avatars {
  display: flex;
  flex-shrink: 0;
}

.space-strip__add {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 32px;
  height: 32px;
  border: 1px dashed var(--ui-sage-300);
  border-radius: 50%;
  color: var(--ui-primary);
  font-size: 18px;
  font-weight: 600;
  line-height: 1;
}

.space-strip__avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  margin-left: -8px;
  overflow: hidden;
  border: 2px solid var(--ui-surface);
  border-radius: 50%;
  background: var(--ui-sage-300);
  color: var(--ui-primary);
  font-size: 12px;
  font-weight: 700;
}

.space-strip__avatar:first-child {
  margin-left: 0;
}

.space-strip__avatar--owner {
  background: var(--ui-primary);
  color: #fff;
}

.space-strip__avatar--more {
  background: var(--ui-surface);
  border-color: var(--ui-sage-300);
  font-size: 11px;
}

.space-strip__photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.space-strip__text {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.space-strip__title {
  font-size: 14px;
  font-weight: 600;
  color: var(--ui-text);
}

.space-strip__hint {
  font-size: 12px;
  color: var(--ui-text-muted);
}

.space-strip__link {
  flex-shrink: 0;
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-primary);
  text-decoration: none;
  white-space: nowrap;
}

.space-strip__link:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media (max-width: 640px) {
  .space-strip {
    align-items: flex-start;
    flex-direction: column;
    gap: 10px;
  }
}
</style>
