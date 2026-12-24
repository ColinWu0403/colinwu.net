<!-- src/views/About.vue -->
<template>
  <div class="mx-auto">
    <AsciiWaves />
    <div
      class="relative z-10 flex flex-col max-h-screen mt-4 md:mt-8 align-center items-center justify-center"
    >
      <!-- <div
        class="fixed inset-0 -z-10 bg-repeat pointer-events-none"
        style="
          background-image: url(../../src/assets/svg/flow-lines-2026-08-30.svg);
          background-size: 1000px;
        "
      ></div> -->
      <h1
        class="mechsuit-font text-center text-8xl md:text-10xl text-blueish dark:text-purple mt-24 mb-8"
      >
        About
      </h1>
      <!-- <img
        src="../../src/assets/svg/flow-lines-2026-08-30.svg"
        alt="svg"
        class="w-100 h-100 object-cover text-magenta"
      /> -->
      <!-- <router-link
        to="/"
        class="text-center link-underline text-xl hover:cursor-pointer text-magenta hover:text-violet dark:text-tertiary dark:hover:text-secondary"
        >Back To Home</router-link
      > -->
    </div>
  </div>
</template>

<script setup>
import { useHead } from "@vueuse/head";
import AsciiWaves from "../components/AsciiWaves.vue";

useHead({
  meta: [
    {
      name: "description",
      content: "About Me",
    },
    {
      property: "og:description",
      content: "A little bit about me.",
    },
    { property: "og:title", content: "About Me" },
    { property: "og:image", content: "https://vitejs.dev/logo.svg" }, // temp logo image
  ],
});
</script>

<style scoped></style>
