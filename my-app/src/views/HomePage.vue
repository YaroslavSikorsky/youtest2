<template>
  <div class="landing">
    <section class="hero">
      <div class="hero__text">
        <p class="hero__eyebrow">Личное и совместное пространство</p>
        <h1 class="hero__title">Место, где живут ваши мысли.</h1>
        <p class="hero__lead">
          Записывайте идеи, составляйте списки, планируйте события. Для себя и вместе
          с теми, кто вам близок.
        </p>
        <router-link to="/register" class="btn btn--primary hero__cta">Создать своё пространство →</router-link>
        <p class="hero__hint">Начните с себя или пригласите близкого человека.</p>
      </div>

      <div class="hero__art" aria-hidden="true">
        <WaveArt />
        <div class="hero__preview">
          <div class="preview__head">
            <span class="preview__brand">МЫС.</span>
            <span class="preview__tab preview__tab--active">Заметки</span>
            <span class="preview__tab">Календарь</span>
          </div>
          <div class="preview__title">Мои заметки</div>
          <div class="preview__chips">
            <span class="preview__chip preview__chip--active">Все</span>
            <span class="preview__chip">Дом</span>
            <span class="preview__chip">Покупки</span>
            <span class="preview__chip">Семья</span>
          </div>
          <div class="preview__grid">
            <div class="preview__card" style="--c: #839b85">
              <strong>Список покупок</strong>
              <span>Молоко, кофе, фрукты</span>
            </div>
            <div class="preview__card" style="--c: #b8895a">
              <strong>Наши выходные</strong>
              <span>Куда поедем в субботу?</span>
            </div>
            <div class="preview__card" style="--c: #6f8f9a">
              <strong>Идеи для дома</strong>
              <span>Сохраняем всё интересное</span>
            </div>
            <div class="preview__card" style="--c: #c0808c">
              <strong>Подарки близким</strong>
              <span>Чтобы ничего не забыть</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section id="about" class="section section--sage">
      <h2 class="section__title">У каждого своё. У вас — общее.</h2>
      <p class="section__lead">Не нужно выбирать между личным пространством и совместными планами.</p>

      <div class="duo">
        <article class="duo__card">
          <h3>Я.</h3>
          <p class="duo__sub">Пространство для себя</p>
          <p class="duo__text">Мысли, которые хочется сохранить. Личные планы, идеи и списки, которыми необязательно делиться.</p>
          <ul class="duo__list">
            <li>Мои идеи</li>
            <li>Личный дневник</li>
            <li>Список желаний</li>
            <li>Мои планы</li>
          </ul>
        </article>

        <article class="duo__card duo__card--dark">
          <h3>Мы.</h3>
          <p class="duo__sub">Пространство для близких</p>
          <p class="duo__text">Всё, что вы планируете, обсуждаете и создаёте вместе. Без потерянных сообщений в переписке.</p>
          <ul class="duo__list">
            <li>Общие покупки</li>
            <li>Семейный календарь</li>
            <li>Планы на отпуск</li>
            <li>Идеи для дома</li>
          </ul>
        </article>
      </div>
    </section>

    <section class="section">
      <div class="compare">
        <div class="compare__text">
          <h2 class="section__title section__title--left">Важное не должно теряться в переписках.</h2>
          <p class="section__lead section__lead--left">
            Оставьте переписки для общения, а для всего важного создайте отдельное пространство.
          </p>
        </div>

        <div class="compare__visual">
          <div class="chat">
            <p class="chat__label">Обычный чат</p>
            <span class="bubble">Не забудь купить молоко</span>
            <span class="bubble bubble--me">А когда мы идём в гости?</span>
            <span class="bubble">Скинь ещё раз ссылку на стол</span>
            <span class="bubble bubble--me">Помнишь, мы хотели туда съездить?</span>
            <span class="bubble">А что подарим маме?</span>
            <p class="chat__more">Ещё 128 сообщений…</p>
          </div>

          <span class="compare__arrow" aria-hidden="true">→</span>

          <div class="chat chat--mys">
            <p class="chat__label">В МЫС.</p>
            <div class="list-item">Список покупок</div>
            <div class="list-item">Семейный календарь</div>
            <div class="list-item">Идеи для дома</div>
            <div class="list-item">Куда съездить</div>
            <div class="list-item">Подарки близким</div>
          </div>
        </div>
      </div>
    </section>

    <section id="features" class="section section--soft">
      <h2 class="section__title">Всё необходимое. Ничего лишнего.</h2>

      <div class="features">
        <article class="feature">
          <span class="feature__icon">✎</span>
          <h3>Заметки</h3>
          <p>Сохраняйте мысли, идеи, ссылки и всё, к чему хочется вернуться.</p>
        </article>
        <article class="feature">
          <span class="feature__icon">✓</span>
          <h3>Списки</h3>
          <p>От покупок на вечер до подготовки к большому путешествию.</p>
        </article>
        <article class="feature">
          <span class="feature__icon">▦</span>
          <h3>Календарь</h3>
          <p>Планируйте встречи, храните семейные даты и дни рождения.</p>
        </article>
        <article class="feature">
          <span class="feature__icon">◎</span>
          <h3>Совместный доступ</h3>
          <p>Создавайте общее пространство с близким человеком.</p>
        </article>
        <article class="feature">
          <span class="feature__icon">▤</span>
          <h3>Удобная организация</h3>
          <p>Распределяйте заметки по категориям, используйте список или канбан.</p>
        </article>
        <article class="feature">
          <span class="feature__icon">◐</span>
          <h3>Личное остаётся личным</h3>
          <p>Сами решаете, чем хотите поделиться, а что оставить только для себя.</p>
        </article>
      </div>
    </section>

    <section id="for-whom" class="cta">
      <WaveArt class="cta__art" />
      <div class="cta__inner">
        <p class="cta__brand">МЫС.</p>
        <h2 class="cta__title">У всего важного должно быть своё место.</h2>
        <p class="cta__lead">Начните создавать его сегодня.</p>
        <router-link to="/register" class="btn cta__button">Создать своё пространство →</router-link>
      </div>
    </section>

    <footer class="landing-footer">
      <span>© МЫС.</span>
      <span>Место, где живут ваши мысли</span>
    </footer>
  </div>
