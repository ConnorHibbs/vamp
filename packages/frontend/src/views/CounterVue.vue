<script setup lang="ts">
import { onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useCounterStore } from '../stores/counter';

const counterStore = useCounterStore();
const { count, loading, saving, error } = storeToRefs(counterStore);

onMounted(() => {
  void counterStore.fetchCount();
});
</script>

<template>
  <section class="counter-view">
    <h1>Counter</h1>

    <p v-if="loading">Loading count from server...</p>
    <p v-else class="count-readout">
      Current Count: <strong>{{ count }}</strong>
    </p>

    <div class="actions">
      <button
        type="button"
        :disabled="loading || saving || count <= 0"
        @click="counterStore.decrement()"
      >
        -1
      </button>

      <button
        type="button"
        :disabled="loading || saving"
        @click="counterStore.increment()"
      >
        +1
      </button>

      <button
        type="button"
        :disabled="loading || saving"
        @click="counterStore.saveCount()"
      >
        {{ saving ? 'Saving...' : 'Save Count' }}
      </button>
    </div>

    <p v-if="error" class="error" role="alert">
      {{ error }}
    </p>
  </section>
</template>