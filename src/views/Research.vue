<template>
  <div class="max-w-8xl mx-auto px-6 md:px-12 py-10">
    <div class="flex flex-col md:flex-row md:items-start gap-10 md:gap-12 mb-2">
      <!-- Left profile card -->
      <div class="hidden md:block">
        <ProfileCard />
      </div>

      <!-- Right section -->
      <div class="flex-1 min-w-0">
        <!-- Title row: heading left, Scholar link right -->
        <div
          class="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 mb-5"
        >
          <h1
            class="mechsuit-font md:text-2xl text-2xl font-bold text-blueish dark:text-secondary"
          >
            Publications
          </h1>

          <!-- <a
            href="https://scholar.google.com/citations?hl=en&user=MFt6J4oAAAAJ"
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex items-center gap-2 text-sm text-primary dark:text-white hover:text-magenta dark:hover:text-tertiary transition"
          >
            <i class="fab fa-google-scholar text-base"></i>
            <span class="link-underline">Full list on Google Scholar</span>
            <i class="fas fa-arrow-up-right-from-square text-xs"></i>
          </a> -->
        </div>

        <div v-if="years.length" class="space-y-10">
          <section
            v-for="[year, pubs] in years"
            :key="year"
            class="md:grid md:grid-cols-[4rem_1fr] md:gap-6"
          >
            <h2
              class="text-2xl font-bold text-black dark:text-white mb-4 md:mb-0"
            >
              {{ year }}
            </h2>
            <div class="divide-y divide-black/10 dark:divide-white/10">
              <div v-for="pub in pubs" :key="pub.id" class="py-6 first:pt-0">
                <PublicationCard :pub="pub" />
              </div>
            </div>
          </section>
        </div>

        <div v-else class="text-primary dark:text-white leading-relaxed">
          <p>Coming soon...</p>
        </div>

        <!-- Optional: featured projects preview, pulling from your existing constants/projects.js -->
        <!--
        <div class="mt-10">
          <h3 class="mechsuit-font text-xl text-tertiary mb-4">Featured Projects</h3>
          ...
        </div>
        -->
      </div>
    </div>
  </div>
</template>

<script setup>
import { useHead } from "@vueuse/head";
import ProfileCard from "../components/ProfileCard.vue";
import PublicationCard from "../components/PublicationCard.vue";
import { publicationsByYear } from "../constants/publications";

const years = publicationsByYear();

useHead({
  meta: [
    { name: "description", content: "Colin Wu's research" },
    { property: "og:title", content: "Colin Wu" },
    { property: "og:description", content: "A little bit about me." },
  ],
});
</script>
