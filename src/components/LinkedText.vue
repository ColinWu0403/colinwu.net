<!-- src/components/LinkedText.vue -->
<!-- Renders a list of strings, { text, url } links and { icon, label, url } icon
     links as one line of text. A link with no url yet is plain, with a reminder
     on localhost. -->
<script setup>
import { ref } from "vue";
import CursorTooltip from "./CursorTooltip.vue";

defineProps({
  parts: { type: Array, required: true },
});

const tooltip = ref(null);
const reminder = import.meta.env.DEV ? " [add link]" : "";

// Same-site links go through the router; the rest open in a new tab
function linkProps(part) {
  if (!part.url) return {};
  return part.url.startsWith("/")
    ? { to: part.url }
    : { href: part.url, target: "_blank", rel: "noopener noreferrer" };
}
function linkTag(part) {
  if (!part.url) return "span";
  return part.url.startsWith("/") ? "router-link" : "a";
}
</script>

<template>
  <template v-for="(part, i) in parts" :key="i">
    <template v-if="typeof part === 'string'">{{ part }}</template>
    <component
      :is="linkTag(part)"
      v-else
      v-bind="linkProps(part)"
      :class="
        part.url &&
        'link-underline text-blueish dark:text-secondary hover:text-magenta dark:hover:text-tertiary transition'
      "
      :aria-label="part.icon && part.label"
      @mouseenter="(e) => part.icon && tooltip.show(e, part.label)"
      @mousemove="(e) => tooltip.move(e)"
      @mouseleave="tooltip.hide()"
      ><i v-if="part.icon" :class="part.icon" aria-hidden="true"></i
      ><template v-else>{{ part.text }}</template></component
    ><span
      v-if="reminder && typeof part !== 'string' && !part.url"
      class="text-orange"
      >{{ reminder }}</span
    >
  </template>
  <CursorTooltip ref="tooltip" :icon="false" />
</template>
