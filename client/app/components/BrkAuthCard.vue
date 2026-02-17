<template>
  <div class="max-w-2xl mx-auto px-4">
    <UCard class="glass-card shadow-2xl overflow-hidden border-primary/20 backdrop-blur-xl">
      <template #header>
        <div class="flex justify-center items-center gap-3">
          <UIcon name="i-heroicons-shield-check" class="w-6 h-6" />
          <h2 class="text-xl font-bold tracking-tight">
            {{ targetRole === 'manager' ? $t('auth.manager_auth') : $t('auth.employee_auth') }}
          </h2>
        </div>
      </template>

      <!-- Login Guide Alert -->
      <div class="mb-6">
        <UAlert color="primary" variant="soft" 
          class="border border-primary-500/20 text-wrap">
          <template #title>
            <span class="font-bold text-sm">{{ $t('auth.login_guide') }}</span>
          </template>
          <template #description>
            <div class="space-y-4 mt-2">
              <div>
                <p class="text-[10px]">
                  {{ $t('auth.token_hint', { role: targetRole }) }}
                  <template v-if="targetRole === 'employee'">
                    {{ $t('auth.employee_token_hint') }}
                  </template>
                </p>
                <pre v-if="targetRole === 'manager'" class="p-3 rounded-xl text-[10px] mt-2 border border-white/5 font-mono text-wrap">
{
  "sub": "f0000000-0000-0000-0000-000000000001",
  "name": "Admin Manager",
  "role": "manager"
}</pre>
              </div>
            </div>
          </template>
        </UAlert>
      </div>

      <UForm :schema="authSchema" :state="state" class="space-y-6" @submit="handleSubmit">
        <UFormField :label="$t('auth.jwt_token')" name="token">
          <UTextarea v-model="state.token" :rows="4"
            :placeholder="$t('auth.jwt_placeholder')" autoresize
            class="font-mono text-xs shadow-inner w-full" 
            data-test="token-input"
          />
        </UFormField>

        <UButton type="submit" block color="primary" :loading="loading"
          icon="i-heroicons-lock-open" class="font-bold mt-2 text-black"
          data-test="auth-submit-button"
        >
          {{ $t('auth.authenticate') }}
        </UButton>
      </UForm>

      <template #footer>
        <div class="flex items-start gap-3">
          <UIcon name="i-heroicons-key" class="w-5 h-5 shrink-0" />
          <p class="text-xs leading-relaxed">
            {{ $t('auth.security_notice') }}
          </p>
        </div>
      </template>
    </UCard>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import * as z from 'zod';
import type { FormSubmitEvent } from '@nuxt/ui';

const { t } = useI18n();

const authSchema = z.object({
  token: z.string().min(1, t('auth.token_required')).min(10, t('auth.token_short')),
});

type AuthSchema = z.output<typeof authSchema>;

const props = defineProps<{
  targetRole: 'manager' | 'employee';
  loading?: boolean;
}>();

const emit = defineEmits(['submit']);

const state = reactive<Partial<AuthSchema>>({
  token: ''
});

const handleSubmit = (event: FormSubmitEvent<AuthSchema>) => {
  emit('submit', event.data.token);
};
</script>

<style scoped>
.glass-card {
  background-color: rgba(255, 255, 255, 0.05);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.1);
}
</style>
