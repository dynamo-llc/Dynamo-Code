import React from 'react';
import { useBlackwell } from '../../contexts/BlackwellContext';
import { Radar, Code2, Package, GitBranch, Wrench, FileCode2, Layers } from 'lucide-react';
import { motion } from 'framer-motion';
import { cn } from '../../utils';

const LANG_COLORS: Record<string, string> = {
  'Rust': 'text-orange-400 bg-orange-500/10 border-orange-500/20',
  'TypeScript': 'text-blue-400 bg-blue-500/10 border-blue-500/20',
  'JavaScript': 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20',
  'Python': 'text-green-400 bg-green-500/10 border-green-500/20',
  'Go': 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20',
};

export const CodebaseRadar: React.FC = () => {
    // Simulated profile data for UI development
    const profile = {
        project_name: 'Dynamo-Code',
        root_type: 'monorepo',
        languages: [
            { name: 'Rust', framework: 'workspace', package_manager: 'cargo', version_hint: '2021 edition' },
            { name: 'TypeScript', framework: 'Electron', package_manager: 'pnpm', version_hint: null }
        ],
        build_systems: ['cargo (workspace)', 'pnpm'],
        packages: [
            { name: 'dynamo', path: 'crates/dynamo', language: 'Rust', deps: ['dynamo-mcp', 'dynamo-test'] },
            { name: 'dynamo-cli', path: 'crates/dynamo-cli', language: 'Rust', deps: ['dynamo', 'dynamo-server'] },
            { name: 'dynamo-server', path: 'crates/dynamo-server', language: 'Rust', deps: ['dynamo'] },
            { name: 'dynamo-mcp', path: 'crates/dynamo-mcp', language: 'Rust', deps: ['dynamo'] },
            { name: 'desktop', path: 'ui/desktop', language: 'TypeScript', deps: [] },
        ],
        conventions: ['GitHub Actions CI/CD', 'Just task runner', 'Docker containerization', 'Has CONTRIBUTING.md guidelines'],
        top_level_dirs: ['crates', 'ui', 'evals', 'docs', 'bin'],
        source_files: 342,
    };

    return (
        <div className="flex flex-col h-full bg-black/40 font-mono text-[10px] overflow-hidden">
            {/* Radar Header */}
            <div className="p-4 border-b border-white/5 bg-background-secondary/40">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <Radar size={14} className="text-cyan-400 animate-[spin_8s_linear_infinite]" />
                        <span className="text-xs font-bold tracking-[0.15em] text-white">CODEBASE RADAR</span>
                    </div>
                    <span className="text-[8px] px-2 py-0.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 rounded">
                        {profile.root_type.toUpperCase()}
                    </span>
                </div>
                <div className="text-fuchsia-400 text-[11px] font-bold tracking-wider uppercase">
                    {profile.project_name}
                </div>
            </div>

            {/* Stack Badges */}
            <div className="p-3 border-b border-white/5 flex flex-wrap gap-2">
                {profile.languages.map((lang, i) => (
                    <motion.div 
                        key={lang.name}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: i * 0.1 }}
                        className={cn(
                            "flex items-center gap-1.5 px-2 py-1.5 rounded border text-[9px] font-bold",
                            LANG_COLORS[lang.name] || 'text-white/60 bg-white/5 border-white/10'
                        )}
                    >
                        <Code2 size={10} />
                        <span>{lang.name}</span>
                        {lang.framework && (
                            <span className="opacity-50">({lang.framework})</span>
                        )}
                    </motion.div>
                ))}
            </div>

            {/* Package Graph */}
            <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
                <div className="flex items-center gap-2 mb-2 opacity-40">
                    <Package size={10} />
                    <span className="text-[8px] tracking-widest uppercase">PACKAGE MAP ({profile.packages.length})</span>
                </div>

                {profile.packages.map((pkg, i) => (
                    <motion.div 
                        key={pkg.name}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.05 }}
                        className="bg-background-primary/30 border border-white/5 rounded p-2.5 hover:border-cyan-500/20 transition-colors group"
                    >
                        <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center gap-2">
                                <Layers size={10} className={cn(
                                    pkg.language === 'Rust' ? 'text-orange-400' : 'text-blue-400'
                                )} />
                                <span className="font-bold text-white/80">{pkg.name}</span>
                            </div>
                            <span className="text-[8px] text-white/20">{pkg.path}</span>
                        </div>
                        {pkg.deps.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                                {pkg.deps.map(dep => (
                                    <span key={dep} className="text-[7px] px-1 py-0.5 bg-white/5 rounded text-white/30 flex items-center gap-0.5">
                                        <GitBranch size={7} />
                                        {dep}
                                    </span>
                                ))}
                            </div>
                        )}
                    </motion.div>
                ))}

                {/* Conventions */}
                <div className="mt-4">
                    <div className="flex items-center gap-2 mb-2 opacity-40">
                        <Wrench size={10} />
                        <span className="text-[8px] tracking-widest uppercase">DETECTED CONVENTIONS</span>
                    </div>
                    {profile.conventions.map((conv, i) => (
                        <div key={i} className="flex items-center gap-2 py-1 text-white/40 text-[9px]">
                            <div className="w-1 h-1 bg-cyan-500 rounded-full" />
                            {conv}
                        </div>
                    ))}
                </div>
            </div>

            {/* Footer */}
            <div className="p-3 bg-black/60 border-t border-white/5 flex items-center justify-between text-[8px] text-white/20 tracking-widest uppercase">
                <div className="flex items-center gap-2">
                    <FileCode2 size={10} />
                    <span>~{profile.source_files} SOURCE FILES</span>
                </div>
                <span className="text-cyan-500/40">PROFILE: CACHED</span>
            </div>
        </div>
    );
};
