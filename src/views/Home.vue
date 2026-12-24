<!-- src/views/Home.vue -->
<template>
  <div class="relative max-w-8xl mx-auto px-6 md:px-12 py-10">
    <AsciiWaves
      class="quiet-center"
      :waves="['tone', 'dots', 'spectrum', 'heartbeat']"
    />
    <div class="relative z-10">
      <ProfileBanner />
      <NewsSection />
      <SelectedPublications />
      <SkillsSection />
      <ProjectSection />
      <AdvisorsSection />
      <MiscSection />
    </div>
  </div>
</template>

<script setup>
import { useHead } from "@vueuse/head";
import ProfileCard from "../components/ProfileCard.vue";
import ProfileBanner from "../components/ProfileBanner.vue";
import NewsSection from "../components/NewsSection.vue";
import AdvisorsSection from "../components/AdvisorsSection.vue";
import MiscSection from "../components/MiscSection.vue";
import SkillsSection from "../components/SkillsSection.vue";
import ProjectSection from "../components/ProjectSection.vue";
import SelectedPublications from "../components/SelectedPublications.vue";
import AsciiWaves from "../components/AsciiWaves.vue";

useHead({
  meta: [
    { name: "description", content: "Colin Wu's personal website" },
    { property: "og:title", content: "Colin Wu" },
    { property: "og:description", content: "A little bit about me." },
  ],
});
</script>

<style scoped>
/* Waves are full strength at the screen edges and faint behind the content
   column (max-w-6xl). On small screens the bright edge is the page padding. */
.quiet-center {
  --quiet: rgb(0 0 0 / 0.15);
  --bright-until: max(0px, 50% - 46rem);
  --quiet-from: max(1.5rem, 50% - 37rem);
  mask-image: linear-gradient(
    to right,
    #000 var(--bright-until),
    var(--quiet) var(--quiet-from),
    var(--quiet) calc(100% - var(--quiet-from)),
    #000 calc(100% - var(--bright-until))
  );
}

/* Decorative divider styles */
.divider-line-long {
  position: relative;
  width: 50vw; /* Adjust to viewport width */
  max-width: 30rem; /* Max width for larger screens */
  height: 0.75rem;
  background-color: #17ffc4;
  overflow: hidden;

  /* Clip the bottom right corner to create a diagonal cut */
  clip-path: polygon(0 0, 100% 0, calc(100% - 1rem) 100%, 0% 100%);
  z-index: 1; /* Ensure this line is on top */
}

.divider-line-long::before {
  content: "";
  position: absolute;
  top: -2rem; /* Adjust to position the diagonal cut */
  right: 0;
  width: 0;
  height: 0;
  border-style: solid;
  border-width: 2rem 0 0 2rem; /* Adjust size of diagonal cut */
  border-color: transparent transparent #17ffc4 transparent;
}

.divider-line-short {
  position: relative;
  width: 48vw; /* Adjust to viewport width */
  max-width: 29rem; /* Max width for larger screens */
  height: 0.75rem;
  background-color: #e80f58;
  overflow: hidden;
  margin-top: -0.5rem; /* Adjust to overlap the long divider */

  /* Clip the bottom right corner to create a diagonal cut */
  clip-path: polygon(0 0, 100% 0, calc(100% - 1rem) 100%, 0% 100%);
  z-index: 2; /* Ensure this line is below the shorter line */
}

.divider-line-short::before {
  content: "";
  position: absolute;
  top: -1rem; /* Adjust to position the diagonal cut */
  right: 0;
  width: 0;
  height: 0;
  border-style: solid;
  border-width: 1rem 0 0 1rem; /* Adjust size of diagonal cut */
  border-color: transparent transparent #17ffc4 transparent;
}
</style>
