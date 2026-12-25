<!-- src/components/AsciiWave.vue -->
<!-- One wave that fills its parent and stays inside it. The parent needs
     `relative`. For the full-screen background, use AsciiWaves. -->
<script setup>
import { ref, computed } from "vue";
import { useAsciiCanvas } from "../utils/useAsciiCanvas";
import { INKS, TAU, TRACES } from "../constants/waves";

const props = defineProps({
  wave: { type: String, required: true }, // signal name in constants/waves.js
  color: { type: Object, default: null }, // { dark, light }; default is the wave's own
  size: { type: Number, default: 0.8 }, // 0-1; 1 = as tall as the box
  level: { type: Number, default: 0.6 }, // brightness, 0-1
  fontSize: { type: Number, default: 8 }, // px
  speed: { type: Number, default: 1 },
});

const canvasRef = ref(null);
const inks = computed(() => [{ ...INKS[props.wave], ...props.color }]);

const SWELL_PX = 420; // distance between loud parts
const SWELL_SPEED = 14; // px/sec

function layers({ rows, colPx }, time) {
  const base = TRACES.find((trace) => trace.signal === props.wave);
  // The background's sizes are for 10px text, so shrink them along with the text.
  // Bars are always two characters wide with a one-character gap.
  const scale = props.fontSize / 10;
  const trace = {
    ...base,
    length: base.style === "bars" ? colPx * 3 : base.length * scale,
    speed: base.speed * scale,
    level: base.level * props.level,
  };
  const rest = base.rest ?? 0;
  const half = ((rows - 1) / 2) * props.size;
  const line = (rows - 1) / 2 + half * rest;

  return [
    {
      trace,
      height: half * (1 + rest),
      curve: () => line,
      loudness: (x) => {
        if (trace.steady) return 1;
        const swell =
          0.5 + 0.5 * Math.sin(((x - time * SWELL_SPEED) / SWELL_PX) * TAU);
        return 0.25 + 0.75 * swell;
      },
    },
  ];
}

useAsciiCanvas(canvasRef, {
  fontSize: () => props.fontSize,
  speed: () => props.speed,
  inks: () => inks.value,
  layers,
});
</script>

<template>
  <canvas
    ref="canvasRef"
    aria-hidden="true"
    class="absolute inset-0 w-full h-full pointer-events-none"
  ></canvas>
</template>
