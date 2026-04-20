import React, { useState } from 'react';
import { useBlackwell } from '../../contexts/BlackwellContext';
import { Database, Search, Cpu, Trash2, ExternalLink, Calendar, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const NeuralArchive: React.FC = () => {
  const { telemetry } = useBlackwell();
  const [searchQuery, setSearchQuery] = useState('');
  
  // Simulated archive data for UI development
  const [items, setItems] = useState([
    { 
      id: '1', 
      topic: 'React Architecture', 
      content: 'Using Framer Motion for global glitch effects via body-level class toggles.', 
      tags: ['ui', 'ux', 'animation'],
      timestamp: new Date().toISOString() 
    },
    { 
      id: '2', 
      topic: 'Neural Matrix Projection', 
      content: '3D starfield uses focalLength=500 for depth perception in canvas rendering.', 
      tags: ['graphics', 'physics'],
      timestamp: new Date().toISOString() 
    },
    { 
      id: '3', 
      topic: 'Dynamo CLI Setup', 
      content: 'Always run source bin/activate-hermit before building the dynamo-cli crate.', 
      tags: ['build', 'setup'],
      timestamp: new Date().toISOString() 
    }
  ]);

  const filteredItems = items.filter(item => 
    item.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex flex-col h-full bg-black/40 font-mono text-[10px]">
      {/* Search Header */}
      <div className="p-3 border-b border-white/5 bg-black/20 flex items-center gap-2">
        <Search size={12} className="text-primary opacity-60" />
        <input 
          type="text" 
          placeholder="SEARCH NEURAL ARCHIVE..." 
          className="bg-transparent border-none outline-none text-white/80 placeholder:text-white/20 w-full"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      {/* Archive Stats */}
      <div className="p-2 grid grid-cols-2 gap-2 border-b border-white/5 opacity-40">
        <div className="flex items-center gap-2">
          <Database size={10} />
          <span>INDEXED: {items.len} ITEMS</span>
        </div>
        <div className="flex items-center gap-2">
          <Cpu size={10} />
          <span>SYNC: ACTIVE</span>
        </div>
      </div>

      {/* Memory Deck */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
        <AnimatePresence>
          {filteredItems.map((item, i) => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: i * 0.05 }}
              className="bg-background-secondary/40 border border-white/5 rounded p-3 hover:border-primary/40 transition-colors group relative"
            >
              <div className="flex justify-between items-start mb-2">
                <span className="text-primary font-bold uppercase tracking-widest text-[9px]">
                  {item.topic}
                </span>
                <span className="text-[8px] opacity-30 flex items-center gap-1">
                  <Calendar size={10} />
                  {new Date(item.timestamp).toLocaleDateString()}
                </span>
              </div>
              
              <p className="text-white/70 leading-relaxed mb-3">
                {item.content}
              </p>

              <div className="flex flex-wrap gap-1 mb-2">
                {item.tags.map(tag => (
                  <span key={tag} className="bg-primary/10 text-primary px-1.5 py-0.5 rounded-[2px] text-[8px] flex items-center gap-1">
                    <Tag size={8} />
                    {tag.toUpperCase()}
                  </span>
                ))}
              </div>

              <div className="opacity-0 group-hover:opacity-100 transition-opacity flex justify-end gap-2 text-white/30 pt-2 border-t border-white/5">
                <button className="hover:text-red-400 p-1"><Trash2 size={12} /></button>
                <button className="hover:text-primary p-1"><ExternalLink size={12} /></button>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {filteredItems.length === 0 && (
          <div className="flex flex-col items-center justify-center h-40 opacity-20">
            <Database size={30} className="mb-2" />
            <p>NO MEMORIES MATCHED QUERY</p>
          </div>
        )}
      </div>

      {/* Sync Footer */}
      <div className="p-3 bg-black/60 border-t border-white/5 text-[8px] text-primary/40 uppercase tracking-tighter">
        Neural Knowledge Items (NKIs) are automatically extracted during session close.
      </div>
    </div>
  );
};
