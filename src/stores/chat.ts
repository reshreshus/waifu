import { defineStore } from "pinia";
import { computed, ref } from "vue";

import type {
  Workspace,
  TreeNode,
  AIModel,
  NodeType,
  MessageRole,
  MessageContent,
  ChatMessage,
  Conversation,
  ToolCall,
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

  const activeConversationNode = computed(
    () =>
      nodes.value.find(
        (node) =>
          node.id === activeConversationId.value &&
          node.type === "conversation",
      ) ?? null,
  );

  // --------------------------------
  // Conversations
  // --------------------------------

  const conversations = ref<Record<string, Conversation>>({});

  const activeConversation = computed(
    () =>
      activeConversationId.value
        ? conversations.value[activeConversationId.value] ?? null
        : null,
  );

  const messages = computed(
    () => activeConversation.value?.messages ?? [],
  );

  // --------------------------------
  // Tree getters
  // --------------------------------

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

  const selectedModel = ref<string>(models.value[0].id);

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
    selectedNodeId.value = null;
    activeConversationId.value = null;

    return workspace;
  };

  const selectWorkspace = (id: string) => {
    if (!workspaces.value.some((workspace) => workspace.id === id)) {
      return;
    }

    activeWorkspaceId.value = id;
    selectedNodeId.value = null;
    activeConversationId.value = null;
  };

  const deleteWorkspace = (id: string) => {
    if (workspaces.value.length <= 1) return;

    if (!workspaces.value.some((workspace) => workspace.id === id)) {
      return;
    }

    const deletedNodeIds = nodes.value
      .filter((node) => node.workspaceId === id)
      .map((node) => node.id);

    workspaces.value = workspaces.value.filter(
      (workspace) => workspace.id !== id,
    );

    nodes.value = nodes.value.filter(
      (node) => node.workspaceId !== id,
    );

    deletedNodeIds.forEach((nodeId) => {
      delete conversations.value[nodeId];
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

    if (
      parentId &&
      (!parent || parent.workspaceId !== activeWorkspaceId.value)
    ) {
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

    // Every conversation node gets its own conversation data.
    if (type === "conversation") {
      conversations.value[node.id] = {
        id: node.id,
        title,
        model: selectedModel.value,
        messages: [],
        createdAt: timestamp,
        updatedAt: timestamp,
      };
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

    if (node) {
      selectNode(node.id);
    }

    return node;
  };

  const selectNode = (id: string) => {
    const node = nodes.value.find(
      (item) => item.id === id,
    );

    if (!node) return;

    selectedNodeId.value = id;

    if (node.type === "conversation") {
      activeConversationId.value = id;

      const conversation = conversations.value[id];

      if (conversation) {
        selectedModel.value = conversation.model;
      }
    } else {
      activeConversationId.value = null;
    }
  };

  const renameNode = (id: string, title: string) => {
    const node = nodes.value.find(
      (item) => item.id === id,
    );

    const trimmedTitle = title.trim();

    if (!node || !trimmedTitle) return;

    node.title = trimmedTitle;
    node.updatedAt = now();

    // Keep the conversation title in sync with its tree node.
    if (node.type === "conversation") {
      const conversation = conversations.value[id];

      if (conversation) {
        conversation.title = trimmedTitle;
        conversation.updatedAt = now();
      }
    }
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
    ) {
      return false;
    }

    if (newParentId === nodeId) return false;

    // Prevent moving a node into its own descendants.
    let ancestor: TreeNode | null = parent ?? null;

    while (ancestor) {
      if (ancestor.id === nodeId) return false;

      ancestor = ancestor.parentId
        ? nodes.value.find(
          (item) => item.id === ancestor!.parentId,
        ) ?? null
        : null;
    }

    const oldParentId = node.parentId;

    // Remove the node from its old sibling list and reindex it.
    const oldSiblings = nodes.value
      .filter(
        (item) =>
          item.workspaceId === node.workspaceId &&
          item.parentId === oldParentId &&
          item.id !== nodeId,
      )
      .sort((a, b) => a.position - b.position);

    oldSiblings.forEach((item, index) => {
      item.position = index;
    });

    node.parentId = newParentId;
    node.updatedAt = now();

    // Insert into the new sibling list.
    const newSiblings = nodes.value
      .filter(
        (item) =>
          item.workspaceId === node.workspaceId &&
          item.parentId === newParentId &&
          item.id !== nodeId,
      )
      .sort((a, b) => a.position - b.position);

    const position = Math.max(
      0,
      Math.min(newPosition ?? newSiblings.length, newSiblings.length),
    );

    newSiblings.splice(position, 0, node);

    newSiblings.forEach((item, index) => {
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

    // Remove conversation data belonging to deleted nodes.
    idsToDelete.forEach((nodeId) => {
      delete conversations.value[nodeId];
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
    role: MessageRole,
    content: MessageContent,
    extra: Partial<
      Pick<
        ChatMessage,
        "tool_calls" | "tool_call_id" | "name" | "model"
      >
    > = {},
  ) => {
    const conversation = activeConversation.value;

    if (!conversation) return null;

    const timestamp = now();

    const message: ChatMessage = {
      id: createId(),
      role,
      content,
      createdAt: timestamp,
      ...extra,
    };

    conversation.messages.push(message);
    conversation.updatedAt = timestamp;

    // Automatically generate a title from the first user message.
    if (
      conversation.messages.length === 1 &&
      role === "user"
    ) {
      const textContent =
        typeof content === "string"
          ? content
          : Array.isArray(content)
            ? content
              .filter((part) => part.type === "text")
              .map((part) => part.text)
              .join(" ")
            : "";

      if (textContent.trim()) {
        const title = textContent.trim().slice(0, 48) +
          (textContent.trim().length > 48 ? "…" : "");

        conversation.title = title;

        const node = nodes.value.find(
          (item) => item.id === conversation.id,
        );

        if (node) {
          node.title = title;
          node.updatedAt = timestamp;
        }
      }
    }

    return message;
  };

  const setConversationModel = (model: string) => {
    const conversation = activeConversation.value;

    if (!conversation) return;

    conversation.model = model;
    conversation.updatedAt = now();

    selectedModel.value = model;
  };

  const clearConversation = (conversationId: string) => {
    const conversation = conversations.value[conversationId];

    if (!conversation) return;

    conversation.messages = [];
    conversation.updatedAt = now();
  };

  // --------------------------------
  // Public API
  // --------------------------------

  return {
    // Workspaces
    workspaces,
    activeWorkspaceId,
    activeWorkspace,
    createWorkspace,
    selectWorkspace,
    deleteWorkspace,

    // Tree
    nodes,
    rootNodes,
    selectedNodeId,
    selectedNode,
    getChildren,
    createNode,
    createFolder,
    createNote,
    createConversation,
    selectNode,
    renameNode,
    moveNode,
    deleteNode,

    // Conversations
    conversations,
    activeConversationId,
    activeConversation,
    activeConversationNode,
    messages,
    addMessage,
    setConversationModel,
    clearConversation,

    // Models
    models,
    selectedModel,
  };
});
