<!-- src/components/SelectedPublications.vue -->
<script setup>
import { selectedPublications } from "../constants/publications";
import PublicationCard from "./PublicationCard.vue";
</script>

<template>
  <div v-if="selectedPublications.length" class="max-w-6xl mx-auto w-full mt-8">
    <div class="flex items-center gap-3 mb-5">
      <div
        class="w-8 h-1 rounded-full bg-magenta dark:bg-secondary translate-y-[1px]"
      ></div>
      <p
        class="text-2xl font-bold text-primary dark:text-white whitespace-nowrap"
      >
        <span class="md:hidden">Publications</span>
        <span class="hidden md:inline">Selected Publications</span>
      </p>
      <div class="flex-1 h-px bg-black/10 dark:bg-white/50"></div>
      <router-link
        to="/research"
        class="flex items-center gap-1.5 link-underline text-sm translate-y-[2px] font-semibold text-blueish dark:text-secondary hover:text-magenta dark:hover:text-tertiary whitespace-nowrap transition"
      >
        View all <i class="fas fa-chevron-right text-xs"></i>
      </router-link>
    </div>

    <div class="divide-y divide-black/10 dark:divide-white/10">
      <div
        v-for="pub in selectedPublications"
        :key="pub.id"
        class="py-5 first:pt-0"
      >
        <PublicationCard :pub="pub" />
      </div>
    </div>
  </div>
</template>
