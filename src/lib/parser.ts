import { AnalyzedConversation, Category, ChatGPTConversation, ChatGPTNode, Message } from "./types";

// Keywords for categorization
const KEYWORDS: Record<Category, string[]> = {
    'Coding': ['code', 'error', 'debug', 'function', 'class', 'api', 'react', 'javascript', 'python', 'java', 'typescript', 'git', 'bug', 'deploy', 'css', 'html'],
    'Data Analysis': ['csv', 'data', 'analyze', 'excel', 'chart', 'pandas', 'statistics', 'trend', 'graph', 'sql'],
    'Creative Writing': ['story', 'poem', 'write', 'essay', 'script', 'character', 'plot', 'narrative', 'rhyme', 'hiku'],
    'Troubleshooting': ['fix', 'broken', 'issue', 'problem', 'help', 'why', 'fail', 'crash', 'install'],
    'General Inquiry': [] // Default
};

function categorizeConversation(messages: Message[]): Category {
    if (messages.length === 0) return 'General Inquiry';

    // Check first few user messages
    const userMessages = messages.filter(m => m.role === 'user').slice(0, 3);
    const text = userMessages.map(m => m.content.toLowerCase()).join(' ');

    for (const [category, keywords] of Object.entries(KEYWORDS)) {
        if (category === 'General Inquiry') continue;
        if (keywords.some(k => text.includes(k))) {
            return category as Category;
        }
    }

    return 'General Inquiry';
}

function calculateUsefulness(messages: Message[]): { score: number; specificity: number; resolution: number } {
    const userMessages = messages.filter(m => m.role === 'user');
    const assistantMessages = messages.filter(m => m.role === 'assistant');

    if (userMessages.length === 0) return { score: 1, specificity: 0, resolution: 0 };

    // 1. Specificity (avg user message length)
    const avgUserLength = userMessages.reduce((acc, m) => acc + m.content.split(' ').length, 0) / userMessages.length;
    let specificityScore = 0;
    if (avgUserLength > 50) specificityScore = 3;
    else if (avgUserLength > 20) specificityScore = 2;
    else if (avgUserLength > 5) specificityScore = 1;

    // 2. Resolution
    let resolutionScore = 0;
    const lastMessage = assistantMessages[assistantMessages.length - 1];
    const lastUserMessage = userMessages[userMessages.length - 1];

    // Did user say thank you at the end?
    if (lastUserMessage && /thank|great|works|solved/.test(lastUserMessage.content.toLowerCase())) {
        resolutionScore += 2;
    }

    // Did assistant provide code?
    const hasCode = assistantMessages.some(m => m.content.includes('```'));
    if (hasCode) resolutionScore += 2;

    // Length of conversation (longer might be better resolution or more depth)
    if (messages.length > 5) resolutionScore += 1;


    // Total Score (1-10)
    // Base 3 + Specificity(0-3) + Resolution(0-5)
    // Cap at 10
    let totalScore = 3 + specificityScore + resolutionScore;
    totalScore = Math.min(10, Math.max(1, totalScore));

    return { score: totalScore, specificity: specificityScore, resolution: resolutionScore };
}

export function parseHistory(fileContent: string): AnalyzedConversation[] {
    try {
        const data: ChatGPTConversation[] = JSON.parse(fileContent);

        return data.map((conv, index) => {
            // Reconstruct message thread from mapping
            const messages: Message[] = [];
            let currentNodeId: string | null = conv.current_node;

            // Traverse backwards from leaf to root
            while (currentNodeId) {
                const node: ChatGPTNode = conv.mapping[currentNodeId];
                if (!node) break;

                if (node.message && node.message.content && node.message.content.parts && node.message.content.parts.length > 0) {
                    const role = node.message.author.role;
                    // Only include user and assistant messages, skip system
                    if (role === 'user' || role === 'assistant') {
                        const parts = node.message.content.parts;
                        // Sometimes parts is array of strings, sometimes mixed. simplifying.
                        const text = parts.map(p => typeof p === 'string' ? p : JSON.stringify(p)).join('');

                        if (text.trim()) {
                            messages.push({
                                id: node.message.id,
                                role: role,
                                content: text,
                                timestamp: node.message.create_time || 0
                            });
                        }
                    }
                }
                currentNodeId = node.parent;
            }

            // Reverse to get chronological order
            messages.reverse();

            const category = categorizeConversation(messages);
            const metrics = calculateUsefulness(messages);

            const wordCount = messages.reduce((acc, m) => acc + m.content.split(/\s+/).length, 0);

            return {
                id: conv.conversation_id || `chat-${conv.create_time}-${index}`, // unique ID
                title: conv.title || "Untitled Chat",
                startTime: conv.create_time,
                messages: messages,
                category: category,
                stats: {
                    score: metrics.score,
                    turnCount: messages.length,
                    totalWords: wordCount,
                    specificityScore: metrics.specificity,
                    resolutionScore: metrics.resolution
                }
            };
        }).filter(c => c.messages.length > 0); // Remove empty chats

    } catch (error) {
        console.error("Failed to parse history", error);
        return [];
    }
}
