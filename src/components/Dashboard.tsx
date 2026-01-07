import { AnalyzedConversation, Category } from "@/lib/types";
import { useState, useMemo } from "react";
import { ConversationList } from "./ConversationList";
import { ChatViewer } from "./ChatViewer";
import { Filter, ChevronDown, BarChart3 } from "lucide-react";
import { cn } from "@/lib/utils";

interface DashboardProps {
    data: AnalyzedConversation[];
    onBack: () => void;
}

export function Dashboard({ data, onBack }: DashboardProps) {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<Category | 'All'>('All');
    const [minScore, setMinScore] = useState<number>(0);
    const [showFilters, setShowFilters] = useState(false);

    const filteredData = useMemo(() => {
        return data.filter(c => {
            const categoryMatch = selectedCategory === 'All' || c.category === selectedCategory;
            const scoreMatch = c.stats.score >= minScore;
            return categoryMatch && scoreMatch;
        }).sort((a, b) => b.startTime - a.startTime);
    }, [data, selectedCategory, minScore]);

    const selectedConversation = useMemo(() => {
        return data.find(c => c.id === selectedId) || null;
    }, [data, selectedId]);

    const categories = ['All', 'Coding', 'General Inquiry', 'Troubleshooting', 'Creative Writing', 'Data Analysis'];

    // Stats
    const totalChats = data.length;
    const avgScore = (data.reduce((acc, c) => acc + c.stats.score, 0) / totalChats).toFixed(1);
    const totalWords = (data.reduce((acc, c) => acc + c.stats.totalWords, 0) / 1000).toFixed(1) + 'k';

    return (
        <div className="flex flex-col h-screen bg-slate-950 text-slate-200 overflow-hidden">
            {/* Top Bar */}
            <div className="h-14 border-b border-slate-800 flex items-center justify-between px-4 bg-slate-900/80 backdrop-blur z-20">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="text-xs font-medium text-slate-400 hover:text-white transition-colors">
                        ← Upload New
                    </button>
                    <div className="h-4 w-px bg-slate-700" />
                    <h1 className="text-sm font-semibold tracking-wide text-indigo-400 uppercase">Chat History Analyzer</h1>
                </div>

                <div className="flex items-center gap-6 text-xs font-mono text-slate-400">
                    <div>CHATS: <span className="text-white">{totalChats}</span></div>
                    <div>AVG SCORE: <span className="text-white">{avgScore}</span></div>
                    <div>WORDS: <span className="text-white">{totalWords}</span></div>

                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={cn("flex items-center gap-2 px-3 py-1.5 rounded-md transition-colors", showFilters ? "bg-indigo-600 text-white" : "bg-slate-800 hover:bg-slate-700")}
                    >
                        <Filter className="w-3 h-3" />
                        Filters
                        <ChevronDown className={cn("w-3 h-3 transition-transform", showFilters ? "rotate-180" : "")} />
                    </button>
                </div>
            </div>

            {/* Filter Panel (Slicers) */}
            <div className={cn(
                "bg-slate-900 border-b border-slate-800 transition-all duration-300 overflow-hidden",
                showFilters ? "h-16" : "h-0"
            )}>
                <div className="flex items-center gap-8 px-4 h-full">
                    <div className="flex items-center gap-3">
                        <span className="text-xs font-medium text-slate-500 uppercase">Category</span>
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value as Category | 'All')}
                            className="bg-slate-800 border border-slate-700 text-xs rounded px-2 py-1 text-slate-300 focus:outline-none focus:border-indigo-500"
                        >
                            {categories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <div className="flex items-center gap-3">
                        <span className="text-xs font-medium text-slate-500 uppercase">Min Score: {minScore}</span>
                        <input
                            type="range"
                            min="0"
                            max="10"
                            value={minScore}
                            onChange={(e) => setMinScore(Number(e.target.value))}
                            className="w-32 h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                        />
                    </div>
                </div>
            </div>

            {/* Main Layout */}
            <div className="flex flex-1 overflow-hidden">
                <ConversationList
                    conversations={filteredData}
                    selectedId={selectedId}
                    onSelect={setSelectedId}
                />
                <div className="flex-1 bg-slate-950 relative">
                    <div className="absolute inset-0">
                        <ChatViewer conversation={selectedConversation} />
                    </div>
                </div>
            </div>
        </div>
    );
}
