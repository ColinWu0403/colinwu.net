<!-- src/components/PublicationCard.vue -->
<script setup>
import { computed } from "vue";
import {
  MY_NAMES,
  VENUE_TYPES,
  AWARDS,
  STATUSES,
  LINK_TYPES,
  pubImage,
} from "../constants/publications";

const props = defineProps({
  pub: { type: Object, required: true },
  compact: { type: Boolean, default: false },
});

const status = computed(() => STATUSES[props.pub.status] ?? null);

const venueDetails = computed(() => {
  const v = props.pub.venue;
  const parts = [v.full];
  if (v.volume)
    parts.push(`Vol. ${v.volume}${v.issue ? `, Issue ${v.issue}` : ""}`);
  if (v.presentedAt) parts.push(`Presented at ${v.presentedAt}`);
  return parts.join(" · ");
});

const venueColor = computed(
  () => (VENUE_TYPES[props.pub.venue.type] ?? VENUE_TYPES.conference).color,
);

const award = computed(() => {
  if (!props.pub.award) return null;
  const base = AWARDS[props.pub.award.type];
  return base ? { ...base, note: props.pub.award.note } : null;
});

const hasEqual = computed(() => props.pub.authors.some((a) => a.equal));
const isMe = (name) => MY_NAMES.includes(name);

const links = computed(() =>
  (props.pub.links ?? [])
    .filter((l) => l.url)
    .map((l) => {
      const base = LINK_TYPES[l.type] ?? {
        icon: "fas fa-link",
        color: "#6c6c6c",
      };
      return { ...base, ...l, label: l.label ?? base.label ?? l.type };
    }),
);

// Title links to the PDF (or DOI if there's no PDF)
const titleUrl = computed(
  () =>
    props.pub.links?.find((l) => l.type === "pdf")?.url ??
    props.pub.links?.find((l) => l.type === "doi")?.url,
);
</script>

<template>
  <article class="group flex flex-col sm:flex-row gap-5">
    <!-- Teaser image -->
    <div
      class="relative flex-shrink-0 overflow-hidden rounded-sm border border-black/10 dark:border-white/10 bg-light dark:bg-primary aspect-[16/10] w-full"
      :class="compact ? 'sm:w-44' : 'sm:w-60'"
    >
      <template v-if="pub.image">
        <img
          :src="pubImage(pub.image)"
          :alt="pub.title"
          loading="lazy"
          class="absolute inset-0 w-full h-full object-cover"
        />
        <img
          v-if="pub.hoverImage"
          :src="pubImage(pub.hoverImage)"
          alt=""
          aria-hidden="true"
          loading="lazy"
          class="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />
      </template>

      <!-- No image yet: venue placeholder -->
      <div
        v-else
        class="absolute inset-0 flex flex-col items-center justify-center gap-1 px-2 text-center"
        :style="{ backgroundColor: venueColor + '14' }"
      >
        <span class="text-lg font-bold" :style="{ color: venueColor }">{{
          pub.venue.short
        }}</span>
        <span
          v-if="pub.venue.track"
          class="text-sm text-gray-800 dark:text-gray-200"
        >
          {{ pub.venue.track }}
        </span>
      </div>
    </div>

    <!-- Details -->
    <div class="flex-1 min-w-0">
      <!-- Venue chip, track, award -->
      <div class="flex flex-wrap items-center gap-2 mb-2">
        <span
          class="px-2 py-0.5 rounded-sm text-sm font-bold"
          :style="{ color: venueColor, backgroundColor: venueColor + '1a' }"
        >
          {{ pub.venue.short }}
        </span>
        <span
          v-if="pub.venue.track"
          class="text-sm text-gray-800 dark:text-gray-200"
        >
          {{ pub.venue.track }}
        </span>
        <span
          v-if="award"
          class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-sm text-sm font-semibold border"
          :style="{
            color: award.color,
            borderColor: award.color + '66',
            backgroundColor: award.color + '14',
          }"
        >
          <i :class="award.icon" class="text-xs"></i>
          {{ award.label }}
          <span v-if="award.note" class="font-normal">· {{ award.note }}</span>
        </span>
        <span
          v-if="status"
          class="px-2 py-0.5 rounded-sm text-sm font-semibold border border-dashed"
          :style="{ color: status.color, borderColor: status.color }"
        >
          {{ status.label }}
        </span>
      </div>

      <!-- Title -->
      <h3
        class="font-bold text-primary dark:text-white leading-snug"
        :class="compact ? 'text-lg' : 'text-xl'"
      >
        <a
          v-if="titleUrl"
          :href="titleUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="hover:text-blueish dark:hover:text-secondary transition"
          >{{ pub.title }}</a
        >
        <template v-else>{{ pub.title }}</template>
      </h3>

      <!-- Authors: everyone high-contrast, you in bold accent color -->
      <p class="text-base text-primary dark:text-white mt-1">
        <template v-for="(a, i) in pub.authors" :key="a.name">
          <span
            :class="
              isMe(a.name) ? 'font-bold text-magenta dark:text-tertiary' : ''
            "
            >{{ a.name }}</span
          ><sup
            v-if="a.equal"
            class="ml-0.5"
            :class="isMe(a.name) ? 'text-magenta dark:text-tertiary' : ''"
            >†</sup
          ><span v-if="i < pub.authors.length - 1">, </span>
        </template>
      </p>

      <!-- Full venue name + equal-contribution legend -->
      <p class="text-sm text-gray-800 dark:text-gray-200 mt-1">
        <span v-if="!compact" class="italic">{{ venueDetails }}</span>
        <span v-if="hasEqual" :class="!compact ? 'ml-2' : ''"
          >† Equal contribution</span
        >
      </p>

      <!-- Links -->
      <div v-if="links.length" class="flex flex-wrap gap-2 mt-3">
        <a
          v-for="link in links"
          :key="link.type + link.url"
          :href="link.url"
          target="_blank"
          rel="noopener noreferrer"
          class="pub-link inline-flex items-center gap-1.5 px-3 py-1 rounded-sm text-sm font-medium border border-black/20 dark:border-white/20 text-primary dark:text-white transition"
          :style="{ '--link-color': link.color }"
        >
          <i :class="link.icon" :style="{ color: link.color }"></i>
          {{ link.label }}
        </a>
      </div>
    </div>
  </article>
</template>

<style scoped>
.pub-link:hover {
  border-color: var(--link-color);
  color: var(--link-color);
  background-color: color-mix(in srgb, var(--link-color) 10%, transparent);
}
</style>
