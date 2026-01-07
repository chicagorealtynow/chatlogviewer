import { AnalyzedConversation } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Search } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";

interface ConversationListProps {
    conversations: AnalyzedConversation[];
    selectedId: string | null;
    onSelect: (id: string) => void;
}

export function ConversationList({ conversations, selectedId, onSelect }: ConversationListProps) {
    const [searchTerm, setSearchTerm] = useState("");

    const filtered = conversations.filter(c =>
        c.title.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col h-full border-r border-slate-800 bg-slate-900 w-80 flex-shrink-0">
            <div className="p-4 border-b border-slate-800">
                <div className="relative">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
                    <input
                        type="text"
                        placeholder="Search chats..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-4 py-2 text-sm text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 placeholder:text-slate-600 transition-all font-medium"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                {filtered.map(conv => (
                    <button
                        key={conv.id}
                        onClick={() => onSelect(conv.id)}
                        className={cn(
                            "w-full text-left p-3 rounded-lg transition-all duration-200 group relative overflow-hidden",
                            selectedId === conv.id
                                ? "bg-indigo-600/10 border border-indigo-500/30"
                                : "hover:bg-slate-800 border border-transparent"
                        )}
                    >
                        <div className="flex justify-between items-start mb-1 relative z-10">
                            <span className={cn(
                                "font-medium text-sm truncate pr-2",
                                selectedId === conv.id ? "text-indigo-300" : "text-slate-300 group-hover:text-slate-100"
                            )}>
                                {conv.title}
                            </span>
                            <span className="text-[10px] text-slate-500 whitespace-nowrap">
                                {format(new Date(conv.startTime * 1000), 'MMM d')}
                            </span>
                        </div>
                        <div className="flex justify-between items-center relative z-10">
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                                    {conv.category}
                                </span>
                            </div>
                            <span className={cn(
                                "text-[10px] font-bold px-1.5 py-0.5 rounded-full",
                                conv.stats.score >= 8 ? "text-green-400 bg-green-500/10" :
                                    conv.stats.score >= 5 ? "text-yellow-400 bg-yellow-500/10" : "text-red-400 bg-red-500/10"
                            )}>
                                {conv.stats.score}
                            </span>
                        </div>
                        {selectedId === conv.id && (
                            <div className="absolute inset-0 bg-indigo-500/5 transition-all" />
                        )}
                    </button>
                ))}
            </div>
        </div>
    );
}
