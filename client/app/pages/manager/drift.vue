<template>
  <div class="space-y-6">
    <UCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-lg font-bold">Drift & Overtime Analysis</h3>
          <div class="flex gap-2">
            <USelect v-model="view" :options="['Drift', 'Overtime']" />
            <USelect v-model="selectedMonth" :options="months" option-attribute="label" value-attribute="value" />
          </div>
        </div>
      </template>

      <div v-if="view === 'Drift'">
        <UTable :data="driftData" :loading="driftPending" :columns="driftColumns">
          <template #totalDrift-cell="{ row }">
            <span :class="row.original.totalDrift > 0 ? 'text-success-400' : 'text-error-400'" class="font-bold">
              {{ row.original.totalDrift.toFixed(2) }}h
            </span>
          </template>
        </UTable>
      </div>
      
      <div v-else>
        <UTable :data="overtimeData" :loading="overtimePending" :columns="overtimeColumns" />
      </div>
    </UCard>
  </div>
</template>

<script setup lang="ts">
const view = ref('Drift');
const selectedMonth = ref(new Date().getMonth() + 1);
const year = new Date().getFullYear();

const months = Array.from({ length: 12 }, (_, i) => ({
  label: new Date(2000, i).toLocaleString('default', { month: 'long' }),
  value: i + 1
}));

const { data: driftDataRaw, pending: driftPending } = await useAsyncGql('GetDriftReport', {
  startDate: `${year}-${String(selectedMonth.value).padStart(2, '0')}-01`,
  endDate: `${year}-${String(selectedMonth.value).padStart(2, '0')}-31`
});

const { data: overtimeDataRaw, pending: overtimePending } = await useAsyncGql('GetOvertimeReport', {
  year,
  month: selectedMonth
});

const driftData = computed(() => driftDataRaw.value?.driftReport || []);
const overtimeData = computed(() => overtimeDataRaw.value?.overtimeReport || []);

const driftColumns = [
  { accessorKey: 'employee.firstName', header: 'Name' },
  { accessorKey: 'totalDrift', header: 'Total Drift' },
  { accessorKey: 'averageDailyDrift', header: 'Avg Daily' },
];

const overtimeColumns = [
  { accessorKey: 'employee.firstName', header: 'Name' },
  { accessorKey: 'totalOvertime', header: 'Total Overtime' },
  { accessorKey: 'weeksWithOvertime', header: 'Weeks with OT' },
];
</script>
