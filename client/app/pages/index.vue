<template>
  <div class="flex items-center justify-center p-12 animate-in fade-in duration-700">
    <div class="max-w-4xl w-full mx-auto space-y-12 py-12">
      <div class="flex justify-center pt-12">
        <!-- Login as Manager Card -->
        <UCard 
          class="glass-card max-w-sm w-full hover:ring-2 hover:ring-primary-500/50 transition-all cursor-pointer group backdrop-blur-xl border-white/5"
          @click="navigateTo('/manager')"
          data-test="role-card-manager"
        >
          <div class="flex flex-col items-center text-center space-y-6 py-4">
            <div class="p-6 rounded-2xl group-hover:bg-primary-500/20 transition-colors">
              <UIcon name="i-heroicons-shield-check" class="w-16 h-16 group-hover:scale-110 transition-transform" />
            </div>
            <div class="space-y-2">
              <h3 class="text-2xl text-white font-bold">
                {{ $t('auth.manager_login') }}
              </h3>
              <p class="text-xs uppercase tracking-widest font-bold">
                {{ $t('auth.analytics_dashboard') }}
              </p>
            </div>
          </div>
        </UCard>
      </div>
    </div>
  </div>
</template>

<style scoped>
.glass-card {
  border-color: rgba(255, 255, 255, 0.1);
  background-color: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(12px);
}
</style>
