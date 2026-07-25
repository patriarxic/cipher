<script setup lang="ts">
import { computed } from "vue";
import { PhMinus, PhPlus } from "@phosphor-icons/vue";
import { MAX_LENGTH, MIN_LENGTH } from "../utils/generatePassword";

const ICON_SIZE = 14;

type CharsetKey = "uppercase" | "lowercase" | "numbers" | "symbols";

const props = defineProps<{
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
}>();

const emit = defineEmits<{
  "update:length": [value: number];
  "update:uppercase": [value: boolean];
  "update:lowercase": [value: boolean];
  "update:numbers": [value: boolean];
  "update:symbols": [value: boolean];
  "update:excludeAmbiguous": [value: boolean];
}>();

const charsetCount = computed(
  () =>
    [props.uppercase, props.lowercase, props.numbers, props.symbols].filter(
      Boolean,
    ).length,
);

function isLastCharset(enabled: boolean) {
  return enabled && charsetCount.value <= 1;
}

function onCharsetChange(key: CharsetKey, event: Event) {
  const input = event.target as HTMLInputElement;
  if (!input.checked && charsetCount.value <= 1) {
    input.checked = true;
    return;
  }
  switch (key) {
    case "uppercase":
      emit("update:uppercase", input.checked);
      break;
    case "lowercase":
      emit("update:lowercase", input.checked);
      break;
    case "numbers":
      emit("update:numbers", input.checked);
      break;
    case "symbols":
      emit("update:symbols", input.checked);
      break;
  }
}

function clamp(value: number) {
  return Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, value));
}

function stepLength(delta: number) {
  emit("update:length", clamp(props.length + delta));
}

// Only the upper bound is enforced while typing; a partially typed value such
// as "1" on the way to "16" must not snap to the minimum mid-keystroke.
function onLengthInput(event: Event) {
  const input = event.target as HTMLInputElement;
  const parsed = Number.parseInt(input.value, 10);
  if (Number.isNaN(parsed)) return;

  if (parsed > MAX_LENGTH) {
    input.value = String(MAX_LENGTH);
    emit("update:length", MAX_LENGTH);
  } else if (parsed >= MIN_LENGTH) {
    emit("update:length", parsed);
  }
}

function onLengthCommit(event: Event) {
  const input = event.target as HTMLInputElement;
  const parsed = Number.parseInt(input.value, 10);
  const next = Number.isNaN(parsed) ? props.length : clamp(parsed);
  input.value = String(next);
  emit("update:length", next);
}
</script>

<template>
  <ul class="options-container">
    <li class="option">
      <div class="length-control">
        <input
          class="number-input"
          type="number"
          id="length"
          inputmode="numeric"
          :min="MIN_LENGTH"
          :max="MAX_LENGTH"
          step="1"
          :value="length"
          @input="onLengthInput"
          @change="onLengthCommit"
          @blur="onLengthCommit"
        />
        <button
          type="button"
          class="stepper"
          aria-label="Decrease password length"
          :disabled="length <= MIN_LENGTH"
          @click="stepLength(-1)"
        >
          <PhMinus :size="ICON_SIZE" weight="bold" />
        </button>
        <button
          type="button"
          class="stepper"
          aria-label="Increase password length"
          :disabled="length >= MAX_LENGTH"
          @click="stepLength(1)"
        >
          <PhPlus :size="ICON_SIZE" weight="bold" />
        </button>
      </div>
      <label for="length"
        >Password length ({{ MIN_LENGTH }}–{{ MAX_LENGTH }})</label
      >
    </li>
    <li class="option option--toggle">
      <label class="toggle-row" for="uppercase">
        <input
          class="check"
          type="checkbox"
          id="uppercase"
          :checked="uppercase"
          :disabled="isLastCharset(uppercase)"
          @change="onCharsetChange('uppercase', $event)"
        />
        <span class="toggle-text">Include uppercase</span>
      </label>
    </li>
    <li class="option option--toggle">
      <label class="toggle-row" for="lowercase">
        <input
          class="check"
          type="checkbox"
          id="lowercase"
          :checked="lowercase"
          :disabled="isLastCharset(lowercase)"
          @change="onCharsetChange('lowercase', $event)"
        />
        <span class="toggle-text">Include lowercase</span>
      </label>
    </li>
    <li class="option option--toggle">
      <label class="toggle-row" for="numbers">
        <input
          class="check"
          type="checkbox"
          id="numbers"
          :checked="numbers"
          :disabled="isLastCharset(numbers)"
          @change="onCharsetChange('numbers', $event)"
        />
        <span class="toggle-text">Include numbers</span>
      </label>
    </li>
    <li class="option option--toggle">
      <label class="toggle-row" for="symbols">
        <input
          class="check"
          type="checkbox"
          id="symbols"
          :checked="symbols"
          :disabled="isLastCharset(symbols)"
          @change="onCharsetChange('symbols', $event)"
        />
        <span class="toggle-text">Include symbols</span>
      </label>
    </li>
    <li class="option option--toggle">
      <label class="toggle-row" for="excludeAmbiguous">
        <input
          class="check"
          type="checkbox"
          id="excludeAmbiguous"
          :checked="excludeAmbiguous"
          @change="
            emit(
              'update:excludeAmbiguous',
              ($event.target as HTMLInputElement).checked,
            )
          "
        />
        <span class="toggle-text">Exclude ambiguous (0 O I l 1)</span>
      </label>
    </li>
  </ul>
