import React, { useState } from 'react';
import { useBlackwell } from '../../contexts/BlackwellContext';
import { Brain, Sparkles, Code2, Wrench, Ban, BookMarked, RefreshCw, FileOutput } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../utils';

const PREF_ICONS: Record<string, React.ReactNode> = {
    'coding_style': <Code2 size={10} />,
    'naming': <BookMarked size={10} />,
    'tools': <Wrench size={10} />,
    'rules': <Sparkles size={10} />,
    'never': <Ban size={10} />,
};

const PREF_COLORS: Record<string, string> = {
    'coding_style': 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
    'naming': 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    'tools': 'text-green-400 bg-green-500/10 border-green-500/20',
    'rules': 'text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20',
    'never': 'text-red-400 bg-red-500/10 border-red-500/20',
};

export const ContextSynthesizerPanel: React.FC = () => {
    // Simulated preference data for UI development
    const [prefs] = useState({
        session_count: 14,
        coding_style: [
            'Prefer self-documenting code over comments',
            'Use descriptive variable names, never single letters',
            'Functions should have a single responsibility',
        ],
        naming: [
            'Vectors are the core primitive, never use "Recipe"',
            'Use PascalCase for React components',
            'Use snake_case for Rust functions and variables',
        ],
        tools: [
            'Use pnpm for JavaScript package management',
            'Use cargo for Rust builds',
            'Prefer framer-motion for animations',
        ],
        rules: [
            'Run cargo fmt after every Rust change',
            'Never commit without running clippy',
            'Always create an implementation_plan before large changes',
        ],
        never: [
            'Never use placeholder images — always generate real assets',
            'Never create "simple minimum viable products"',
            'Never add comments that restate what code does',
        ],
    });

    const sections = [
        { key: 'coding_style', label: 'CODING STYLE', items: prefs.coding_style },
        { key: 'naming', label: 'NAMING CONVENTIONS', items: prefs.naming },
        { key: 'tools', label: 'TOOL PREFERENCES', items: prefs.tools },
        { key: 'rules', label: 'WORKFLOW RULES', items: prefs.rules },
        { key: 'never', label: 'ANTI-PATTERNS', items: prefs.never },
    ];

    const totalPrefs = sections.reduce((acc, s) => acc + s.items.length, 0);

    return (
        <div className="flex flex-col h-full bg-black/40 font-mono text-[10px] overflow-hidden">
            {/* Header */}
            <div className="p-4 border-b border-white/5 bg-background-secondary/40">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <Brain size={14} className="text-violet-400 animate-pulse" />
                        <span className="text-xs font-bold tracking-[0.15em] text-white">CONTEXT SYNTHESIZER</span>
                    </div>
                    <span className="text-[8px] px-2 py-0.5 bg-violet-500/10 text-violet-400 border border-violet-500/20 rounded">
                        SESSION #{prefs.session_count}
                    </span>
                </div>
                <p className="text-white/30 text-[9px] leading-relaxed">
                    {totalPrefs} learned preferences • Automatically extracted from your conversation history
                </p>
            </div>

            {/* Preference Sections */}
            <div className="flex-1 overflow-y-auto p-3 space-y-4 custom-scrollbar">
                <AnimatePresence>
                    {sections.map((section, si) => (
                        <motion.div 
                            key={section.key}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: si * 0.08 }}
                        >
                            <div className="flex items-center gap-2 mb-2">
                                <div className={cn(
                                    "w-5 h-5 rounded flex items-center justify-center border",
                                    PREF_COLORS[section.key]
                                )}>
                                    {PREF_ICONS[section.key]}
                                </div>
                                <span className="text-[8px] font-bold tracking-widest text-white/40 uppercase">
                                    {section.label}
                                </span>
                                <span className="text-[7px] text-white/20">({section.items.length})</span>
                            </div>
                            <div className="space-y-1.5 ml-7">
                                {section.items.map((item, i) => (
                                    <motion.div 
                                        key={i}
                                        initial={{ opacity: 0, x: -5 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: si * 0.08 + i * 0.03 }}
                                        className="group flex items-start gap-2 py-1 px-2 rounded hover:bg-white/5 transition-colors"
                                    >
                                        <div className={cn(
                                            "w-1 h-1 rounded-full mt-1.5 shrink-0",
                                            section.key === 'never' ? "bg-red-500" : "bg-violet-500"
                                        )} />
                                        <span className={cn(
                                            "text-[9px] leading-relaxed",
                                            section.key === 'never' ? "text-red-400/70" : "text-white/60"
                                        )}>
                                            {item}
                                        </span>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Controls */}
            <div className="p-3 bg-black/60 border-t border-white/5 flex gap-2">
                <button className="flex-1 bg-white/5 hover:bg-white/10 border border-white/5 py-2 flex items-center justify-center gap-2 transition-all rounded text-[9px]">
                    <RefreshCw size={10} />
                    <span>RE-LEARN</span>
                </button>
                <button className="flex-1 bg-violet-500 text-white py-2 flex items-center justify-center gap-2 hover:bg-violet-600 transition-all rounded font-bold text-[9px]">
                    <FileOutput size={10} />
                    <span>EXPORT .dynamohints</span>
                </button>
            </div>
        </div>
    );
};
