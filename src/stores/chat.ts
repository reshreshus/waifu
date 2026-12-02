import { defineStore } from "pinia";
import { computed, ref } from "vue";

import type {
  Workspace,
  TreeNode,
  Message,
  AIModel,
  NodeType,
} from "../types/chat";

const now = () => new Date().toISOString();
const createId = () => crypto.randomUUID();

export const useChatStore = defineStore("chat", () => {
  // --------------------------------
  // Workspaces
  // --------------------------------

  const workspaces = ref<Workspace[]>([
    {
      id: "personal",
      name: "Personal",
      color: "#8b5cf6",
      instructions: "",
      createdAt: now(),
      updatedAt: now(),
    },
  ]);

  const activeWorkspaceId = ref<string>("personal");

  const activeWorkspace = computed(
    () =>
      workspaces.value.find(
        (workspace) => workspace.id === activeWorkspaceId.value,
      ) ?? null,
  );

  // --------------------------------
  // Tree
  // --------------------------------

  const nodes = ref<TreeNode[]>([
    {
      id: "development",
      workspaceId: "personal",
      parentId: null,
      type: "folder",
      title: "Development",
      position: 0,
      createdAt: now(),
      updatedAt: now(),
    },
    {
      id: "learning",
      workspaceId: "personal",
      parentId: null,
      type: "folder",
      title: "Learning",
      position: 1,
      createdAt: now(),
      updatedAt: now(),
    },
  ]);

  const selectedNodeId = ref<string | null>(null);
  const activeConversationId = ref<string | null>(null);

  const selectedNode = computed(
    () =>
      nodes.value.find(
        (node) => node.id === selectedNodeId.value,
      ) ?? null,
  );

  const activeConversation = computed(
    () =>
      nodes.value.find(
        (node) =>
          node.id === activeConversationId.value &&
          node.type === "conversation",
      ) ?? null,
  );

  const rootNodes = computed(() =>
    nodes.value
      .filter(
        (node) =>
          node.workspaceId === activeWorkspaceId.value &&
          node.parentId === null,
      )
      .sort((a, b) => a.position - b.position),
  );

  const getChildren = (parentId: string) =>
    nodes.value
      .filter((node) => node.parentId === parentId)
      .sort((a, b) => a.position - b.position);

  // --------------------------------
  // Messages
  // --------------------------------

  const messagesByConversation = ref<
    Record<string, Message[]>
  >({});

  const messages = computed(
    () =>
      activeConversationId.value
        ? messagesByConversation.value[
        activeConversationId.value
        ] ?? []
        : [],
  );

  // --------------------------------
  // Models
  // --------------------------------

  const models = ref<AIModel[]>([
    {
      id: "openai/gpt-4o",
      name: "GPT-4o",
      provider: "OpenAI",
    },
    {
      id: "anthropic/claude-sonnet-4",
      name: "Claude Sonnet",
      provider: "Anthropic",
    },
    {
      id: "google/gemini-2.5-pro",
      name: "Gemini Pro",
      provider: "Google",
    },
  ]);

  const selectedModel = ref(models.value[0].id);

  // --------------------------------
  // Workspace actions
  // --------------------------------

  const createWorkspace = (name: string) => {
    const timestamp = now();

    const workspace: Workspace = {
      id: createId(),
      name,
      color: "#8b5cf6",
      instructions: "",
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    workspaces.value.push(workspace);
    activeWorkspaceId.value = workspace.id;

    return workspace;
  };

  const selectWorkspace = (id: string) => {
    if (!workspaces.value.some((w) => w.id === id)) return;

    activeWorkspaceId.value = id;
    selectedNodeId.value = null;
    activeConversationId.value = null;
  };

  const deleteWorkspace = (id: string) => {
    if (workspaces.value.length <= 1) return;

    workspaces.value = workspaces.value.filter(
      (workspace) => workspace.id !== id,
    );

    const deletedNodeIds = nodes.value
      .filter((node) => node.workspaceId === id)
      .map((node) => node.id);

    nodes.value = nodes.value.filter(
      (node) => node.workspaceId !== id,
    );

    deletedNodeIds.forEach((nodeId) => {
      delete messagesByConversation.value[nodeId];
    });

    if (activeWorkspaceId.value === id) {
      selectWorkspace(workspaces.value[0].id);
    }
  };

  // --------------------------------
  // Tree actions
  // --------------------------------

  const createNode = (
    type: NodeType,
    title: string,
    parentId: string | null = null,
  ) => {
    const parent = parentId
      ? nodes.value.find((node) => node.id === parentId)
      : null;

    if (parentId && (!parent ||
      parent.workspaceId !== activeWorkspaceId.value)) {
      return null;
    }

    const siblings = nodes.value.filter(
      (node) =>
        node.workspaceId === activeWorkspaceId.value &&
        node.parentId === parentId,
    );

    const timestamp = now();

    const node: TreeNode = {
      id: createId(),
      workspaceId: activeWorkspaceId.value,
      parentId,
      type,
      title,
      position: siblings.length,
      createdAt: timestamp,
      updatedAt: timestamp,
    };

    nodes.value.push(node);

    if (type === "conversation") {
      messagesByConversation.value[node.id] = [];
    }

    return node;
  };

  const createFolder = (
    name: string,
    parentId: string | null = null,
  ) => createNode("folder", name, parentId);

  const createNote = (
    name: string,
    parentId: string | null = null,
  ) => createNode("note", name, parentId);

  const createConversation = (
    parentId: string | null = null,
  ) => {
    const node = createNode(
      "conversation",
      "New conversation",
      parentId,
    );

    if (node) selectNode(node.id);

    return node;
  };

  const selectNode = (id: string) => {
    const node = nodes.value.find(
      (item) => item.id === id,
    );

    if (!node) return;

    selectedNodeId.value = id;

    activeConversationId.value =
      node.type === "conversation" ? id : null;
  };

  const renameNode = (id: string, title: string) => {
    const node = nodes.value.find(
      (item) => item.id === id,
    );

    if (!node || !title.trim()) return;

    node.title = title.trim();
    node.updatedAt = now();
  };

  const moveNode = (
    nodeId: string,
    newParentId: string | null,
    newPosition?: number,
  ) => {
    const node = nodes.value.find(
      (item) => item.id === nodeId,
    );

    if (!node) return false;

    const parent = newParentId
      ? nodes.value.find((item) => item.id === newParentId)
      : null;

    if (
      newParentId &&
      (!parent || parent.workspaceId !== node.workspaceId)
    ) return false;

    if (newParentId === nodeId) return false;

    // Prevent moving a node into its own descendants.
    // TODO undefined
    let ancestor: TreeNode | null | undefined = parent;

    while (ancestor) {
      if (ancestor.id === nodeId) return false;

      ancestor = ancestor.parentId
        ? nodes.value.find(
          (item) => item.id === ancestor!.parentId,
        ) ?? null
        : null;
    }

    node.parentId = newParentId;
    node.updatedAt = now();

    const siblings = nodes.value
      .filter(
        (item) =>
          item.workspaceId === node.workspaceId &&
          item.parentId === newParentId &&
          item.id !== nodeId,
      )
      .sort((a, b) => a.position - b.position);

    const position = Math.max(
      0,
      Math.min(newPosition ?? siblings.length, siblings.length),
    );

    siblings.splice(position, 0, node);

    siblings.forEach((item, index) => {
      item.position = index;
    });

    return true;
  };

  const deleteNode = (id: string) => {
    const node = nodes.value.find(
      (item) => item.id === id,
    );

    if (!node) return;

    // Collect the entire subtree.
    const idsToDelete = new Set<string>([id]);

    let changed = true;

    while (changed) {
      changed = false;

      for (const item of nodes.value) {
        if (
          item.parentId &&
          idsToDelete.has(item.parentId) &&
          !idsToDelete.has(item.id)
        ) {
          idsToDelete.add(item.id);
          changed = true;
        }
      }
    }

    nodes.value = nodes.value.filter(
      (item) => !idsToDelete.has(item.id),
    );

    idsToDelete.forEach((nodeId) => {
      delete messagesByConversation.value[nodeId];
    });

    if (
      selectedNodeId.value &&
      idsToDelete.has(selectedNodeId.value)
    ) {
      selectedNodeId.value = null;
    }

    if (
      activeConversationId.value &&
      idsToDelete.has(activeConversationId.value)
    ) {
      activeConversationId.value = null;
    }
  };

  // --------------------------------
  // Conversation actions
  // --------------------------------

  const addMessage = (
    role: Message["role"],
    content: string,
  ) => {
    const conversation = activeConversation.value;

    if (!conversation) return;

    const message: Message = {
      id: createId(),
      conversationId: conversation.id,
      role,
      content,
      model: role === "assistant"
        ? selectedModel.value
        : undefined,
      createdAt: now(),
    };

    const conversationMessages =
      messagesByConversation.value[conversation.id] ??= [];

    conversationMessages.push(message);

    conversation.updatedAt = now();

    if (
      conversationMessages.length === 1 &&
      role === "user"
    ) {
      conversation.title =
        content.slice(0, 48) +
        (content.length > 48 ? "…" : "");
    }
  };

  // --------------------------------
  // Public API
  // --------------------------------

  return {
    workspaces,
    activeWorkspaceId,
    activeWorkspace,
    createWorkspace,
    selectWorkspace,
    deleteWorkspace,

    nodes,
    rootNodes,
    selectedNodeId,
    selectedNode,
    activeConversationId,
    activeConversation,
    getChildren,

    createNode,
    createFolder,
    createNote,
    createConversation,
    selectNode,
    renameNode,
    moveNode,
    deleteNode,

    messages,
    messagesByConversation,
    addMessage,

    models,
    selectedModel,
  };
});