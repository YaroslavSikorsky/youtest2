<template>
  <div class="payment-page">
    <div class="payment-layout">

      <header class="page-head">
        <h1 class="page-head__title">Подписка</h1>
        <p class="page-head__hint">Один план, всё включено. Отменить можно в любой момент.</p>
      </header>

      <!-- CURRENT PLAN -->
      <section class="status">
        <div class="status__text">
          <span class="status__label">Ваш план</span>
          <span class="status__name">Бесплатный</span>
        </div>
        <span class="status__tag">Активен</span>
      </section>

      <div class="grid">
        <!-- PLAN CARD -->
        <section class="plan">
          <div class="plan__top">
            <div>
              <span class="plan__eyebrow">Премиум</span>
              <p class="plan__desc">Без ограничений на заметки, пространства и напоминания.</p>
            </div>

            <div class="period" role="radiogroup" aria-label="Период оплаты">
              <button
                  v-for="option in periods"
                  :key="option.value"
                  type="button"
                  class="period__item"
                  role="radio"
                  :aria-checked="period === option.value"
                  :class="{ 'period__item--active': period === option.value }"
                  @click="setPeriod(option.value)"
              >
                {{ option.label }}
              </button>
            </div>
          </div>

          <div class="plan__price">
            <span class="plan__amount">{{ activePeriod.price }}</span>
            <span class="plan__unit">{{ activePeriod.unit }}</span>
            <span v-if="activePeriod.note" class="plan__save">{{ activePeriod.note }}</span>
          </div>

          <ul class="features">
            <li v-for="feature in features" :key="feature.text" class="features__item">
              <span class="features__check"><AppIcon name="check" /></span>
              <span>
                {{ feature.text }}
                <span v-if="feature.soon" class="features__soon">скоро</span>
              </span>
            </li>
          </ul>

          <button type="button" class="btn btn--primary plan__cta" @click="checkout">
            {{ activePeriod.cta }}
          </button>

          <p class="plan__footnote">
            Оплата пока не подключена. Кнопка показывает, как пройдёт оформление.
          </p>
        </section>

        <!-- SIDE -->
        <aside class="side">
          <section class="side__card">
            <h2 class="side__title">Что даёт Премиум</h2>
            <dl class="facts">
              <div class="facts__row">
                <dt>Заметки</dt>
                <dd>Без лимита</dd>
              </div>
              <div class="facts__row">
                <dt>Пространство «Мы»</dt>
                <dd>До 5 человек</dd>
              </div>
              <div class="facts__row">
                <dt>Календарь</dt>
                <dd>Напоминания на почту</dd>
              </div>
              <div class="facts__row">
                <dt>Поддержка</dt>
                <dd>Ответ в течение дня</dd>
              </div>
            </dl>
          </section>

          <section class="side__card side__card--quiet">
            <h2 class="side__title">Оплата</h2>
            <p class="side__hint">Картой или через СБП. Чек придёт на почту аккаунта.</p>
            <p class="side__hint">Отмена в один клик, доступ сохраняется до конца оплаченного периода.</p>
          </section>
        </aside>
      </div>

      <p class="back">
        <router-link to="/notes" class="back__link">Вернуться к заметкам</router-link>
      </p>
    </div>
  </div>
</template>

<script>
import AppIcon from "@/components/AppIcon.vue";
import { showToast } from "@/composables/toast";

export default {
  name: "PaymentPage",
  components: { AppIcon },

  data() {
    return {
      period: localStorage.getItem("payment:period") || "month",
      periods: [
        { value: "month", label: "Месяц", price: "299 ₽", unit: "/ месяц", note: "", cta: "Оформить за 299 ₽" },
        {
          value: "year",
          label: "Год",
          price: "2 990 ₽",
          unit: "/ год",
          note: "Выгода 598 ₽ — два месяца в подарок",
          cta: "Оформить за 2 990 ₽"
        }
      ],
      features: [
        { text: "Неограниченное число заметок" },
        { text: "Все типы, фильтры и канбан" },
        { text: "Общее пространство с близкими", soon: true },
        { text: "Напоминания о событиях", soon: true },
        { text: "Без рекламы и ограничений" }
      ]
    };
  },

  computed: {
    activePeriod() {
      return this.periods.find(p => p.value === this.period) || this.periods[0];
    }
  },

  methods: {
    setPeriod(value) {
      this.period = value;
      localStorage.setItem("payment:period", value);
    },

    checkout() {
      showToast("Оплата пока не подключена — это заготовка экрана", "info");
    }
  }
};
</script>