</template>

<script>
import WaveArt from "@/components/WaveArt.vue";

export default {
  name: "HomePage",
  components: { WaveArt }
};
</script>

<style scoped>
.landing {
  min-height: 100vh;
  padding-top: var(--ui-header-h);
  background: var(--ui-bg);
  color: var(--ui-text);
}

.hero {
  max-width: 1200px;
  margin: 0 auto;
  padding: 56px 28px 96px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 48px;
  align-items: center;
}

.hero__eyebrow {
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.04em;
  color: var(--ui-text-muted);
  margin-bottom: 18px;
}

.hero__title {
  font-size: 58px;
  font-weight: 800;
  line-height: 1.02;
  letter-spacing: -0.035em;
  color: var(--ui-primary);
}

.hero__lead {
  margin-top: 22px;
  font-size: 17px;
  line-height: 1.6;
  color: var(--ui-text-muted);
  max-width: 480px;
}

.hero__cta {
  margin-top: 30px;
  padding: 14px 24px;
  font-size: 16px;
}

.hero__hint {
  margin-top: 12px;
  font-size: 13px;
  color: var(--ui-text-muted);
}

.hero__art {
  position: relative;
  min-height: 460px;
  border-radius: 28px;
  overflow: hidden;
}

.hero__art > :deep(.wave-art) {
  position: absolute;
}

.hero__preview {
  position: absolute;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 84%;
  background: var(--ui-surface);
  border-radius: 20px;
  box-shadow: var(--shadow-lg);
  padding: 20px;
}

.preview__head {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 12px;
  color: var(--ui-text-muted);
}

.preview__brand {
  font-weight: 800;
  color: var(--ui-primary);
  margin-right: auto;
}

.preview__tab--active {
  color: var(--ui-text);
  font-weight: 600;
}

.preview__title {
  margin-top: 16px;
  font-size: 18px;
  font-weight: 700;
  color: var(--ui-primary);
}

.preview__chips {
  display: flex;
  gap: 6px;
  margin: 12px 0;
}

.preview__chip {
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--ui-border-strong);
  font-size: 11px;
  color: var(--ui-text-muted);
}

.preview__chip--active {
  background: var(--ui-primary);
  border-color: var(--ui-primary);
  color: #fff;
}

.preview__grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

.preview__card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 12px;
  border-radius: 14px;
  background: var(--ui-surface-muted);
  border: 1px solid var(--ui-border);
  border-bottom: 3px solid var(--c);
}

.preview__card strong {
  font-size: 13px;
  color: var(--ui-text);
}

.preview__card span {
  font-size: 11px;
  color: var(--ui-text-muted);
}

.section {
  max-width: 1100px;
  margin: 0 auto;
  padding: 96px 28px;
  text-align: center;
}

.section--sage {
  width: 100%;
  max-width: none;
  margin: 0;
  background: var(--ui-sage-100);
}

.section--sage > * {
  max-width: 1100px;
  margin-left: auto;
  margin-right: auto;
}

.section--soft {
  width: 100%;
  max-width: none;
  margin: 0;
  background: var(--ui-surface-muted);
}

