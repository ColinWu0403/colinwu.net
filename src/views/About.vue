<!-- src/views/About.vue -->
<template>
  <div class="relative px-6 md:px-12 py-10 md:py-16">
    <AsciiWaves class="quiet-center" style="--column: 24rem" />

    <div
      class="relative z-10 max-w-3xl mx-auto w-full text-md text-primary dark:text-white"
    >
      <h1 class="sr-only">About Colin Wu</h1>

      <!-- Photo left, intro right -->
      <div class="flex flex-col sm:flex-row sm:items-center gap-8 md:gap-10">
        <img
          src="../assets/oreo.jpg"
          alt="A black and white cat with a pink flower and a stuffed toy"
          width="1600"
          height="1600"
          class="w-48 md:w-56 h-auto flex-shrink-0 mx-auto sm:mx-0 rounded-sm border border-black/10 dark:border-white/10"
        />
        <div class="flex-1 min-w-0 space-y-4 leading-relaxed">
          <p v-for="(parts, i) in bio" :key="i" class="whitespace-pre-line">
            <LinkedText :parts="parts" />
          </p>
        </div>
      </div>

      <section class="mt-14">
        <h2 class="text-xl font-bold">Stats</h2>
        <p class="text-sm mt-1 mb-5">Not peer reviewed.</p>

        <dl>
          <div
            v-for="(stat, i) in stats"
            :key="stat.label"
            class="stat py-2"
            @pointerenter="gauges[i]?.tryAgain()"
          >
            <dt
              class="text-sm font-semibold uppercase tracking-wide text-magenta dark:text-tertiary"
            >
              {{ stat.label }}
            </dt>
            <dd class="stat-value">
              <span class="stat-art text-blueish dark:text-secondary">
                <AsciiGauge
                  v-if="stat.gauge !== undefined"
                  :ref="(el) => (gauges[i] = el)"
                  :value="stat.gauge"
                  :doomed="stat.doomed"
                />
                <span v-else aria-hidden="true" class="whitespace-pre">{{
                  stat.art
                }}</span>
              </span>
              <span><LinkedText :parts="stat.parts" /></span>
            </dd>
          </div>
        </dl>
      </section>

      <section class="mt-14">
        <h2 class="text-xl font-bold mb-4">Interests</h2>

        <dl>
          <div
            v-for="interest in shownInterests"
            :key="interest.label"
            class="stat py-2"
          >
            <dt
              class="text-sm font-semibold uppercase tracking-wide text-magenta dark:text-tertiary"
            >
              {{ interest.label }}
            </dt>
            <dd class="mt-1 sm:mt-0 leading-relaxed">
              <template v-for="(item, i) in interest.items" :key="i">
                <span
                  v-if="i > 0"
                  aria-hidden="true"
                  class="text-blueish dark:text-secondary"
                  >{{ " ~ " }}</span><LinkedText :parts="[item]" />
              </template>
              <span v-if="!interest.items.length" class="text-orange">{{
                emptyNote
              }}</span>
            </dd>
          </div>
        </dl>
      </section>
    </div>
  </div>
</template>

<script setup>
import { useHead } from "@vueuse/head";
import AsciiWaves from "../components/AsciiWaves.vue";
import LinkedText from "../components/LinkedText.vue";
import AsciiGauge from "../components/AsciiGauge.vue";
import { bio, stats, interests } from "../constants/about";

const emptyNote = import.meta.env.DEV ? "[empty, hidden on the live site]" : "";
// Empty rows stay visible on localhost as a reminder to fill them in
const shownInterests = interests.filter(
  (interest) => import.meta.env.DEV || interest.items.length,
);

const gauges = []; // one per stat, so hovering a row can restart its bar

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

<style scoped>
/* Phones: label on top, content below. Wider: label on the left. */
.stat-value {
  display: grid;
  grid-template-columns: 7.5rem 1fr;
  gap: 1rem;
  margin-top: 0.35rem;
}

@media (min-width: 850px) {
  .stat {
    display: grid;
    grid-template-columns: 15rem 1fr;
    gap: 1rem;
    align-items: baseline;
  }

  .stat-value {
    margin-top: 0;
  }
}
</style>
