/* eslint-disable @typescript-eslint/no-explicit-any */
export interface ChatGPTNode {
    id: string;
    message?: {
        id: string;
        author: {
            role: 'system' | 'user' | 'assistant' | 'tool';
            name?: string;
            metadata?: any;
        };
        create_time: number | null;
        update_time: number | null;
        content: {
            content_type: string;
            parts: any[];
        };
        status: string;
        end_turn?: boolean;
        weight: number;
        metadata: any;
        recipient: string;
    };
    parent: string | null;
    children: string[];
}

export interface ChatGPTConversation {
    conversation_id?: string;
    title: string;
    create_time: number;
    update_time: number;
    mapping: Record<string, ChatGPTNode>;
    current_node: string;
    conversation_template_id?: string | null;
    gizmo_id?: string | null;
    is_archived?: boolean;
}

// Internal Application Types

export type ChatRole = 'user' | 'assistant' | 'system';

export interface Message {
    id: string;
    role: ChatRole;
    content: string;
    timestamp: number;
}

export type Category = 'Coding' | 'Creative Writing' | 'Troubleshooting' | 'General Inquiry' | 'Data Analysis';

export interface ConversationStats {
    score: number; // 1-10
    turnCount: number;
    totalWords: number;
    specificityScore: number;
    resolutionScore: number;
}

export interface AnalyzedConversation {
    id: string;
    title: string;
    startTime: number;
    messages: Message[];
    category: Category;
    stats: ConversationStats;
}
