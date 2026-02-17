<template>
  <UApp>
    <BrkHeader :color="'var(--color-brand-primary)'" />
    <UMain>
      <BrkSection>
        <NuxtPage />
      </BrkSection>
    </UMain>
  </UApp>
</template>

<script setup>
useHead({
  title: "Workforce Analytics",
  meta: [
    {
      name: "description",
      content: "Workforce Analytics, Drift & Payroll Management Brick",
    },
  ],
});
</script>
