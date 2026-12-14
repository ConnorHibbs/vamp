import { ref } from 'vue';
import { defineStore } from 'pinia';
import type { CounterPayload, CounterResponse } from '@vamp/schemas';

export const useCounterStore = defineStore('counter', () => {
  const count = ref<number>(0);
  const loading = ref<boolean>(false);
  const saving = ref<boolean>(false);
  const error = ref<string | null>(null);

  async function fetchCount(): Promise<void> {
    loading.value = true;
    error.value = null;

    try {
      const response = await fetch('/api/count');
      if (!response.ok) {
        throw new Error(`Failed to fetch count (${response.status})`);
      }
      const data: CounterResponse = await response.json();
      count.value = data.value;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unable to fetch count';
    } finally {
      loading.value = false;
    }
  }

  function increment(): void {
    count.value += 1;
  }

  function decrement(): void {
    count.value = Math.max(0, count.value - 1);
  }

  async function saveCount(): Promise<void> {
    saving.value = true;
    error.value = null;

    const payload: CounterPayload = { value: count.value };

    try {
      const response = await fetch('/api/count', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error(`Failed to save count (${response.status})`);
      }
      const data: CounterResponse = await response.json();
      count.value = data.value;
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Unable to save count';
    } finally {
      saving.value = false;
    }
  }

  return {
    count,
    loading,
    saving,
    error,
    fetchCount,
    increment,
    decrement,
    saveCount,
  };
});