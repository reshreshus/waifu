<script setup lang="ts">
import { ref, computed, nextTick, watch, onMounted } from "vue";
import {
  Send,
  Sparkles,
  ChevronDown,
  Paperclip,
  Mic,
} from "@lucide/vue";

import { invoke } from "@tauri-apps/api/core";

import { useChatStore } from "../stores/chat";
import { toOpenRouterMessages } from "../types/chat";

import ChatMessage from "./ChatMessage.vue";

const chat = useChatStore();

// --------------------------------
// State
// --------------------------------

const input = ref("");
const messagesContainer = ref<HTMLElement | null>(null);

const isSending = ref(false);
const hasOpenRouterKey = ref(false);
const keyError = ref("");
const requestError = ref("");

// --------------------------------
// Model selection
// --------------------------------

// The selected model belongs to the active conversation.
// When no conversation is active, use the global default.
const currentModel = computed({
  get: () =>
    chat.activeConversation?.model ?? chat.selectedModel,

  set: (model: string) => {
    if (chat.activeConversation) {
      chat.setConversationModel(model);
    } else {
      chat.selectedModel = model;
    }
  },
});

// --------------------------------
// API key
// --------------------------------

onMounted(async () => {
  try {
    hasOpenRouterKey.value = await invoke<boolean>(
      "has_api_key",
      {
        provider: "openrouter",
      },
    );

    if (!hasOpenRouterKey.value) {
      keyError.value = "Add your OpenRouter API key in Settings to start chatting.";
    }
  } catch (error) {
    keyError.value = `Could not check API key: ${String(error)}`;
  }
});

// --------------------------------
// Suggestions
// --------------------------------

const suggestions = [
  {
    title: "Explore an idea",
    description: "Help me think through something",
    prompt: "Help me explore an idea: ",
  },
  {
    title: "Write some code",
    description: "Build something with me",
    prompt: "Help me build: ",
  },
  {
    title: "Learn something",
    description: "Explain a topic step by step",
    prompt: "Teach me about: ",
  },
  {
    title: "Analyze a problem",
    description: "Break down a complex issue",
    prompt: "Help me analyze: ",
  },
];

// --------------------------------
// Conversation helpers
// --------------------------------

function ensureConversation() {
  if (chat.activeConversation) {
    return chat.activeConversation;
  }

  // If a folder is selected, create the conversation inside it.
  const parentId =
    chat.selectedNode?.type === "folder"
      ? chat.selectedNode.id
      : null;

  const node = chat.createConversation(parentId);

  if (!node) {
    throw new Error("Could not create conversation");
  }

  return chat.activeConversation;
}

// --------------------------------
// Send message
// --------------------------------

async function sendMessage() {
  const content = input.value.trim();

  if (!content || isSending.value) return;

  // Check API key before adding the user message.
  if (!hasOpenRouterKey.value) {
    keyError.value =
      "No OpenRouter API key found. Add one in Settings first.";
    return;
  }

  keyError.value = "";
  requestError.value = "";

  try {
    const conversation = ensureConversation();

    if (!conversation) {
      throw new Error("No active conversation");
    }

    // Add the user's message to the local conversation.
    chat.addMessage("user", content);

    input.value = "";

    isSending.value = true;

    // Prepare OpenAI-compatible messages.
    // Local metadata such as id and createdAt is excluded.
    const messages = toOpenRouterMessages(
      conversation.messages,
    );

    const response = await invoke<string>(
      "openrouter_chat",
      {
        model: conversation.model,
        messages,
      },
    );

    // Store the assistant response.
    chat.addMessage("assistant", response, {
      model: conversation.model,
    });
  } catch (error) {
    requestError.value = String(error);
  } finally {
    isSending.value = false;
  }
}

// --------------------------------
// Suggestions
// --------------------------------

function useSuggestion(prompt: string) {
  input.value = prompt;

  nextTick(() => {
    document
      .querySelector<HTMLTextAreaElement>(".chat-input")
      ?.focus();
  });
}

// --------------------------------
// Scroll
// --------------------------------

async function scrollToBottom() {
  await nextTick();

  if (messagesContainer.value) {
    messagesContainer.value.scrollTop =
      messagesContainer.value.scrollHeight;
  }
}

watch(
  () => chat.messages.length,
  scrollToBottom,
);

watch(
  isSending,
  scrollToBottom,
);
</script>

