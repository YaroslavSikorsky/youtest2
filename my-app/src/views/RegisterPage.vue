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
        <h2 class="auth-title">Создайте пространство.</h2>
        <p class="auth-sub">Личные заметки и общие планы в одном месте</p>

        <form @submit.prevent="handleRegister" class="auth-form">
          <label class="field">
            <span class="field__label">Электронная почта</span>
            <input
                v-model="email"
                type="email"
                name="email"
                autocomplete="email"
                class="input"
                placeholder="mail@example.ru"
                required
            />
          </label>

          <label class="field">
            <span class="field__label">Пароль</span>
            <input
                v-model="password"
                type="password"
                name="password"
                autocomplete="new-password"
                class="input"
                placeholder="Придумайте пароль"
                required
            />
          </label>

          <div v-if="error" class="auth-error">
            {{ error }}
          </div>

          <button
              class="btn btn--primary btn--full"
              type="submit"
              :disabled="loading"
          >
            {{ loading ? "Регистрация..." : "Зарегистрироваться" }}
          </button>
        </form>

        <div class="auth-divider"></div>

        <p class="auth-footer">Уже есть аккаунт?</p>
        <router-link to="/login" class="btn btn--outline btn--full">Войти</router-link>
      </section>
    </div>
  </div>
</template>

<script>
import WaveArt from "@/components/WaveArt.vue";
import { API_URL } from "@/api";

export default {
  components: { WaveArt },
  data() {
    return {
      email: "",
      password: "",
      loading: false,
      error: null,
    };
  },
  methods: {
    async handleRegister() {
      this.error = null;
      this.loading = true;

      try {
        const res = await fetch(`${API_URL}/notes/users`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: this.email, password: this.password }),
        });

        if (!res.ok) {
          throw new Error("Пользователь с таким email уже существует");
        }

        this.$router.push("/login");
      } catch (e) {
        this.error = e.message || "Ошибка регистрации";
      } finally {
        this.loading = false;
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

.auth-error {
  color: #b93a3a;
  font-size: 14px;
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
