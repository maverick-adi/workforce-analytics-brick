<template>
  <div class="p-4 border border-white/10 rounded-lg">
    <div class="flex justify-between mb-4">
      <h3 class="text-xl font-bold text-white">Daily Analysis</h3>
      <UButton label="Recompute" @click="handleRecompute" :loading="recomputing" />
    </div>
    
    <div v-if="pending" class="text-white">Loading summaries...</div>
    <div v-else-if="summaries.length === 0" class="text-white/50 py-8 text-center bg-white/5 rounded">
      No analytics data found for this date.
    </div>
    <div v-else class="space-y-2">
      <div v-for="row in summaries" :key="row.id" class="p-3 bg-white/5 rounded-lg flex justify-between">
        <span>{{ row.employee.firstName }} {{ row.employee.lastName }}</span>
        <span class="font-mono">{{ row.actualHours }}h / {{ row.plannedHours }}h (Drift: {{ row.drift }}h)</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { format } from 'date-fns';

const date = ref(new Date());
const recomputing = ref(false);

const dateStr = computed(() => format(date.value, 'yyyy-MM-dd'));

const { data, pending, refresh } = await useAsyncGql('GetDailySummaries', { date: dateStr });

const summaries = computed(() => data.value?.dailySummaries || []);

const columns = [
  { accessorKey: 'employee.firstName', header: 'First Name' },
  { accessorKey: 'employee.lastName', header: 'Last Name' },
  { accessorKey: 'plannedHours', header: 'Planned' },
  { accessorKey: 'actualHours', header: 'Actual' },
  { accessorKey: 'drift', header: 'Drift' },
];

const handleRecompute = async () => {
  recomputing.value = true;
  try {
    await GqlRecomputeDailySummaries({ date: dateStr.value });
    await refresh();
    useToast().add({ title: 'Success', description: 'Daily summaries recomputed', color: 'success' });
  } finally {
    recomputing.value = false;
  }
};
</script>
