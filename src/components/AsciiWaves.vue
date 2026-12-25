<!-- src/components/AsciiWaves.vue -->
<!-- Decorative full-screen background of several waves. Put page content in a
     `relative z-10` wrapper. For one wave inside a box, use AsciiWave. -->
<script setup>
import { ref, computed } from "vue";
import { useAsciiCanvas } from "../utils/useAsciiCanvas";
import { FLOW, INKS, TAU, TRACES } from "../constants/waves";

const props = defineProps({
  fontSize: { type: Number, default: 10 }, // px; smaller = finer detail, more work
  speed: { type: Number, default: 1 },
  // Which waves to show, by signal name; empty shows all. They share the height evenly.
  waves: { type: Array, default: () => [] },
});

const canvasRef = ref(null);
const traces = computed(() =>
  TRACES.filter(
    (trace) => !props.waves.length || props.waves.includes(trace.signal),
  ),
);
const inks = computed(() => traces.value.map((trace) => INKS[trace.signal]));

// Places every wave on the shared slow curve
function layers({ rows, width }, time) {
  const bendPx = FLOW.bend * Math.max(width, 800);
  const travel = time * FLOW.drift * TAU;

  return traces.value.map((trace, index) => {
    const lane = 0.14 + 0.76 * ((index + 0.5) / traces.value.length);
    return {
      trace,
      height: trace.amp * rows,
      // Row of the slow curve the signal rides on
      curve: (x) => {
        const angle = (x / bendPx) * TAU - travel - index * FLOW.lag;
        const bend = Math.sin(angle) + 0.3 * Math.sin(angle * 2.3 + travel * 3);
        return (lane + bend * FLOW.sway) * rows;
      },
      // Phrases: the signal swells up, then settles to a near-flat line
      loudness: (x) => {
        if (trace.steady) return 1;
        const swell =
          0.5 + 0.5 * Math.sin((x / bendPx) * 9 - travel * 5 + index * 2.4);
        return 0.15 + 0.85 * swell * swell;
      },
    };
  });
}

// Dims the waves behind the navbar and footer
const fade = (y, height) =>
  Math.min(1, Math.max(0.1, (Math.min(y, height - y) - 40) / 90));

useAsciiCanvas(canvasRef, {
  fontSize: () => props.fontSize,
  speed: () => props.speed,
  inks: () => inks.value,
  layers,
  fade,
});
</script>

<template>
  <canvas
    ref="canvasRef"
    aria-hidden="true"
    class="fixed inset-0 z-0 w-full h-full pointer-events-none"
  ></canvas>
</template>
