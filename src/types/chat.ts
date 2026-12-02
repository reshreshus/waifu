// export interface Message {
//   id: string;
//   role: "user" | "assistant";
//   content: string;
//   model?: string;
//   createdAt: string;
// }
// export interface Conversation {
//   id: string;
//   title: string;
//   folderId: string;
//   messages: Message[];
//   createdAt: string;
//   updatedAt: string;
// }
// export interface Folder {
//   id: string;
//   name: string;
//   color: string;
// }

export interface AIModel {
  id: string;
  name: string;
  provider: string;
}


export interface Workspace {
  id: string;
  name: string;
  color: string;
  instructions: string;
  createdAt: string;
  updatedAt: string;
}

export type NodeType =
  | "folder"
  | "conversation"
  | "note"
  | "group";

export interface TreeNode {
  id: string;
  workspaceId: string;
  parentId: string | null;
  type: NodeType;
  title: string;
  position: number;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  conversationId: string;
  role: "user" | "assistant" | "system";
  content: string;
  model?: string;
  createdAt: string;
}

export interface AIModel {
  id: string;
  name: string;
  provider: string;
}
