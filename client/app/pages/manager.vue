<template>
  <div>
    <div v-if="!auth.isAuthenticated.value || !auth.isManager.value">
      <BrkAuthCard target-role="manager" @submit="handleAuth" />
    </div>
    <div v-else class="p-8">
      <div class="mb-8">
        <h1 class="text-3xl font-bold text-white">{{ $t('manager.analytics_title') }}</h1>
        <p class="text-white/60">{{ $t('manager.analytics_desc') }}</p>
      </div>

      <div class="flex gap-4 mb-8 border-b border-white/10 pb-4">
        <NuxtLink v-for="item in navItems" :key="item.to" :to="item.to" class="text-white/80 hover:text-white" active-class="text-primary font-bold">
          {{ item.label }}
        </NuxtLink>
      </div>

      <NuxtPage />
    </div>
  </div>
</template>

<script setup lang="ts">
const auth = useAuth();
const toast = useToast();
const { t } = useI18n();

const handleAuth = (token: string) => {
  auth.setToken(token);
  if (auth.isManager.value) {
    toast.add({
      title: t('auth.success'),
      description: t('auth.manager_welcome'),
      color: 'success'
    });
  } else {
    toast.add({
      title: t('auth.error'),
      description: t('auth.invalid_role'),
      color: 'error'
    });
    auth.logout();
  }
};

const navItems = computed(() => [
  { label: t('manager.nav.dashboard'), to: '/manager', icon: 'i-heroicons-chart-bar' },
  { label: t('manager.nav.drift'), to: '/manager/drift', icon: 'i-heroicons-arrows-right-left' },
  { label: t('manager.nav.payroll'), to: '/manager/payroll', icon: 'i-heroicons-banknotes' },
  { label: t('manager.nav.config'), to: '/manager/config', icon: 'i-heroicons-cog-6-tooth' },
]);
</script>