<style scoped>
.payment-page {
  min-height: 100vh;
  background: var(--ui-bg);
}

.payment-layout {
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 980px;
  margin: 0 auto;
  padding: calc(var(--ui-header-h) + 40px) 24px 96px;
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

/* Status */
.status {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 20px;
  background: var(--ui-surface);
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-lg);
}

.status__text {
  display: flex;
  align-items: baseline;
  gap: 10px;
  min-width: 0;
}

.status__label {
  font-size: 12px;
  color: var(--ui-text-muted);
}

.status__name {
  font-size: 15px;
  font-weight: 700;
  color: var(--ui-text);
}

.status__tag {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--ui-sage-100);
  color: var(--ui-primary);
  font-size: 12px;
  font-weight: 600;
}

/* Grid */
.grid {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 20px;
  align-items: start;
}

/* Plan */
.plan {
  display: flex;
  flex-direction: column;
  gap: 22px;
  padding: 28px;
  background: var(--ui-surface);
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-lg);
  box-shadow: var(--shadow-sm);
}

.plan__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.plan__eyebrow {
  font-size: 14px;
  font-weight: 700;
  color: var(--ui-primary);
}

.plan__desc {
  margin: 6px 0 0;
  font-size: 14px;
  line-height: 1.5;
  color: var(--ui-text-muted);
  max-width: 34ch;
}

/* Period */
.period {
  display: inline-flex;
  flex-shrink: 0;
  padding: 3px;
  border-radius: 999px;
  background: var(--ui-surface-muted);
  border: 1px solid var(--ui-border);
}

.period__item {
  padding: 7px 14px;
  border: none;
  border-radius: 999px;
  background: transparent;
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-text-muted);
  cursor: pointer;
  transition: background-color 0.15s var(--ui-ease), color 0.15s var(--ui-ease);
}

.period__item--active {
  background: var(--ui-surface);
  color: var(--ui-text);
  box-shadow: var(--shadow-sm);
}

/* Price */
.plan__price {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 8px;
}

.plan__amount {
  font-size: 44px;
  font-weight: 800;
  letter-spacing: -0.04em;
  color: var(--ui-text);
}

.plan__unit {
  font-size: 15px;
  color: var(--ui-text-muted);
}

.plan__save {
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--ui-sage-100);
  color: var(--ui-primary);
  font-size: 12px;
  font-weight: 600;
}

/* Features */
.features {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 0;
  padding: 20px 0 0;
  border-top: 1px solid var(--ui-border);
  list-style: none;
}

.features__item {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 14px;
  line-height: 1.45;
  color: var(--ui-text);
}

.features__check {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 20px;
  height: 20px;
  margin-top: 1px;
  border-radius: 50%;
  background: var(--ui-sage-100);
  color: var(--ui-primary);
}

.features__check :deep(.app-icon) {
  width: 12px;
  height: 12px;
  stroke-width: 3;
}

.features__soon {
  margin-left: 6px;
  font-size: 12px;
  color: var(--ui-text-muted);
}

.plan__cta {
  width: 100%;
}

.plan__footnote {
  margin: -6px 0 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--ui-text-muted);
}

/* Side */
.side {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.side__card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 22px;
  background: var(--ui-surface);
  border: 1px solid var(--ui-border);
  border-radius: var(--ui-radius-lg);
}

.side__card--quiet {
  background: var(--ui-surface-muted);
}

.side__title {
  margin: 0;
  font-size: 15px;
  font-weight: 700;
  color: var(--ui-text);
}

.side__hint {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--ui-text-muted);
}

.facts {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
}

.facts__row {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--ui-border);
  font-size: 13px;
}

.facts__row:last-child {
  padding-bottom: 0;
  border-bottom: none;
}

.facts__row dt {
  color: var(--ui-text-muted);
}

.facts__row dd {
  margin: 0;
  font-weight: 600;
  color: var(--ui-text);
  text-align: right;
}

.back {
  margin: 4px 0 0;
}

.back__link {
  font-size: 13px;
  font-weight: 600;
  color: var(--ui-primary);
  text-decoration: none;
  border-bottom: 1px solid var(--ui-sage-300);
  padding-bottom: 2px;
}

@media (max-width: 860px) {
  .payment-layout {
    padding: calc(var(--ui-header-h) + 24px) 16px 80px;
  }

  .grid {
    grid-template-columns: 1fr;
  }

  .plan {
    padding: 22px;
  }

  .plan__top {
    flex-direction: column;
    gap: 14px;
  }

  .plan__amount {
    font-size: 36px;
  }
}
</style>
