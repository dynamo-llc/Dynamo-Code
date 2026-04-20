import React, { useState } from 'react';
import { useBlackwell } from '../../contexts/BlackwellContext';
import { ShieldCheck, Crosshair, ChevronRight, AlertCircle, ListChecks, ArrowRight, Save, RotateCcw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../utils';

export const PlanCommander: React.FC = () => {
    const { currentPlan } = useBlackwell();
    const steps = currentPlan;

    const activeStep = steps.find(s => s.status === 'in-progress');

    return (
        <div className="flex flex-col h-full bg-black/40 font-mono text-[10px] overflow-hidden">
            {/* Mission Header */}
            <div className="p-4 border-b border-white/5 bg-background-secondary/40">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2 text-fuchsia-500">
                        <Crosshair size={14} className="animate-pulse" />
                        <span className="text-xs font-bold tracking-[0.2em]">MISSION COMMANDER</span>
                    </div>
                    <div className="flex items-center gap-1 bg-fuchsia-500/20 text-fuchsia-400 px-2 py-0.5 rounded text-[8px] border border-fuchsia-500/30">
                        <ShieldCheck size={10} />
                        STRICT_MODE: OFF
                    </div>
                </div>

                {activeStep && (
                    <div className="bg-black/40 border border-fuchsia-500/20 p-3 rounded">
                        <span className="text-white/40 text-[8px] uppercase tracking-tighter mb-1 block">Active Objective:</span>
                        <h2 className="text-fuchsia-500 font-bold uppercase tracking-wider text-[11px] mb-1">
                            {activeStep.label}
                        </h2>
                        <p className="text-white/60 leading-tight text-[9px]">
                            {activeStep.task}
                        </p>
                    </div>
                )}
            </div>

            {/* Plan Checklist */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar">
                <AnimatePresence>
                    {steps.map((step, i) => (
                        <motion.div 
                            key={step.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="relative"
                        >
                            {/* Connector Line */}
                            {i < steps.length - 1 && (
                                <div className="absolute left-[13px] top-6 w-[1px] h-full bg-white/5 border-l border-dashed border-white/10" />
                            )}

                            <div className="flex gap-4 items-start relative z-10">
                                {/* Step Orb */}
                                <div className={cn(
                                    "w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all shrink-0",
                                    step.status === 'completed' ? "bg-green-500/10 border-green-500 text-green-500" :
                                    step.status === 'in-progress' ? "bg-fuchsia-500/20 border-fuchsia-500 text-fuchsia-400 shadow-[0_0_10px_rgba(217,70,239,0.3)]" :
                                    "bg-black/40 border-white/10 text-white/20"
                                )}>
                                    {step.status === 'completed' ? <ShieldCheck size={14} /> : 
                                     step.status === 'in-progress' ? <ArrowRight size={14} /> : 
                                     <span className="text-[10px] font-bold">{i + 1}</span>}
                                </div>

                                <div className="flex-1 pt-1">
                                    <div className="flex justify-between items-center mb-1">
                                        <span className={cn(
                                            "font-bold tracking-widest text-[9px]",
                                            step.status === 'in-progress' ? "text-fuchsia-400" : "text-white/40"
                                        )}>
                                            {step.label}
                                        </span>
                                        <div className="flex gap-2">
                                            <button className="opacity-0 group-hover:opacity-100 hover:text-primary transition-opacity"><Save size={10} /></button>
                                        </div>
                                    </div>
                                    <p className={cn(
                                        "text-[10px] leading-relaxed",
                                        step.status === 'in-progress' ? "text-white/80" : "text-white/30"
                                    )}>
                                        {step.task}
                                    </p>

                                    {/* Adherence Warnings */}
                                    {step.warnings.map((w, idx) => (
                                        <div key={idx} className="mt-2 flex items-center gap-2 text-yellow-500/60 bg-yellow-500/5 p-1.5 border border-yellow-500/10 rounded">
                                            <AlertCircle size={10} />
                                            <span className="text-[8px] uppercase">{w}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Controls Footer */}
            <div className="p-3 bg-black/60 border-t border-white/5 flex gap-2">
                <button className="flex-1 bg-white/5 hover:bg-white/10 border border-white/5 py-2 flex items-center justify-center gap-2 transition-all rounded">
                    <RotateCcw size={12} />
                    <span>RE-SYNC PLAN</span>
                </button>
                <button className="flex-1 bg-fuchsia-500 text-white py-2 flex items-center justify-center gap-2 hover:bg-fuchsia-600 transition-all rounded font-bold">
                    <ChevronRight size={12} />
                    <span>NEXT STEP</span>
                </button>
            </div>
        </div>
    );
};
