<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import BaseModal from "./BaseModal.vue";

const props = defineProps<{
  modelValue: boolean;
  initialName: string;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: boolean];
  confirm: [name: string];
}>();

const name = ref("");

watch(
  () => props.modelValue,
  (isOpen) => {
    if (isOpen) name.value = props.initialName;
  },
);

const inputEl = ref()
onMounted(() => {
  console.log('focus', inputEl.value)
  if (!inputEl.value) {
    inputEl.value = document.querySelector('#confirm-name-input')
  }
  inputEl.value?.focus()
  // inputEl.value?.select()
})

const close = () => emit("update:modelValue", false);

const confirm = () => {
  const value = name.value.trim();
  if (!value) return;

  emit("confirm", value);
  close();
};
</script>

<template>
  <BaseModal :model-value="modelValue" @close="close">
    <div class="space-y-5">
      <div>
        <h2 class="text-lg font-semibold text-zinc-900">Rename</h2>
        <p class="mt-1 text-sm text-zinc-500">Enter a new name.</p>
      </div>

      <input :ref="inputEl" v-model="name" autofocus type="text" id="confirm-name-input"
        class="w-full rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-500/10 text-black"
        @keydown.enter="confirm" @keydown.esc="close" />

      <div class="flex justify-end gap-2">
        <button class="rounded-lg px-3 py-2 text-sm text-zinc-500 hover:bg-zinc-100" @click="close">
          Cancel
        </button>

        <button class="rounded-lg bg-violet-600 px-4 py-2 text-sm text-white hover:bg-violet-700 disabled:opacity-50"
          :disabled="!name.trim()" @click="confirm">
          Confirm
        </button>
      </div>
    </div>
  </BaseModal>
</template>