.section--soft > * {
  max-width: 1100px;
  margin-left: auto;
  margin-right: auto;
}

.section__title {
  font-size: 36px;
  font-weight: 800;
  letter-spacing: -0.03em;
  color: var(--ui-primary);
}

.section__title--left {
  text-align: left;
  font-size: 40px;
}

.section__lead {
  margin-top: 12px;
  font-size: 16px;
  color: var(--ui-text-muted);
}

.section__lead--left {
  text-align: left;
}

.duo {
  margin-top: 48px;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  text-align: left;
}

.duo__card {
  padding: 36px;
  border-radius: 24px;
  background: var(--ui-surface);
  border: 1px solid var(--ui-border);
}

.duo__card--dark {
  background: var(--ui-primary);
  color: #fff;
  border-color: var(--ui-primary);
}

.duo__card h3 {
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.03em;
}

.duo__sub {
  margin-top: 4px;
  font-size: 14px;
  font-weight: 600;
  opacity: 0.75;
}

.duo__text {
  margin-top: 16px;
  font-size: 15px;
  line-height: 1.6;
  opacity: 0.85;
}

.duo__list {
  margin-top: 20px;
  list-style: none;
  padding: 0;
  display: grid;
  gap: 10px;
  font-size: 14px;
}

.compare {
  display: grid;
  grid-template-columns: 1fr 1.2fr;
  gap: 56px;
  align-items: center;
}

.compare__visual {
  display: flex;
  align-items: center;
  gap: 16px;
}

.chat,
.chat--mys {
  flex: 1;
  padding: 20px;
  border-radius: 22px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.chat {
  background: var(--ui-sage-100);
}

.chat--mys {
  background: var(--ui-surface);
  border: 1px solid var(--ui-border);
  box-shadow: var(--shadow-md);
}

.chat__label {
  font-size: 13px;
  font-weight: 700;
  color: var(--ui-primary);
  text-align: center;
  margin-bottom: 6px;
}

.bubble {
  align-self: flex-start;
  max-width: 80%;
  padding: 8px 12px;
  border-radius: 14px;
  background: var(--ui-surface);
  font-size: 13px;
}

.bubble--me {
  align-self: flex-end;
  background: var(--ui-sage-300);
}

.chat__more {
  text-align: center;
  font-size: 12px;
  color: var(--ui-text-muted);
  margin-top: 4px;
}

.list-item {
  padding: 10px 12px;
  border-radius: 12px;
  background: var(--ui-surface-muted);
  border: 1px solid var(--ui-border);
  font-size: 14px;
}

.compare__arrow {
  font-size: 22px;
  color: var(--ui-primary);
}

.features {
  margin-top: 56px;
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 40px 36px;
  text-align: left;
}

.feature__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 14px;
  background: var(--ui-sage-100);
  color: var(--ui-primary);
  font-size: 20px;
}

.feature h3 {
  margin-top: 16px;
  font-size: 18px;
  font-weight: 700;
  color: var(--ui-primary);
}

.feature p {
  margin-top: 8px;
  font-size: 14px;
  line-height: 1.6;
  color: var(--ui-text-muted);
}

.cta {
  position: relative;
  overflow: hidden;
  background: var(--ui-primary);
  color: #fff;
  padding: 120px 28px;
}

.cta__art {
  opacity: 0.35;
}

.cta__inner {
  position: relative;
  max-width: 640px;
  margin: 0 auto;
  text-align: center;
}

.cta__brand {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: -0.04em;
}

.cta__title {
  margin-top: 28px;
  font-size: 40px;
  font-weight: 800;
  line-height: 1.1;
  letter-spacing: -0.03em;
}

.cta__lead {
  margin-top: 14px;
  font-size: 16px;
  opacity: 0.8;
}

.cta__button {
  margin-top: 30px;
  background: #fff;
  color: var(--ui-primary);
  padding: 14px 26px;
  font-size: 16px;
}

.cta__button:hover {
  background: var(--ui-sage-100);
}

.landing-footer {
  display: flex;
  justify-content: space-between;
  padding: 28px;
  max-width: 1100px;
  margin: 0 auto;
  font-size: 13px;
  color: var(--ui-text-muted);
}

@media (max-width: 900px) {
  .hero,
  .compare,
  .duo {
    grid-template-columns: 1fr;
  }

  .hero__title {
    font-size: 42px;
  }

  .features {
    grid-template-columns: 1fr 1fr;
  }

  .section__title--left {
    font-size: 30px;
  }
}

@media (max-width: 600px) {
  .features {
    grid-template-columns: 1fr;
  }

  .compare__visual {
    flex-direction: column;
  }

  .compare__arrow {
    transform: rotate(90deg);
  }
}
</style>
