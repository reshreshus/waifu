<script setup lang="ts">
import { useChatStore } from "../stores/chat.ts";
import TreeNode from "./TreeNode.vue";

const chat = useChatStore();
</script>

<template>
  <div class="space-y-0.5">
    <TreeNode v-for="node in chat.rootNodes" :key="node.id" :node="node" />
  </div>
</template>