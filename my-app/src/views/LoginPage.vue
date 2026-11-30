<template>
  <div class="auth-page">
    <div class="auth-card">
      <section class="auth-art">
        <WaveArt />
        <div class="auth-art__brand">
          <span class="auth-art__wordmark">МЫС.</span>
          <span class="auth-art__slogan">Место, где живут ваши мысли</span>
        </div>
      </section>

      <section class="auth-form-wrap">
        <h2 class="auth-title">С возвращением.</h2>
        <p class="auth-sub">Войдите в своё пространство</p>

        <form @submit.prevent="handleLogin" class="auth-form">
          <label class="field">
            <span class="field__label">Электронная почта</span>
            <input v-model="email" type="email" name="email" autocomplete="email" class="input" placeholder="mail@example.ru" required />
          </label>

          <label class="field">
            <span class="field__label">Пароль</span>
            <input v-model="password" type="password" name="password" autocomplete="current-password" class="input" placeholder="Введите пароль" required />
          </label>

          <button class="btn btn--primary btn--full" type="submit">Войти</button>
        </form>

        <div class="auth-divider"></div>

        <p class="auth-footer">Ещё нет аккаунта?</p>
        <router-link to="/register" class="btn btn--outline btn--full">Создать аккаунт</router-link>
      </section>
    </div>
  </div>
</template>

<script>
import WaveArt from "@/components/WaveArt.vue";
import { API_URL } from "@/api";
import { showToast } from "@/composables/toast";

export default {
  components: { WaveArt },
  data() {
    return { email: "", password: "" };
  },
  methods: {
    async handleLogin() {
      try {
        const res = await fetch(`${API_URL}/notes/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: this.email, password: this.password }),
        });

        if (!res.ok) {
          showToast(await res.text(), "error");
          return;
        }

        const user = await res.json();
        localStorage.setItem("auth", "true");
        localStorage.setItem("user", JSON.stringify(user));
        this.$router.push("/notes");
      } catch (e) {
        console.error(e);
        showToast("Ошибка сервера", "error");
      }
    },
  },
};
</script>

<style scoped>
.auth-page {
  min-height: 100vh;
  background: var(--ui-bg);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
}

.auth-card {
  width: 100%;
  max-width: 920px;
  min-height: 540px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  background: var(--ui-surface);
  border-radius: 28px;
  box-shadow: var(--shadow-md);
  overflow: hidden;
}

.auth-art {
  position: relative;
  background: var(--ui-sage-100);
  overflow: hidden;
}

.auth-art__brand {
  position: absolute;
  left: 40px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-width: 60%;
}

.auth-art__wordmark {
  font-size: 76px;
  font-weight: 800;
  line-height: 0.9;
  letter-spacing: -0.04em;
  color: var(--ui-primary);
}

.auth-art__slogan {
  font-size: 15px;
  color: var(--ui-primary);
}

.auth-form-wrap {
  padding: 48px 44px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.auth-title {
  font-size: 30px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--ui-primary);
}

.auth-sub {
  margin-top: 6px;
  margin-bottom: 28px;
  font-size: 15px;
  color: var(--ui-text-muted);
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.field__label {
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-text-muted);
}

.auth-divider {
  height: 1px;
  background: var(--ui-border);
  margin: 28px 0 20px;
}

.auth-footer {
  text-align: center;
  font-size: 14px;
  color: var(--ui-text-muted);
  margin-bottom: 12px;
}

@media (max-width: 760px) {
  .auth-card {
    grid-template-columns: 1fr;
    min-height: auto;
  }

  .auth-art {
    height: 200px;
  }

  .auth-art__wordmark {
    font-size: 52px;
  }

  .auth-form-wrap {
    padding: 32px 24px;
  }
}
</style>
