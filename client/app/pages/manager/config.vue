<template>
  <div class="space-y-6 max-w-4xl">
    <UCard>
      <template #header><h3 class="text-lg font-bold">Overtime Configuration</h3></template>
      <UForm :state="overtimeState" class="space-y-4" @submit="saveOvertime">
        <div class="grid grid-cols-2 gap-4">
          <UFormField label="Daily Threshold (hours)">
            <UInput v-model.number="overtimeState.dailyThreshold" type="number" step="0.5" />
          </UFormField>
          <UFormField label="Weekly Threshold (hours)">
            <UInput v-model.number="overtimeState.weeklyThreshold" type="number" step="0.5" />
          </UFormField>
        </div>
        <UButton type="submit" label="Save Overtime Config" :loading="savingOvertime" />
      </UForm>
    </UCard>

    <UCard>
      <template #header><h3 class="text-lg font-bold">URSSAF Charge Rates</h3></template>
      <UForm :state="urssafState" class="space-y-4" @submit="saveUrssaf">
        <div class="grid grid-cols-2 gap-4">
          <UFormField label="Employer Rate (%)">
            <UInput v-model.number="urssafState.employerChargeRate" type="number" step="0.01" />
          </UFormField>
          <UFormField label="Employee Rate (%)">
            <UInput v-model.number="urssafState.employeeChargeRate" type="number" step="0.01" />
          </UFormField>
        </div>
        <UButton type="submit" label="Save URSSAF Config" :loading="savingUrssaf" />
      </UForm>
    </UCard>
  </div>
</template>

<script setup lang="ts">
const overtimeState = reactive({ dailyThreshold: 8, weeklyThreshold: 35 });
const urssafState = reactive({ employerChargeRate: 0.45, employeeChargeRate: 0.22 });

const savingOvertime = ref(false);
const savingUrssaf = ref(false);

const saveOvertime = async () => {
  savingOvertime.value = true;
  // Mutation call here
  setTimeout(() => {
    savingOvertime.value = false;
    useToast().add({ title: 'Saved', description: 'Overtime config updated' });
  }, 500);
};

const saveUrssaf = async () => {
  savingUrssaf.value = true;
  // Mutation call here
  setTimeout(() => {
    savingUrssaf.value = false;
    useToast().add({ title: 'Saved', description: 'URSSAF config updated' });
  }, 500);
};
</script>
