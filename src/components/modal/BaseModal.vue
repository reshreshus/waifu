<script setup lang="ts">
defineProps<{
  modelValue?: boolean;
}>();

const emit = defineEmits<{
  close: [];
}>();

const close = () => emit("close");
</script>

<template>
  <Teleport to="#modals">
    <Transition enter-active-class="transition duration-200 ease-out" enter-from-class="opacity-0"
      enter-to-class="opacity-100" leave-active-class="transition duration-150 ease-in" leave-from-class="opacity-100"
      leave-to-class="opacity-0">
      <div v-if="modelValue !== false"
        class="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 p-4 backdrop-blur-sm"
        @click.self="close" @keydown.esc="close">
        <div class="relative w-full max-w-md rounded-xl border border-zinc-200 bg-white p-6 shadow-2xl">
          <button
            class="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-900"
            title="Close" @click="close">
            <X :size="16" />
          </button>

          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script lang="ts">
import { X } from "@lucide/vue";
</script>
