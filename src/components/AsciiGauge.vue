<!-- src/components/AsciiGauge.vue -->
<!-- A tiny text progress bar: [####......] -->
<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";

const props = defineProps({
  value: { type: Number, required: true }, // 0-1
  doomed: { type: Boolean, default: false }, // tries to fill up, then falls back
});

const SIZE = 10;
// Rounded, but anything above zero gets at least one mark
const resting = computed(() =>
  props.value > 0 ? Math.max(1, Math.round(props.value * SIZE)) : 0,
);

// Bars filled at each step of a doomed attempt: climbs, stalls, collapses
const ATTEMPT = [1, 2, 3, 4, 5, 6, 7, 7, 8, 8, 8, 9, 9, 9, 9, 6, 3, 1];
const STEP_MS = 90;

const attempt = ref(null); // step number while trying, otherwise null
let timer = null;

const filled = computed(() =>
  attempt.value === null ? resting.value : ATTEMPT[attempt.value],
);
const bar = computed(
  () => "#".repeat(filled.value) + ".".repeat(SIZE - filled.value),
);

function tryAgain() {
  if (!props.doomed || attempt.value !== null) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  attempt.value = 0;
  timer = setInterval(() => {
    if (attempt.value < ATTEMPT.length - 1) {
      attempt.value++;
    } else {
      clearInterval(timer);
      attempt.value = null;
    }
  }, STEP_MS);
}
defineExpose({ tryAgain });

// One attempt shortly after the page loads, so it gets noticed
let firstTry = null;
onMounted(() => (firstTry = setTimeout(tryAgain, 1200)));
onBeforeUnmount(() => {
  clearTimeout(firstTry);
  clearInterval(timer);
});
</script>

<template>
  <span aria-hidden="true" class="whitespace-pre">[{{ bar }}]</span>
</template>
