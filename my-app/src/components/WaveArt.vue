<template>
  <svg class="wave-art" viewBox="0 0 400 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <path d="M0 0H170C210 70 150 140 200 200C250 260 300 300 290 360C280 420 220 460 240 500H0Z" fill="#b5c5ae"/>
    <path d="M170 0H250C290 80 240 140 290 210C340 280 400 300 400 360V500H240C220 460 280 420 290 360C300 300 250 260 200 200C150 140 210 70 170 0Z" fill="#839b85"/>
    <path d="M280 0H400V500H330C360 440 330 400 350 340C370 280 300 230 320 170C340 110 260 60 280 0Z" fill="#344536"/>
    <path d="M0 440C60 420 90 480 140 500H0Z" fill="#b5c5ae"/>
  </svg>
</template>

<script>
export default {
  name: "WaveArt"
};
</script>

<style scoped>
.wave-art {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
</style>
