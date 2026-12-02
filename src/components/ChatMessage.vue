<script setup lang="ts">
import { onUnmounted, ref } from "vue";
import {
  User,
  Copy,
  Check,
  Volume2,
  Square,
  LoaderCircle,
} from "@lucide/vue";
import type { Message } from "../types/chat";
import { invoke } from '@tauri-apps/api/core'
import MessageRenderer from "./chat/MessageRenderer.vue";

defineProps<{
  message: Message;
}>();

const speaking = ref(false);
const generating = ref(false);

let audio: HTMLAudioElement | null = null;
let audioUrl: string | null = null;
let requestId = 0;

function stopSpeech() {
  // Invalidate any request still generating.
  requestId++;

  if (audio) {
    audio.pause();
    audio.currentTime = 0;
    audio = null;
  }

  if (audioUrl) {
    URL.revokeObjectURL(audioUrl);
    audioUrl = null;
  }

  speaking.value = false;
  generating.value = false;
}

async function speakMessage(content: string) {
  // Clicking while speaking/generating stops everything.
  if (speaking.value || generating.value) {
    stopSpeech();
    return;
  }

  const currentRequest = ++requestId;

  generating.value = true;

  try {
    // Rust returns Vec<u8>, serialized as a number array.
    const audioBytes = await invoke<number[]>("speak_message", {
      text: content,
    });

    // Ignore stale responses.
    if (currentRequest !== requestId) return;

    const blob = new Blob(
      [new Uint8Array(audioBytes).buffer as ArrayBuffer],
      { type: "audio/mpeg" },
    );

    audioUrl = URL.createObjectURL(blob);
    audio = new Audio(audioUrl);
    audio.volume = 0.2

    audio.onended = () => {
      if (currentRequest === requestId) {
        stopSpeech();
      }
    };

    audio.onerror = () => {
      if (currentRequest === requestId) {
        console.error("Audio playback failed");
        stopSpeech();
      }
    };

    generating.value = false;
    speaking.value = true;

    await audio.play();

  } catch (error) {
    if (currentRequest === requestId) {
      console.error("ElevenLabs TTS error:", error);
      stopSpeech();
    }
  }
}

onUnmounted(() => {
  stopSpeech();
});

const copied = ref(false);

async function copyMessage(content: string) {
  await navigator.clipboard.writeText(content);
  copied.value = true;

  setTimeout(() => {
    copied.value = false;
  }, 1500);
}
</script>

<template>
  <article class="group flex gap-4 py-6">
    <!-- Avatar -->
    <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border" :class="message.role === 'assistant'
      ? 'border-violet-500/20 bg-violet-500/10 text-violet-300'
      : 'border-white/10 bg-white/[0.05] text-zinc-400'
      ">
      <!-- <Bot
        v-if="message.role === 'assistant'"
        :size="17"
      /> -->


      <img v-if="message.role === 'assistant'" src="@/assets/images/waifu-1.jpg"
        class="rounded-[4px] overflow-hidden" />

      <User v-else :size="17" />
    </div>

    <!-- Content -->
    <div class="min-w-0 flex-1">
      <div class="mb-2 flex min-h-8 items-center gap-2">
        <span class="text-sm font-semibold text-zinc-200">
          {{ message.role === "assistant" ? "WAIfu" : "You" }}
        </span>

        <span v-if="message.model"
          class="rounded-md border border-white/[0.06] bg-white/[0.03] px-1.5 py-0.5 text-[10px] text-zinc-500">
          {{ message.model }}
        </span>

        {{ generating }}
        <button
          class="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-600 transition hover:bg-white/[0.06] hover:text-violet-300"
          :class="{
            'text-violet-400': speaking,
            'animate-pulse text-violet-300': generating,
          }" :title="generating ? 'Generating speech...' : speaking ? 'Stop speaking' : 'Speak message'"
          @click="speakMessage(message.content)">
          <LoaderCircle v-if="generating" :size="14" class="animate-spin" />

          <Square v-else-if="speaking" :size="13" />

          <Volume2 v-else :size="15" />
        </button>

        <button
          class="ml-auto flex h-7 w-7 items-center justify-center rounded-lg text-zinc-600 opacity-0 transition hover:bg-white/[0.06] hover:text-zinc-200 group-hover:opacity-100"
          title="Copy message" @click="copyMessage(message.content)">
          <Check v-if="copied" :size="14" class="text-emerald-400" />

          <Copy v-else :size="14" />
        </button>
      </div>

      <!-- <div class="whitespace-pre-wrap break-words text-sm leading-7 text-zinc-400">
      </div> -->
      <MessageRenderer :content="message.content" />
    </div>
  </article>
</template>