</template>

<style scoped>
.options-container {
  display: flex;
  flex-direction: column;
  align-self: stretch;
  list-style: none;
  border: 1px solid var(--border);
  border-radius: 0.25rem;
}

.option {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0.75rem;
  min-height: 2.75rem;
  width: 100%;
}

.options-container > * + * {
  border-top: 1px solid var(--border);
}

/* The label owns the row padding so the entire row is a hit target. */
.option--toggle {
  padding: 0;
  gap: 0;
}

.toggle-row {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  padding: 0.5rem 0.75rem;
  min-height: 2.75rem;
  font-size: 0.8rem;
  color: var(--text-color);
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.toggle-row:hover {
  background: var(--neutral-2);
}

.toggle-row:has(.check:disabled) {
  cursor: default;
}

.options-container > li:last-child .toggle-row {
  border-radius: 0 0 0.25rem 0.25rem;
}

.length-control {
  display: inline-flex;
  align-items: center;
  gap: 0.15rem;
  flex-shrink: 0;
}

/* Borderless icon tools — matches Signet ToolButton chrome. */
.stepper {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  padding: 0;
  border: none;
  border-radius: 0.45rem;
  background: transparent;
  color: var(--text-color);
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.stepper :deep(svg) {
  display: block;
  flex-shrink: 0;
}

.stepper:hover:not(:disabled) {
  background: var(--neutral-2);
}

.stepper:focus-visible {
  outline: 2px solid var(--red-1);
  outline-offset: 1px;
}

.stepper:disabled {
  opacity: 0.35;
  cursor: default;
}

/* Inset field chrome shared with Signet's W/H/R controls. */
.number-input {
  width: 2.75rem;
  height: 1.75rem;
  flex-shrink: 0;
  padding: 0 0.2rem;
  border: none;
  border-radius: 0.25rem;
  background: var(--page-bg);
  color: var(--text-color);
  font: inherit;
  font-size: 0.75rem;
  font-variant-numeric: tabular-nums;
  text-align: center;
  outline: none;
  /* Native spinners fight the flat inset look used across the family. */
  appearance: textfield;
  -moz-appearance: textfield;
}

.number-input::-webkit-outer-spin-button,
.number-input::-webkit-inner-spin-button {
  margin: 0;
  appearance: none;
  -webkit-appearance: none;
}

.number-input:focus-visible {
  outline: 2px solid var(--red-1);
  outline-offset: 1px;
}

/* Ported from SimplePad's task-list checkbox. */
.check {
  appearance: none;
  -webkit-appearance: none;
  width: 1rem;
  height: 1rem;
  margin: 0;
  border: 1.5px solid var(--neutral-5);
  border-radius: 0.25rem;
  background: transparent;
  cursor: pointer;
  flex-shrink: 0;
  display: grid;
  place-content: center;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease;
}

.check::before {
  content: "";
  width: 0.55rem;
  height: 0.55rem;
  transform: scale(0);
  transition: transform 0.12s ease;
  /* Match generate-button text on red fill (theme-aware). */
  background-color: var(--neutral-0);
  clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 80% 0%, 43% 62%);
}

.check:checked {
  background: var(--red-1);
  border-color: var(--red-1);
}

.check:checked::before {
  transform: scale(1);
}

.check:disabled {
  opacity: 0.55;
  cursor: default;
}

.check:focus-visible {
  outline: 2px solid var(--red-1);
  outline-offset: 2px;
}

.option label {
  width: 100%;
  font-size: 0.8rem;
  cursor: pointer;
  color: var(--text-color);
}
</style>
