<script setup lang="ts">
import { computed } from "vue";
import {
  Plus,
  Search,
  Folder,
  MessageSquare,
  Settings,
  PanelLeftClose,
  Sparkles,
  BriefcaseBusiness,
} from "@lucide/vue";
import TreeSidebar from "@/components/TreeSidebar.vue";
import { useChatStore } from "../stores/chat";

const chat = useChatStore();

const emit = defineEmits<{
  toggle: [];
}>();

// const groupedConversations = computed(() =>
//   chat.folders.map((folder) => ({
//     ...folder,
//     conversations: chat.conversations.filter(
//       (conversation) => conversation.folderId === folder.id,
//     ),
//   })),
// );
// function openSettings() {
// }
</script>

<template>
  <aside
    class="flex h-full w-[270px] shrink-0 flex-col border-r border-white/[0.07] bg-white px-3 py-4 max-sm:w-[220px]">
    <!-- Brand -->
    <div class="mb-8 flex items-center justify-between px-2">
      <div class="flex items-center gap-3">
        <div
          class="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-900/30">
          <Sparkles :size="18" class="text-white" />
        </div>

        <span class="text-lg font-semibold tracking-tight text-white">
          WAIfu
        </span>
      </div>

      <button
        class="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-white/[0.06] hover:text-white"
        @click="emit('toggle')">
        <PanelLeftClose :size="17" />
      </button>
    </div>

    <!-- New conversation -->
    <button class="mb-3 flex h-10 items-center gap-2.5 rounded-xl
         bg-violet-600 px-3 text-sm font-medium text-white
         shadow-lg shadow-violet-950/30 transition
         hover:bg-violet-500 active:scale-[0.98]" @click="
          chat.createConversation(
            chat.selectedNode?.type === 'folder'
              || chat.selectedNode?.type === 'group'
              ? chat.selectedNode.id
              : null
          )
          ">
      <Plus :size="17" />
      <span>New conversation</span>
      <kbd class="ml-auto rounded border border-white/15
              bg-white/10 px-1.5 py-0.5 text-[10px]
              text-violet-100">
        Ctrl + K
      </kbd>
    </button>

    <button
      class="mb-7 flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-zinc-400 transition hover:bg-white/[0.05] hover:text-zinc-100">
      <Search :size="16" />
      Search conversations
    </button>

    <!-- Workspace -->
    <!-- Tree -->
    <div class="min-h-0 flex-1 overflow-y-auto">
      <div class="mb-3 flex items-center justify-between px-2">
        <span class="text-[10px] font-semibold
                 tracking-[0.15em] text-zinc-600">
          YOUR SPACE
        </span>

        <button title="Create folder" class="flex h-6 w-6 items-center justify-center
             rounded-md text-zinc-500 transition
             hover:bg-black/[0.05] hover:text-violet-600" @click="chat.createFolder('New folder')">
          <Plus :size="15" />
        </button>
      </div>

      <TreeSidebar />
    </div>

    <!-- Footer -->
    <div class="mt-4 border-t border-white/[0.07] pt-3">
      <RouterLink to="/settings" class="flex items-center gap-3 px-3 py-2 rounded-lg text-zinc-700">
        <Settings :size="18" />
        <span>Settings</span>
      </RouterLink>

      <div class="mt-3 flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
        <div
          class="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-violet-500/30 to-indigo-500/30 text-sm font-semibold text-violet-200 ring-1 ring-violet-400/20">
          R
        </div>

        <div class="min-w-0">
          <div class="truncate text-xs font-medium text-zinc-200">
            Local workspace
          </div>
          <div class="mt-0.5 text-[11px] text-zinc-600">
            Personal AI
          </div>
        </div>
      </div>
    </div>
  </aside>
</template>
