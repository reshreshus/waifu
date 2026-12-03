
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

export type NodeType = "folder" | "conversation" | "note" | "group";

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

/* Messages */

export type MessageRole =
  | "system"
  | "developer"
  | "user"
  | "assistant"
  | "tool";

export interface TextContentPart {
  type: "text";
  text: string;
}

export interface ImageUrlContentPart {
  type: "image_url";
  image_url: {
    url: string;
    detail?: "auto" | "low" | "high";
  };
}

export interface InputAudioContentPart {
  type: "input_audio";
  input_audio: {
    data: string;
    format: "wav" | "mp3";
  };
}

export interface VideoContentPart {
  type: "video_url";
  video_url: {
    url: string;
  };
}

export type MessageContentPart =
  | TextContentPart
  | ImageUrlContentPart
  | InputAudioContentPart
  | VideoContentPart;

export type MessageContent =
  | string
  | MessageContentPart[]
  | null;

export interface ToolCall {
  id: string;
  type: "function";
  function: {
    name: string;
    arguments: string;
  };
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: MessageContent;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
  name?: string;
  model?: string;
  createdAt: string;
}

/* Conversation */

export interface Conversation {
  id: string;
  title: string;
  model: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

/* API */

export interface OpenRouterMessage {
  role: MessageRole;
  content: MessageContent;
  name?: string;
  tool_calls?: ToolCall[];
  tool_call_id?: string;
}

export function toOpenRouterMessages(
  messages: ChatMessage[],
): OpenRouterMessage[] {
  return messages.map(({
    role,
    content,
    name,
    tool_calls,
    tool_call_id,
  }) => ({
    role,
    content,
    ...(name !== undefined && { name }),
    ...(tool_calls !== undefined && { tool_calls }),
    ...(tool_call_id !== undefined && { tool_call_id }),
  }));
}
