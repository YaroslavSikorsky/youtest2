<template>
  <div id="app">
    <AppHeader v-if="!$route.meta.noHeader"/>
    <router-view/>
    <ToastHost/>
  </div>
</template>

<script>
import AppHeader from "@/components/AppHeader.vue";
import ToastHost from "@/components/ToastHost.vue";

export default {
  name: "App",
  components: {AppHeader, ToastHost}
};
</script>

<style>
html, body, #app {
  height: 100%;
  margin: 0;
  padding: 0;
  background: var(--ui-bg);
  font-family: var(--ui-font), sans-serif;
}
</style>
