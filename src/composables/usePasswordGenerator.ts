import { computed, onMounted, reactive, ref, watch } from "vue";
import {
  estimateStrength,
  generatePassword,
  MAX_LENGTH,
  MIN_LENGTH,
  type PasswordOptions,
  type StrengthLevel,
} from "../utils/generatePassword";

const STORAGE_KEY = "cipher-options";
const HISTORY_LIMIT = 5;

const defaults: PasswordOptions = {
  length: 16,
  uppercase: true,
  lowercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false,
};

function asBoolean(value: unknown, fallback: boolean): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function clampLength(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return defaults.length;
  }
  return Math.min(MAX_LENGTH, Math.max(MIN_LENGTH, Math.floor(value)));
}

function loadOptions(): PasswordOptions {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...defaults };
    const parsed = JSON.parse(raw) as Partial<PasswordOptions>;

    const options: PasswordOptions = {
      length: clampLength(parsed.length),
      uppercase: asBoolean(parsed.uppercase, defaults.uppercase),
      lowercase: asBoolean(parsed.lowercase, defaults.lowercase),
      numbers: asBoolean(parsed.numbers, defaults.numbers),
      symbols: asBoolean(parsed.symbols, defaults.symbols),
      excludeAmbiguous: asBoolean(
        parsed.excludeAmbiguous,
        defaults.excludeAmbiguous,
      ),
    };

    const hasCharset =
      options.uppercase ||
      options.lowercase ||
      options.numbers ||
      options.symbols;

    if (!hasCharset) {
      options.uppercase = defaults.uppercase;
      options.lowercase = defaults.lowercase;
      options.numbers = defaults.numbers;
      options.symbols = defaults.symbols;
    }

    return options;
  } catch {
    return { ...defaults };
  }
}

function persistOptions(options: PasswordOptions) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(options));
  } catch {
    // ignore
  }
}

export function usePasswordGenerator() {
  const options = reactive<PasswordOptions>(loadOptions());
  const password = ref("");
  const history = ref<string[]>([]);
  const error = ref("");
  const copied = ref(false);
  let copyTimer: ReturnType<typeof setTimeout> | undefined;

  const strength = computed<StrengthLevel>(() =>
    estimateStrength(password.value, options),
  );

  const pushHistory = (previous: string) => {
    if (!previous) return;
    history.value = [previous, ...history.value.filter((p) => p !== previous)].slice(
      0,
      HISTORY_LIMIT,
    );
  };

  const generate = () => {
    error.value = "";
    const previous = password.value;
    try {
      const next = generatePassword({
        ...options,
        length: clampLength(options.length),
      });
      pushHistory(previous);
      password.value = next;
    } catch (e) {
      // Keep the current password — never wipe into empty / useless history.
      error.value =
        e instanceof Error ? e.message : "Could not generate password.";
    }
  };

  const copy = async () => {
    if (!password.value) return;
    try {
      await navigator.clipboard.writeText(password.value);
      copied.value = true;
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copied.value = false;
      }, 2000);
    } catch {
      error.value = "Could not copy to clipboard.";
    }
  };

  // Persist + regenerate whenever options change (length, checkboxes, steppers).
  watch(
    options,
    (value) => {
      persistOptions({
        ...value,
        length: clampLength(value.length),
      });
      generate();
    },
    { deep: true },
  );

  onMounted(generate);

  return {
    options,
    password,
    history,
    error,
    copied,
    strength,
    generate,
    copy,
  };
}
