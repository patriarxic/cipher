<script setup lang="ts">
import GeneratedPassword from "./components/GeneratedPassword.vue";
import PasswordOptions from "./components/PasswordOptions.vue";
import { usePasswordGenerator } from "./composables/usePasswordGenerator";
import { useTheme } from "./composables/useTheme";

/** Newest history at index 0 → oldest fades toward the bottom. */
const HISTORY_OPACITY = [0.9, 0.72, 0.55, 0.4, 0.25] as const;

const { isDark, toggleTheme } = useTheme();
const {
  options,
  password,
  history,
  error,
  copied,
  strength,
  generate,
  copy,
} = usePasswordGenerator();
</script>

<template>
  <main class="main">
    <div class="app-actions">
      <button
        type="button"
        class="action-btn"
        :title="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
        @click="toggleTheme"
      >
        <svg
          v-if="isDark"
          class="action-icon"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="4" fill="currentColor" />
          <path
            d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
          />
        </svg>
        <svg v-else class="action-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M21 14.5A8.5 8.5 0 0 1 9.5 3 7 7 0 1 0 21 14.5z"
            fill="currentColor"
          />
        </svg>
      </button>
    </div>

    <div class="stage">
      <section class="container">
        <header class="header">
          <h1>Cipher</h1>
          <p>
            A secure, client-side password generator. Nothing leaves your
            browser.
          </p>
        </header>

        <GeneratedPassword
          :password="password"
          :copied="copied"
          :strength="strength"
          @copy="copy"
          @generate="generate"
        />

        <PasswordOptions
          v-model:length="options.length"
          v-model:uppercase="options.uppercase"
          v-model:lowercase="options.lowercase"
          v-model:numbers="options.numbers"
          v-model:symbols="options.symbols"
          v-model:exclude-ambiguous="options.excludeAmbiguous"
        />

        <p v-if="error" class="error" role="alert">{{ error }}</p>

        <div class="guide guide-horizontal guide-top"></div>
        <div class="guide guide-horizontal guide-bottom"></div>
        <div class="guide guide-vertical guide-left"></div>
        <div class="guide guide-vertical guide-right"></div>
      </section>

      <ol v-if="history.length" class="history" aria-label="Recent passwords">
        <li
          v-for="(entry, index) in history"
          :key="`${index}-${entry}`"
          class="history-item"
          :style="{ opacity: HISTORY_OPACITY[index] ?? 0.25 }"
        >
          <span class="history-password">{{ entry }}</span>
        </li>
      </ol>
    </div>
  </main>
</template>

<style scoped>
.main {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  position: relative;
  overflow-x: hidden;
  overflow-y: auto;
}

.app-actions {
  position: fixed;
  top: 1rem;
  right: 1rem;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.action-btn {
  width: 2.75rem;
  height: 2.75rem;
  min-width: 2.75rem;
  min-height: 2.75rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-color);
  cursor: pointer;
  transition:
    background-color 0.2s ease,
    color 0.2s ease;
}

.action-btn:hover {
  background-color: var(--neutral-2);
}

.action-btn:focus-visible {
  outline: 2px solid var(--red-1);
  outline-offset: 2px;
}

.action-icon {
  width: 1.25rem;
  height: 1.25rem;
  display: block;
}

.stage {
  /* Relative wrapper: card stays the flex-centering target; history is out of flow. */
  position: relative;
  width: 100%;
  max-width: 600px;
}

.container {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  width: 100%;
  padding: 2rem;
  gap: 1.5rem;
  background: var(--surface);
}

.header {
  display: flex;
  flex-direction: column;
  width: 100%;
  gap: 0.5rem;
}

.header h1 {
  font-size: 1.75rem;
  font-weight: 700;
}

.header p {
  color: var(--neutral-6);
  font-size: 0.95rem;
}

.error {
  width: 100%;
  font-size: 0.8rem;
  color: var(--red-1);
}

.history {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 0 0.35rem;
  margin: 0.65rem 0 0;
}

.history-item {
  min-width: 0;
  padding: 0.35rem 0.5rem;
  color: var(--neutral-6);
}

.history-password {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: ui-monospace, "Cascadia Code", "SF Mono", Menlo, Consolas,
    monospace;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
  user-select: text;
  cursor: text;
}

.guide {
  position: absolute;
  background: var(--border);
  pointer-events: none;
}

.guide-horizontal {
  height: 1px;
  width: 100vw;
  left: 50%;
  transform: translateX(-50%);
}

.guide-top {
  top: 0;
}

.guide-bottom {
  bottom: 0;
}

.guide-vertical {
  width: 1px;
  height: 100vh;
  top: 50%;
  transform: translateY(-50%);
}

.guide-left {
  left: 0;
}

.guide-right {
  right: 0;
}
</style>
