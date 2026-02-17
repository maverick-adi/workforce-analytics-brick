<script setup lang="ts">
import { ref, onMounted, computed, watch } from "vue";
import { useI18n } from "vue-i18n";

const { locale, setLocale, t } = useI18n();
const auth = useAuth();
const toast = useToast();

const mounted = ref(false);
onMounted(() => {
  mounted.value = true;
});

const toggleLocale = () => {
  setLocale(locale.value === "en" ? "fr" : "en");
};

const handleLogout = () => {
  auth.logout();

  toast.add({
    title: t("auth.logged_out"),
    description: t("auth.logged_out_desc"),
    color: "info",
  });

  navigateTo("/");
};

// Sync auth context when route changes
watch(() => useRoute().path, () => {
  auth.syncContext();
}, { immediate: true });

defineProps<{
  color?: string;
}>();
</script>

<template>
  <UHeader :toggle="false">
    <template #title>
      <NuxtLink to="/">
        <img src="/images/k.svg" class="size-6 text hover:opacity-60 transition-opacity ease-in" />
      </NuxtLink>
    </template>
    <BrkLogo :k-color="color || 'var(--color-brand-primary)'" class="h-6" />
    <template #right>
      <div class="flex items-center gap-4">
        <!-- Language Toggle -->
        <UButton :label="locale === 'en' ? 'FR' : 'EN'" variant="ghost" size="sm"
          class="font-bold min-w-[32px] rounded-full" @click="toggleLocale" />

        <div v-if="mounted && auth.isAuthenticated.value" class="flex items-center gap-3">
          <div class="hidden sm:flex flex-col items-end text-right mr-2">
            <span class="text-xs font-bold">{{
              auth.userSession.value?.name
              }}</span>
            <span class="text-[10px] uppercase tracking-wider">{{
              auth.userSession.value?.role
                ? $t(
                  `role.${auth.userSession.value.role.toLowerCase()}`,
                ).startsWith("role.")
                  ? auth.userSession.value.role
                  : $t(`role.${auth.userSession.value.role.toLowerCase()}`)
                : ""
            }}</span>
          </div>
          <button type="button"
            class="size-8 flex items-center justify-center rounded-full transition-colors"
            @click="handleLogout">
            <UIcon class="size-5" name="i-lucide-log-out" />
          </button>
        </div>
        <div v-else class="flex items-center gap-2">
          <UIcon class="size-5"
            :name="$route.path.startsWith('/manager') ? 'i-lucide-shield-lock' : 'i-lucide-tablet'" />
          <span class="hidden sm:inline text-sm font-medium">{{
            $route.path.startsWith('/manager') ? $t("auth.manager_auth") : $t("auth.employee_auth")
            }}</span>
        </div>
      </div>
    </template>
  </UHeader>
</template>

<style>
:root {
  .border-b {
    border-bottom-width: 3px;
  }
}
</style>
