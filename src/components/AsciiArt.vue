<!-- src/components/AsciiArt.vue -->
<!-- One line of text art. Given a list of frames, it rests on the first one and
     plays through the rest shortly after loading, or when play() is called. -->
<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from "vue";

const props = defineProps({
  art: { type: [String, Array], required: true },
});

const FRAME_MS = 80;

const frames = computed(() => [props.art].flat());
const current = ref(0);
let timer = null;
let firstPlay = null;

function play() {
  if (timer || frames.value.length < 2) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  timer = setInterval(() => {
    current.value = (current.value + 1) % frames.value.length;
    if (current.value === 0) {
      clearInterval(timer);
      timer = null;
    }
  }, FRAME_MS);
}
defineExpose({ play });

onMounted(() => (firstPlay = setTimeout(play, 1200)));
onBeforeUnmount(() => {
  clearTimeout(firstPlay);
  clearInterval(timer);
});
</script>

<template>
  <span aria-hidden="true" class="whitespace-pre">{{ frames[current] }}</span>
</template>
