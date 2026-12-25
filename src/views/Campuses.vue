<!-- src/views/Campuses.vue -->
<!-- Campus tier list, laid out like tracks in a DAW: the better the tier, the
     livelier its waveform. Content is in constants/campuses.js. -->
<script setup>
import { reactive, ref } from "vue";
import { useHead } from "@vueuse/head";
import CursorTooltip from "../components/CursorTooltip.vue";
import { title, intro, tiers } from "../constants/campuses";
import { waveform } from "../constants/asciiArt";

const tooltip = ref(null);
const status = reactive({}); // logo file -> "loaded" or "failed"

const tracks = tiers.map((tier) => ({
  ...tier,
  wave: tier.pattern ? tier.pattern.repeat(8) : waveform(tier.energy),
  style: {
    "--tier-dark": tier.color.dark,
    "--tier-light": tier.color.light,
    // Livelier tiers also scroll faster
    "--scroll": `${30 / Math.sqrt(tier.energy || 0.5)}s`,
  },
}));

useHead({
  meta: [
    { name: "description", content: "College campuses, ranked by looks" },
    { property: "og:title", content: title },
    { property: "og:description", content: intro },
  ],
});
</script>

<template>
  <div class="max-w-5xl mx-auto w-full px-6 md:px-12 py-10">
    <h1
      class="mechsuit-font text-2xl font-bold text-blueish dark:text-secondary mb-3"
    >
      {{ title }}
    </h1>
    <p class="text-md text-primary dark:text-white max-w-2xl mb-8">
      {{ intro }}
    </p>

    <ol class="space-y-3">
      <li
        v-for="track in tracks"
        :key="track.tier"
        class="track flex rounded-sm overflow-hidden"
        :class="{ ungraded: track.icon }"
        :style="track.style"
      >
        <h2
          class="tier-letter mechsuit-font flex items-center justify-center flex-shrink-0 w-14 md:w-20 text-3xl md:text-5xl"
          :aria-label="track.icon ? track.tier : `${track.tier} tier`"
          @mouseenter="(e) => track.icon && tooltip.show(e, track.tier)"
          @mousemove="(e) => tooltip.move(e)"
          @mouseleave="tooltip.hide()"
        >
          <i
            v-if="track.icon"
            :class="track.icon"
            class="text-2xl md:text-3xl"
            aria-hidden="true"
          ></i>
          <template v-else>{{ track.tier }}</template>
        </h2>

        <div class="lane relative flex-1 min-w-0 overflow-hidden">
          <div
            aria-hidden="true"
            class="wave"
            :class="{ flat: track.energy === 0, rightward: track.pattern }"
          >
            <pre>{{ track.wave }}</pre>
            <pre>{{ track.wave }}</pre>
          </div>

          <div class="relative p-3 md:p-4">
            <ul class="flex flex-wrap gap-3">
              <li
                v-for="school in track.schools"
                :key="school.name"
                class="tile relative w-16 h-16 md:w-20 md:h-20 rounded-sm overflow-hidden"
                :style="{ backgroundColor: school.bg ?? '#ffffff' }"
                @mouseenter="(e) => tooltip.show(e, school.name)"
                @mousemove="(e) => tooltip.move(e)"
                @mouseleave="tooltip.hide()"
              >
                <!-- Skeleton until the logo loads -->
                <div
                  v-if="!status[school.logo]"
                  class="absolute inset-0 animate-pulse bg-gray-300 dark:bg-dark_slate"
                ></div>
                <!-- No logo file: show the name instead -->
                <span
                  v-if="status[school.logo] === 'failed'"
                  class="absolute inset-0 flex items-center justify-center p-1 text-center text-xs text-primary"
                  >{{ school.name }}</span
                >
                <img
                  v-else
                  :src="`/colleges/${school.logo}`"
                  :alt="school.name"
                  width="80"
                  height="80"
                  loading="lazy"
                  decoding="async"
                  class="absolute inset-0 w-full h-full object-contain p-2 transition-opacity duration-500"
                  :class="status[school.logo] ? 'opacity-100' : 'opacity-0'"
                  @load="status[school.logo] = 'loaded'"
                  @error="status[school.logo] = 'failed'"
                />
              </li>
            </ul>
          </div>
        </div>
      </li>
    </ol>

    <CursorTooltip ref="tooltip" :icon="false" />
  </div>
</template>

<style scoped>
.track {
  --tier: var(--tier-light);
}

.dark .track {
  --tier: var(--tier-dark);
}

/* Extra space, so it doesn't read as a grade worse than F */
.ungraded {
  margin-top: 2.5rem !important;
}

.tier-letter {
  color: var(--tier);
  background-color: color-mix(in srgb, var(--tier) 18%, transparent);
}

.lane {
  background-color: color-mix(in srgb, var(--tier) 6%, transparent);
}

/* Two copies side by side; sliding by one copy's width loops without a seam */
.wave {
  position: absolute;
  top: 50%;
  left: 0;
  display: flex;
  color: var(--tier);
  opacity: 0.45;
  translate: 0 -50%;
  animation: scroll var(--scroll) linear infinite;
}

.wave.flat {
  animation: none;
}

.wave.rightward {
  animation-direction: reverse;
}

.wave pre {
  font-family: "IBM Plex Mono", monospace;
  font-size: 10px;
  line-height: 11px;
}

@keyframes scroll {
  to {
    transform: translateX(-50%);
  }
}

.tile {
  transition: transform 0.2s ease;
}

.tile:hover {
  transform: translateY(-4px);
}

@media (prefers-reduced-motion: reduce) {
  .wave {
    animation: none;
  }
}
</style>
