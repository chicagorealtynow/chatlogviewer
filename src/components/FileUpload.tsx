'use client';

import { useState, useCallback } from 'react';
import { Upload, FileJson, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils'; // Assuming you have a utility for class merging
import { motion, AnimatePresence } from 'framer-motion';

interface FileUploadProps {
    onFileSelect: (content: string) => void;
}

export function FileUpload({ onFileSelect }: FileUploadProps) {
    const [isDragActive, setIsDragActive] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setIsDragActive(true);
        } else if (e.type === 'dragleave') {
            setIsDragActive(false);
        }
    }, []);

    const processFile = useCallback((file: File) => {
        setError(null);

        if (file.type !== 'application/json' && !file.name.endsWith('.json')) {
            setError('Please upload a valid JSON file');
            return;
        }

        setIsLoading(true);
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const content = e.target?.result as string;
                // Basic validation that it looks like JSON
                JSON.parse(content);
                onFileSelect(content);
            } catch (err) {
                setError('Failed to parse JSON file. It might be corrupted.');
                setIsLoading(false);
            }
        };
        reader.onerror = () => {
            setError('Error reading file');
            setIsLoading(false);
        };
        reader.readAsText(file);
    }, [onFileSelect]);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            processFile(e.dataTransfer.files[0]);
        }
    }, [processFile]);

    const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            processFile(e.target.files[0]);
        }
    }, [processFile]);

    return (
        <div className="w-full max-w-xl mx-auto p-4">
            <motion.div
                layout
                className={cn(
                    "relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-2xl transition-colors duration-200 ease-in-out cursor-pointer overflow-hidden group",
                    isDragActive
                        ? "border-primary bg-primary/10"
                        : "border-slate-700 bg-slate-900/50 hover:bg-slate-900 hover:border-slate-500",
                    error ? "border-red-500/50 hover:border-red-500" : ""
                )}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => document.getElementById('file-upload')?.click()}
            >
                <input
                    id="file-upload"
                    type="file"
                    className="hidden"
                    accept=".json"
                    onChange={handleChange}
                />

                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 pointer-events-none" />

                <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center z-10">
                    <AnimatePresence mode='wait'>
                        {isLoading ? (
                            <motion.div
                                key="loading"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                className="flex flex-col items-center"
                            >
                                <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mb-4" />
                                <p className="text-sm text-slate-400">Parsing conversations...</p>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="idle"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0, scale: 0.8 }}
                                className="flex flex-col items-center"
                            >
                                <div className={cn(
                                    "p-4 rounded-full mb-4 transition-colors",
                                    isDragActive ? "bg-indigo-500/20 text-indigo-400" : "bg-slate-800 text-slate-400 group-hover:bg-slate-700 group-hover:text-slate-200"
                                )}>
                                    {error ? <AlertCircle className="w-8 h-8 text-red-500" /> : <Upload className="w-8 h-8" />}
                                </div>
                                <p className="mb-2 text-lg font-semibold text-slate-200">
                                    {error ? <span className="text-red-400">Upload Failed</span> : "Drop your history here"}
                                </p>
                                <p className="text-sm text-slate-400 max-w-xs mx-auto">
                                    {error ? error : "Upload your conversations.json file to analyze your chat history"}
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
}
