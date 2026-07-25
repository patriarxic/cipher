<script setup lang="ts">
defineProps<{
  password: string;
  copied: boolean;
  strength: "weak" | "fair" | "good" | "strong";
}>();

defineEmits<{
  copy: [];
  generate: [];
}>();
</script>

<template>
  <div class="password-container">
    <div class="generated-password">
      <input
        class="generated-password-input"
        type="text"
        id="generatedPassword"
        :value="password"
        placeholder="Generate a password"
        readonly
        aria-label="Generated password"
      />

      <button
        type="button"
        class="button copy-button"
        :class="{ 'is-copied': copied }"
        :disabled="!password"
        :aria-disabled="!password"
        :title="!password ? 'Nothing to copy' : copied ? 'Copied' : 'Copy password'"
        :aria-label="
          !password ? 'Nothing to copy' : copied ? 'Copied' : 'Copy password'
        "
        @click="$emit('copy')"
      >
        <svg v-if="!copied" viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M0 6.75C0 5.784.784 5 1.75 5h1.5a.75.75 0 0 1 0 1.5h-1.5a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-1.5a.75.75 0 0 1 1.5 0v1.5A1.75 1.75 0 0 1 9.25 16h-7.5A1.75 1.75 0 0 1 0 14.25Z"
          />
          <path
            d="M5 1.75C5 .784 5.784 0 6.75 0h7.5C15.216 0 16 .784 16 1.75v7.5A1.75 1.75 0 0 1 14.25 11h-7.5A1.75 1.75 0 0 1 5 9.25Zm1.75-.25a.25.25 0 0 0-.25.25v7.5c0 .138.112.25.25.25h7.5a.25.25 0 0 0 .25-.25v-7.5a.25.25 0 0 0-.25-.25Z"
          />
        </svg>
        <svg v-else viewBox="0 0 16 16" aria-hidden="true">
          <path
            d="M13.78 4.22a.75.75 0 0 1 0 1.06l-7.25 7.25a.75.75 0 0 1-1.06 0L2.22 9.28a.75.75 0 0 1 1.06-1.06L6 10.94l6.72-6.72a.75.75 0 0 1 1.06 0Z"
            fill="currentColor"
          />
        </svg>
      </button>

      <button
        type="button"
        class="button generate-button"
        aria-label="Generate password"
        @click="$emit('generate')"
      >
        Generate
      </button>
    </div>

    <div
      class="strength"
      :data-level="strength"
      aria-live="polite"
      aria-atomic="true"
    >
      <span class="strength-label">Strength</span>
      <div class="strength-bar" aria-hidden="true">
        <span class="strength-fill" />
      </div>
      <span class="strength-value">{{ strength }}</span>
    </div>
  </div>
</template>

<style scoped>
.password-container {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  width: 100%;
}

.generated-password {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.35rem;
}

.generated-password-input {
  font-size: 1rem;
  flex-grow: 1;
  min-width: 0;
  height: 2.25rem;
  padding: 0 0.65rem;
  border: none;
  border-radius: 0.25rem;
  background: var(--page-bg);
  color: var(--text-color);
}

.generated-password-input::placeholder {
  color: var(--placeholder-color);
}

.button {
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border-radius: 0.45rem;
  padding: 0.5rem;
  margin: 0;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.button svg {
  width: 1rem;
  height: 1rem;
  fill: currentColor;
}

.generate-button {
  background-color: var(--red-1);
  color: var(--neutral-0);
  font-weight: 700;
  font-size: 0.825rem;
  padding: 0.5rem 0.85rem;
  height: 2.25rem;
}

.generate-button:hover {
  background-color: color-mix(in srgb, var(--red-1) 85%, black);
  color: var(--neutral-0);
}

.copy-button {
  position: relative;
  background-color: transparent;
  border: none;
  color: var(--text-color);
  width: 2.25rem;
  height: 2.25rem;
  min-width: 2.25rem;
  padding: 0;
}

.copy-button:hover:not(:disabled) {
  background-color: var(--neutral-2);
}

.copy-button:focus-visible {
  outline: 2px solid var(--red-1);
  outline-offset: 1px;
}

.copy-button:disabled {
  opacity: 0.35;
  cursor: default;
}

.copy-button.is-copied {
  background-color: var(--red-1);
  color: var(--neutral-0);
}

.strength {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.75rem;
  font-size: 0.75rem;
  text-transform: capitalize;
  color: var(--neutral-6);
}

.strength-bar {
  height: 0.35rem;
  border-radius: 999px;
  background: var(--border);
  overflow: hidden;
}

.strength-fill {
  display: block;
  height: 100%;
  width: 25%;
  border-radius: inherit;
  background: var(--red-1);
  transition:
    width 0.2s ease,
    background-color 0.2s ease;
}

.strength[data-level="fair"] .strength-fill {
  width: 50%;
  background: color-mix(in srgb, var(--red-1) 45%, var(--neutral-5));
}

.strength[data-level="good"] .strength-fill {
  width: 75%;
  background: color-mix(in srgb, var(--red-1) 20%, var(--neutral-6));
}

.strength[data-level="strong"] .strength-fill {
  width: 100%;
  background: color-mix(in srgb, var(--red-1) 8%, var(--neutral-7));
}
</style>
