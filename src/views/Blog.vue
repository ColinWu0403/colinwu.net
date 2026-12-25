<!-- src/views/Blog.vue -->
<template>
  <div class="relative">
    <AsciiWaves
      class="quiet-center spotlight"
      :style="{
        '--column': '28rem',
        '--light': light.on ? 0.6 : 0,
        '--light-x': `${light.x}px`,
        '--light-y': `${light.y}px`,
      }"
      :waves="['tone', 'dots', 'spectrum', 'heartbeat', 'saw']"
    />
    <div class="relative z-10 max-w-4xl mx-auto px-6 md:px-12 py-6">
      <h1
        class="mechsuit-font text-2xl font-bold text-blueish dark:text-secondary mb-2"
      >
        Blog
      </h1>
      <p class="text-primary dark:text-white mb-6">Listen to me yap here</p>

      <div class="space-y-4">
        <router-link
          v-for="post in posts"
          :key="post.slug"
          :to="`/blog/${post.slug}`"
          class="group block border border-magenta/30 dark:border-secondary/30 rounded-sm px-5 py-3 hover:border-magenta dark:hover:border-secondary transition"
          @pointerenter="moveLight"
          @pointermove="moveLight"
          @pointerleave="light.on = false"
        >
          <h2
            class="text-xl font-bold text-primary dark:text-white group-hover:text-magenta dark:group-hover:text-secondary transition"
          >
            {{ post.title }}
          </h2>
          <p class="text-gray-600 dark:text-gray-400 text-md mt-1">
            {{ post.description }}
          </p>
          <p class="text-sm text-magenta dark:text-secondary mt-3">
            {{
              formatDate(post.date, {
                year: "numeric",
                month: "short",
                day: "numeric",
              })
            }}
          </p>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { reactive } from "vue";
import { useHead } from "@vueuse/head";
import AsciiWaves from "../components/AsciiWaves.vue";
import { formatDate } from "../utils/date";

// Hovering a post lights up the waves behind it, around the cursor
const light = reactive({ on: false, x: 0, y: 0 });
function moveLight(e) {
  if (e.pointerType !== "mouse") return;
  light.on = true;
  light.x = e.clientX;
  light.y = e.clientY;
}

const modules = import.meta.glob("../content/blog/\*.md", {
  eager: true,
  query: "?raw",
  import: "default",
});

// Parsing markdown files
function parseFrontmatter(raw) {
  const match = raw.match(/^---\n([\s\S]*?)\n---/);
  if (!match) return {};
  const data = {};
  match[1].split("\n").forEach((line) => {
    const idx = line.indexOf(":");
    if (idx === -1) return;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    data[key] = value;
  });
  return data;
}

const posts = Object.entries(modules)
  .map(([path, raw]) => {
    const slug = path.split("/").pop().replace(".md", "");
    return { slug, ...parseFrontmatter(raw) };
  })
  .sort((a, b) => new Date(b.date) - new Date(a.date));

useHead({
  meta: [
    { name: "description", content: "My Blog." },
    { property: "og:description", content: "My Blog." },
    { property: "og:title", content: "Blog" },
    { property: "og:image", content: "https://vitejs.dev/logo.svg" },
  ],
});
</script>
