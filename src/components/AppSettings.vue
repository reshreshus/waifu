<script lang="ts" setup>
import { ref, onMounted } from 'vue'
import { invoke } from '@tauri-apps/api/core'

// OpenRouter
const openRouterKey = ref('')
const showOpenRouterKey = ref(false)
const savingOpenRouterKey = ref(false)
const hasOpenRouterKey = ref(false)

// ElevenLabs
const elevenLabsKey = ref('')
const showElevenLabsKey = ref(false)
const savingElevenLabsKey = ref(false)
const hasElevenLabsKey = ref(false)

// Errors
const keyError = ref('')

onMounted(async () => {
  try {
    const [openRouter, elevenLabs] = await Promise.all([
      invoke<boolean>('has_api_key', { provider: 'openrouter' }),
      invoke<boolean>('has_api_key', { provider: 'elevenlabs' })
    ])

    hasOpenRouterKey.value = openRouter
    hasElevenLabsKey.value = elevenLabs
  } catch (error) {
    keyError.value = String(error)
  }
})

async function saveKey(provider: string, key: string) {
  if (!key.trim()) return

  keyError.value = ''

  try {
    await invoke('save_api_key', {
      provider,
      key: key.trim()
    })

    return true
  } catch (error) {
    keyError.value = String(error)
    return false
  }
}

async function removeKey(provider: string) {
  keyError.value = ''

  try {
    await invoke('delete_api_key', { provider })
    return true
  } catch (error) {
    keyError.value = String(error)
    return false
  }
}

async function saveOpenRouterKey() {
  savingOpenRouterKey.value = true

  try {
    if (await saveKey('openrouter', openRouterKey.value)) {
      hasOpenRouterKey.value = true
      openRouterKey.value = ''
    }
  } finally {
    savingOpenRouterKey.value = false
  }
}

async function removeOpenRouterKey() {
  if (await removeKey('openrouter')) {
    hasOpenRouterKey.value = false
    openRouterKey.value = ''
  }
}

async function saveElevenLabsKey() {
  savingElevenLabsKey.value = true

  try {
    if (await saveKey('elevenlabs', elevenLabsKey.value)) {
      hasElevenLabsKey.value = true
      elevenLabsKey.value = ''
    }
  } finally {
    savingElevenLabsKey.value = false
  }
}

async function removeElevenLabsKey() {
  if (await removeKey('elevenlabs')) {
    hasElevenLabsKey.value = false
    elevenLabsKey.value = ''
  }
}
</script>

<template>
  <div>
    <RouterLink to="/"
      class="text-2xl font-bold px-[8px] py-[3px] my-[10px] inline-block border-white border-1 rounded-xl">
      &lt;
    </RouterLink>

    <section class="space-y-4">
      <div>
        <h3 class="text-sm font-semibold text-white">
          API Providers
        </h3>
        <p class="text-xs text-zinc-500 mt-1">
          Configure API keys for your AI providers.
        </p>
      </div>

      <!-- OpenRouter -->
      <div class="rounded-xl border border-white/10 bg-[#0e0e14] p-4 space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h4 class="text-sm font-medium text-white">
              OpenRouter
            </h4>
            <p class="text-xs text-zinc-500 mt-1">
              Access multiple AI models through one API.
            </p>
          </div>

          <span class="text-xs px-2 py-1 rounded-full" :class="hasOpenRouterKey
            ? 'bg-emerald-500/10 text-emerald-400'
            : 'bg-zinc-800 text-zinc-400'">
            {{ hasOpenRouterKey ? 'Configured' : 'Not configured' }}
          </span>
        </div>

        <div class="space-y-2">
          <label class="text-xs text-zinc-400">
            OpenRouter API Key
          </label>

          <div class="flex gap-2">
            <input v-model="openRouterKey" :type="showOpenRouterKey ? 'text' : 'password'" placeholder="sk-or-v1-..."
              autocomplete="off"
              class="flex-1 min-w-0 rounded-lg bg-black/30 border border-white/10 px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500/60 placeholder:text-zinc-600" />

            <button @click="showOpenRouterKey = !showOpenRouterKey"
              class="px-3 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-400">
              {{ showOpenRouterKey ? 'Hide' : 'Show' }}
            </button>
          </div>

          <p class="text-xs text-zinc-500">
            {{ hasOpenRouterKey
              ? 'A key is saved. Enter a new one to replace it.'
              : 'Your key is stored in your system credential manager.' }}
          </p>
        </div>

        <div class="flex items-center justify-end gap-2">
          <button v-if="hasOpenRouterKey" @click="removeOpenRouterKey"
            class="px-3 py-2 rounded-lg text-xs text-red-400 hover:bg-red-500/10">
            Remove key
          </button>

          <button @click="saveOpenRouterKey" :disabled="!openRouterKey.trim() || savingOpenRouterKey"
            class="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium text-white">
            {{ savingOpenRouterKey ? 'Saving...' : 'Save key' }}
          </button>
        </div>
      </div>

      <!-- ElevenLabs -->
      <div class="rounded-xl border border-white/10 bg-[#0e0e14] p-4 space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <h4 class="text-sm font-medium text-white">
              ElevenLabs
            </h4>
            <p class="text-xs text-zinc-500 mt-1">
              AI voice generation and text-to-speech.
            </p>
          </div>

          <span class="text-xs px-2 py-1 rounded-full" :class="hasElevenLabsKey
            ? 'bg-emerald-500/10 text-emerald-400'
            : 'bg-zinc-800 text-zinc-400'">
            {{ hasElevenLabsKey ? 'Configured' : 'Not configured' }}
          </span>
        </div>

        <div class="space-y-2">
          <label class="text-xs text-zinc-400">
            ElevenLabs API Key
          </label>

          <div class="flex gap-2">
            <input v-model="elevenLabsKey" :type="showElevenLabsKey ? 'text' : 'password'"
              placeholder="Enter your ElevenLabs API key" autocomplete="off"
              class="flex-1 min-w-0 rounded-lg bg-black/30 border border-white/10 px-3 py-2.5 text-sm text-white outline-none focus:border-violet-500/60 placeholder:text-zinc-600" />

            <button @click="showElevenLabsKey = !showElevenLabsKey"
              class="px-3 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-zinc-400">
              {{ showElevenLabsKey ? 'Hide' : 'Show' }}
            </button>
          </div>

          <p class="text-xs text-zinc-500">
            {{ hasElevenLabsKey
              ? 'A key is saved. Enter a new one to replace it.'
              : 'Required for WAIfu voice generation. Stored securely in your system credential manager.' }}
          </p>
        </div>

        <div class="flex items-center justify-end gap-2">
          <button v-if="hasElevenLabsKey" @click="removeElevenLabsKey"
            class="px-3 py-2 rounded-lg text-xs text-red-400 hover:bg-red-500/10">
            Remove key
          </button>

          <button @click="saveElevenLabsKey" :disabled="!elevenLabsKey.trim() || savingElevenLabsKey"
            class="px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-500 disabled:opacity-40 disabled:cursor-not-allowed text-xs font-medium text-white">
            {{ savingElevenLabsKey ? 'Saving...' : 'Save key' }}
          </button>
        </div>
      </div>

      <!-- Errors -->
      <p v-if="keyError" class="text-xs text-red-400">
        {{ keyError }}
      </p>
    </section>
  </div>
</template>
