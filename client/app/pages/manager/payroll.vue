<template>
  <div class="space-y-6">
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Summary Table -->
      <UCard class="lg:col-span-2">
        <template #header>
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-bold">Monthly Summary & Payroll</h3>
            <div class="flex gap-2">
              <UButton icon="i-heroicons-arrow-down-tray" label="Export CSV" variant="soft" @click="handleExport" />
              <UButton icon="i-heroicons-lock-closed" label="Lock Period" color="warning" @click="showLockModal = true" />
            </div>
          </div>
        </template>

        <UTable :data="summaries" :loading="pending" :columns="columns">
          <template #payroll-cell="{ row }">
            <UButton 
              v-if="!row.original.payrollEntry" 
              label="Add Payroll" 
              size="xs" 
              @click="openPayroll(row.original)" 
            />
            <div v-else class="text-xs">
              <span class="font-bold text-primary">{{ row.original.payrollEntry?.netSalary.toFixed(2) }}€ Net</span>
            </div>
          </template>
        </UTable>
      </UCard>

      <!-- Stats / Actions -->
      <div class="space-y-6">
        <UCard>
          <template #header><h4 class="font-bold">Summary Stats</h4></template>
          <div class="space-y-4">
            <div class="flex justify-between"><span>Total Hours:</span><span class="font-bold">{{ totalHours }}h</span></div>
            <div class="flex justify-between"><span>Total Gross:</span><span class="font-bold">{{ totalGross }}€</span></div>
          </div>
        </UCard>
      </div>
    </div>

    <!-- Lock Modal -->
    <UModal v-model="showLockModal">
      <UCard>
        <template #header>Confirm Period Lock</template>
        <div class="space-y-4">
          <p>Are you sure you want to lock the period for {{ selectedMonthLabel }} {{ year }}?</p>
          <UTextarea v-model="lockReason" placeholder="Reason for locking..." />
        </div>
        <template #footer>
          <div class="flex justify-end gap-2">
            <UButton label="Cancel" variant="ghost" @click="showLockModal = false" />
            <UButton label="Lock Period" color="warning" @click="handleLock" />
          </div>
        </template>
      </UCard>
    </UModal>
  </div>
</template>

<script setup lang="ts">
const year = ref(2025);
const month = ref(new Date().getMonth() + 1);
const showLockModal = ref(false);
const lockReason = ref('');

const selectedMonthLabel = computed(() => {
  return new Date(year.value, month.value - 1).toLocaleString('default', { month: 'long' });
});

const { data, pending, refresh } = await useAsyncGql('GetMonthlySummaries', { year, month });
const summaries = computed(() => data.value?.monthlySummaries || []);

const totalHours = computed(() => summaries.value.reduce((s, r) => s + r.totalActualHours, 0).toFixed(1));
const totalGross = computed(() => summaries.value.reduce((s, r) => s + (r.payrollEntry?.grossSalary || 0), 0).toFixed(2));

const columns = [
  { accessorKey: 'employee.firstName', header: 'Employee' },
  { accessorKey: 'totalActualHours', header: 'Hours' },
  { accessorKey: 'daysWorked', header: 'Worked' },
  { accessorKey: 'daysAbsent', header: 'Absent' },
  { accessorKey: 'payroll', header: 'Payroll' },
];

const handleExport = () => {
  window.open(`http://localhost:3001/export/payroll/${year.value}/${month.value}`, '_blank');
};

const handleLock = async () => {
  await GqlLockPeriod({ year: year.value, month: month.value, reason: lockReason.value });
  showLockModal.value = false;
  await refresh();
  useToast().add({ title: 'Locked', description: 'Period has been locked', color: 'warning' });
};

const openPayroll = (row: any) => {
  // Navigation to a payroll entry page or open a nested modal
};
</script>
