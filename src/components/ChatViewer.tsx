import { AnalyzedConversation, Message } from "@/lib/types";
import { cn } from "@/lib/utils";
import { User, Sparkles, Clock, MessageSquare, Code, ThumbsUp } from "lucide-react";
import { format } from "date-fns";

interface ChatViewerProps {
    conversation: AnalyzedConversation | null;
}

export function ChatViewer({ conversation }: ChatViewerProps) {
    if (!conversation) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-slate-500">
                <MessageSquare className="w-12 h-12 mb-4 opacity-50" />
                <p className="text-lg">Select a conversation to view details</p>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full bg-slate-950">
            {/* Header Stats */}
            <div className="p-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur">
                <h2 className="text-xl font-semibold mb-2 text-slate-100 truncate">{conversation.title}</h2>
                <div className="flex flex-wrap gap-4 text-sm text-slate-400">
                    <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{format(new Date(conversation.startTime * 1000), 'MMM d, yyyy h:mm a')}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <MessageSquare className="w-4 h-4" />
                        <span>{conversation.stats.turnCount} turns</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Code className="w-4 h-4" />
                        <span>{conversation.category}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <ThumbsUp className={cn("w-4 h-4", conversation.stats.score > 7 ? "text-green-500" : "text-yellow-500")} />
                        <span className={cn("font-bold", conversation.stats.score > 7 ? "text-green-400" : "text-yellow-400")}>
                            Score: {conversation.stats.score}/10
                        </span>
                    </div>
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
                {conversation.messages.map((msg, idx) => (
                    <div key={idx} className={cn("flex gap-4 max-w-4xl mx-auto", msg.role === 'user' ? "justify-end" : "justify-start")}>
                        {msg.role === 'assistant' && (
                            <div className="w-8 h-8 rounded-full bg-emerald-600/20 flex items-center justify-center border border-emerald-500/30 flex-shrink-0 mt-1">
                                <Sparkles className="w-4 h-4 text-emerald-400" />
                            </div>
                        )}

                        <div className={cn(
                            "flex flex-col max-w-[80%]",
                            msg.role === 'user' ? "items-end" : "items-start"
                        )}>
                            <div className={cn(
                                "rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap font-inherit",
                                msg.role === 'user'
                                    ? "bg-indigo-600 text-white rounded-tr-sm"
                                    : "bg-slate-800/80 text-slate-200 border border-slate-700/50 rounded-tl-sm"
                            )}>
                                {/* Basic rendering - could be enhanced with markdown parser */}
                                {msg.content}
                            </div>
                            <span className="text-xs text-slate-500 mt-1">
                                {format(new Date(msg.timestamp * 1000), 'h:mm a')}
                            </span>
                        </div>

                        {msg.role === 'user' && (
                            <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center border border-slate-600 flex-shrink-0 mt-1">
                                <User className="w-4 h-4 text-slate-300" />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
