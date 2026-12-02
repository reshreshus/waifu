<script setup lang="ts">
import { computed, ref } from "vue";
import {
  ChevronRight,
  Folder,
  MessageSquare,
  FileText,
  Layers,
  Plus,
  MoreVertical,
  Trash2,
  Pencil,
} from "@lucide/vue";
import ConfirmNameModal from "@/components/modal/ConfirmNameModal.vue";

const showRenameModal = ref(false);
const openRenameModal = () => {
  showMenu.value = false;
  showRenameModal.value = true;
  console.log("openRenameModal", showRenameModal.value)
};

const renameNode = (name: string) => {
  chat.renameNode(props.node.id, name);
  showRenameModal.value = false;
};

import { useChatStore } from "../stores/chat";
import type { TreeNode as Node } from "../types/chat";

defineOptions({ name: "TreeNode" });

const props = defineProps<{
  node: Node;
}>();

const chat = useChatStore();

const expanded = ref(true);

const children = computed(() =>
  chat.getChildren(props.node.id),
);

const icons = {
  folder: Folder,
  conversation: MessageSquare,
  note: FileText,
  group: Layers,
};

const nodeIcon = computed(() => icons[props.node.type]);

const showMenu = ref(false);

const toggleMenu = () => {
  console.log("toggleMenu")
  showMenu.value = !showMenu.value
}

// computed(() => {
//   console.log('showMenu', showMenu.value)
// })

const addConversation = () => {
  chat.createConversation(props.node.id);
  expanded.value = true;
};

const addFolder = () => {
  chat.createFolder("New folder", props.node.id);
  expanded.value = true;
  showMenu.value = false;
};

const deleteNode = () => {
  chat.deleteNode(props.node.id);
  showMenu.value = false;
};

</script>

<template>
  <div class="select-none">
    <div class="group flex min-w-0 items-center gap-1 rounded-lg
             px-2 py-1.5 text-sm transition-colors" :class="chat.selectedNodeId === node.id
              ? 'bg-violet-500/10 text-violet-700'
              : 'text-zinc-500 hover:bg-black/[0.04] hover:text-zinc-900'
              ">
      <!-- Expand / collapse -->
      <button class="flex h-5 w-5 shrink-0 items-center justify-center
               rounded text-zinc-400 hover:text-zinc-900" :class="{
                'invisible': !children.length,
              }" @click.stop="expanded = !expanded">
        <ChevronRight :size="13" class="transition-transform" :class="{ 'rotate-90': expanded }" />
      </button>

      <!-- Node -->
      <button class="flex min-w-0 flex-1 items-center gap-2 text-left" @click="chat.selectNode(node.id)">
        <component :is="nodeIcon" :size="15" class="shrink-0" :class="node.type === 'folder'
          ? 'text-sky-500'
          : node.type === 'conversation'
            ? 'text-violet-500'
            : 'text-zinc-400'
          " />

        <span class="truncate">
          {{ node.title }}
        </span>
      </button>

      <!-- Add child -->
      <div v-if="node.type !== 'conversation'" class="flex shrink-0 opacity-0 transition group-hover:opacity-100">
        <button class="flex h-5 w-5 items-center justify-center rounded cursor-pointer
                 hover:bg-black/10" title="Add child" @click.stop="addConversation">
          <Plus :size="13" />
        </button>
      </div>
      <button @click.stop="toggleMenu"
        class="rounded p-1 opacity-0 group-hover:opacity-100 hover:bg-black/10 cursor-pointer" title="More options">
        <MoreVertical :size="14" />
      </button>

      <div class="relative">
        <div v-if="showMenu"
          class="absolute right-0 top-full z-50 mt-1 w-44 rounded-lg border border-zinc-200 bg-white p-1 shadow-xl">
          <button v-if="node.type !== 'conversation'" @click.stop="addFolder"
            class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-zinc-100">
            <Folder :size="14" />
            New folder
          </button>

          <button @click.stop="openRenameModal"
            class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-zinc-100">
            <Pencil :size="14" />
            Rename
          </button>

          <button @click.stop="deleteNode"
            class="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50">
            <Trash2 :size="14" />
            Delete
          </button>
        </div>
      </div>
    </div>

    <!-- Recursive children -->
    <div v-if="expanded && children.length" class="ml-[14px] border-l border-black/[0.07] pl-2">
      <TreeNode v-for="child in children" :key="child.id" :node="child" />
    </div>

    <ConfirmNameModal v-model="showRenameModal" :initial-name="node.title" @confirm="renameNode" />
  </div>
</template>
