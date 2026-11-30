<template>
  <div class="toast-host" aria-live="polite">
    <transition-group name="toast">
      <div
          v-for="t in toastState.items"
          :key="t.id"
          class="toast"
          :class="`toast--${t.type}`"
          role="status"
      >
        <span class="toast__text">{{ t.message }}</span>
        <button
            v-if="t.action"
            class="toast__action"
            @click="runAction(t)"
        >
          {{ t.action.label }}
        </button>
        <button class="toast__close" aria-label="Закрыть" @click="dismissToast(t.id)">
          <AppIcon name="x" />
        </button>
      </div>
    </transition-group>
  </div>
</template>

<script>
import AppIcon from "@/components/AppIcon.vue";
import { toastState, dismissToast } from "@/composables/toast";

export default {
  name: "ToastHost",
  components: { AppIcon },
  data() {
    return { toastState };
  },
  methods: {
    dismissToast,

    runAction(t) {
      t.action.onClick();
      dismissToast(t.id);
    }
  }
};
</script>

<style scoped>
.toast-host {
  position: fixed;
  right: 20px;
  bottom: 20px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  z-index: 3000;
  max-width: calc(100vw - 40px);
}

.toast {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 260px;
  padding: 12px 14px 12px 16px;
  background: var(--ui-primary);
  color: #fff;
  border-radius: var(--ui-radius-md);
  box-shadow: var(--shadow-lg);
  font-size: 14px;
  line-height: 1.4;
}

.toast--error {
  background: #b93a3a;
}

.toast--success {
  background: #1d6b4a;
}

.toast__text {
  flex: 1;
}

.toast__action {
  background: transparent;
  border: none;
  color: #fff;
  font-family: inherit;
  font-size: 14px;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
  cursor: pointer;
  padding: 2px 4px;
}

.toast__close {
  display: inline-flex;
  background: transparent;
  border: none;
  color: inherit;
  opacity: 0.7;
  cursor: pointer;
  padding: 2px;
  border-radius: var(--ui-radius-sm);
}

.toast__close:hover {
  opacity: 1;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.2s var(--ui-ease), transform 0.2s var(--ui-ease);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(8px);
}
</style>