<template>
  <main class="relative flex min-w-0 flex-1 flex-col bg-[#09090d]">

    <!-- Header -->
    <header class="flex h-[60px] shrink-0 items-center justify-between border-b border-white/[0.06] px-6">
      <div class="flex items-center gap-2">
        <div
          class="flex h-7 w-7 items-center justify-center rounded-lg border border-violet-500/20 bg-violet-500/10 text-violet-400">
          <Sparkles :size="15" />
        </div>

        <div class="relative flex items-center">
          <select v-model="currentModel"
            class="cursor-pointer appearance-none bg-transparent py-1 pl-1 pr-6 text-sm font-medium text-zinc-200 outline-none transition hover:text-white">
            <option v-for="model in chat.models" :key="model.id" :value="model.id" class="bg-[#15151c]">
              {{ model.name }}
            </option>
          </select>

          <ChevronDown :size="14" class="pointer-events-none absolute right-1 text-zinc-500" />
        </div>
      </div>

      <div class="flex items-center gap-2 rounded-full border border-emerald-500/10 bg-emerald-500/[0.05] px-3 py-1.5">
        <span class="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.7)]"></span>

        <span class="text-[11px] font-medium text-emerald-400/80">
          Local workspace
        </span>
      </div>
    </header>

    <!-- Messages -->
    <div ref="messagesContainer" class="flex min-h-0 flex-1 flex-col overflow-y-auto">

      <!-- No active conversation -->
      <div v-if="!chat.activeConversation" class="flex flex-1 flex-col items-center justify-center px-6">
        <div
          class="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-500/20 bg-violet-500/10 text-violet-300">
          <Sparkles :size="28" />
        </div>

        <h1 class="text-2xl font-semibold tracking-tight text-white">
          Your ideas, your workspace.
        </h1>

        <p class="mt-3 text-center text-sm text-zinc-500">
          Start a conversation to begin.
        </p>

        <button
          class="mt-7 flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-medium text-white shadow-lg shadow-violet-950/30 transition hover:bg-violet-500"
          @click="chat.createConversation()">
          <Sparkles :size="16" />
          Start a conversation
        </button>
      </div>

      <!-- Active conversation -->
      <template v-else>

        <!-- Welcome -->
        <div v-if="chat.messages.length === 0" class="flex flex-1 flex-col items-center justify-center px-6 py-12">
          <div class="relative mb-7">
            <div class="absolute inset-0 rounded-3xl bg-violet-600/20 blur-2xl"></div>

            <div
              class="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-500/15 to-indigo-500/10 text-violet-300 shadow-2xl shadow-violet-950/30">
              <Sparkles :size="28" />
            </div>
          </div>

          <h1 class="text-center text-3xl font-semibold tracking-tight text-white max-sm:text-2xl">
            What are we thinking about?
          </h1>

          <p class="mt-3 max-w-md text-center text-sm leading-6 text-zinc-500">
            Your personal AI workspace. Ask anything, explore ideas,
            and keep everything organized.
          </p>

          <div class="mt-10 grid w-full max-w-[580px] grid-cols-2 gap-3 max-sm:grid-cols-1">
            <button v-for="suggestion in suggestions" :key="suggestion.title"
              class="group flex flex-col items-start gap-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-4 text-left transition duration-200 hover:-translate-y-0.5 hover:border-violet-500/30 hover:bg-violet-500/[0.05]"
              @click="useSuggestion(suggestion.prompt)">
              <strong class="text-sm font-medium text-zinc-200 transition group-hover:text-violet-200">
                {{ suggestion.title }}
              </strong>

              <span class="text-xs text-zinc-600 transition group-hover:text-zinc-400">
                {{ suggestion.description }}
              </span>
            </button>
          </div>
        </div>

        <!-- Conversation messages -->
        <div v-else class="mx-auto flex w-full max-w-3xl flex-col px-6 py-8">
          <ChatMessage v-for="message in chat.messages" :key="message.id" :message="message" />

          <!-- Loading indicator -->
          <div v-if="isSending" class="flex items-center gap-3 py-5 text-sm text-zinc-500">
            <div class="flex gap-1">
              <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400"></span>
              <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:150ms]"></span>
              <span class="h-1.5 w-1.5 animate-bounce rounded-full bg-violet-400 [animation-delay:300ms]"></span>
            </div>

            <span>Thinking...</span>
          </div>
        </div>
      </template>
    </div>

    <!-- Errors -->
    <div v-if="keyError || requestError" class="mx-auto w-full max-w-3xl px-6 pb-2">
      <div class="rounded-lg border border-red-500/20 bg-red-500/[0.06] px-4 py-3 text-xs leading-5 text-red-300">
        {{ keyError || requestError }}
      </div>
    </div>

    <!-- Composer -->
    <div class="shrink-0 px-6 pb-5 pt-3">
      <div class="mx-auto max-w-3xl">
        <div
          class="rounded-2xl border border-white/[0.09] bg-[#111118] shadow-xl shadow-black/20 transition focus-within:border-violet-500/30">
          <textarea v-model="input"
            class="chat-input block max-h-48 min-h-[65px] w-full resize-none bg-transparent px-5 pb-3 pt-4 text-sm leading-6 text-zinc-200 outline-none placeholder:text-zinc-600"
            placeholder="Message WAIfu..." rows="1" :disabled="isSending" @keydown.enter.exact.prevent="sendMessage" />

          <div class="flex items-center justify-between px-3 pb-3">
            <div class="flex items-center gap-1">
              <button
                class="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-white/[0.06] hover:text-zinc-200"
                title="Attach file" type="button">
                <Paperclip :size="17" />
              </button>

              <button
                class="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-white/[0.06] hover:text-zinc-200"
                title="Voice input" type="button">
                <Mic :size="17" />
              </button>

              <span class="ml-2 text-[10px] text-zinc-600 max-sm:hidden">
                Enter to send · Shift+Enter for newline
              </span>
            </div>

            <button class="flex h-9 w-9 items-center justify-center rounded-xl transition" :class="input.trim() && !isSending
                ? 'bg-violet-600 text-white shadow-lg shadow-violet-950/30 hover:bg-violet-500'
                : 'cursor-not-allowed bg-white/[0.05] text-zinc-600'
              " :disabled="!input.trim() || isSending" type="button" @click="sendMessage">
              <Send :size="16" />
            </button>
          </div>
        </div>

        <p class="mt-3 text-center text-[10px] text-zinc-600">
          AI responses may contain mistakes. Your conversations stay local for now.
        </p>
      </div>
    </div>
  </main>
</template>
