import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useData } from '../contexts/DataContext';
import clsx from 'clsx';

export default function GalleryPage() {
  const { gallery } = useData();
  const approved = gallery.filter(g => g.status === 'approved');
  const categories = Array.from(new Set(approved.map(g => g.category)));
  const [cat, setCat] = useState('all');
  const [lightbox, setLightbox] = useState<string | null>(null);

  const filtered = cat === 'all' ? approved : approved.filter(g => g.category === cat);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Photo Gallery</h1>
        <p className="text-slate-500 text-sm mt-1">Official festival moments</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setCat('all')}
          className={clsx('px-3 py-1.5 rounded-full text-sm font-medium', cat === 'all' ? 'bg-crimson text-white' : 'bg-white border border-slate-200 text-slate-600')}
        >
          All
        </button>
        {categories.map(c => (
          <button
            key={c}
            onClick={() => setCat(c)}
            className={clsx('px-3 py-1.5 rounded-full text-sm font-medium', cat === c ? 'bg-crimson text-white' : 'bg-white border border-slate-200 text-slate-600')}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
        {filtered.map((g, i) => (
          <motion.button
            key={g.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.03 }}
            onClick={() => setLightbox(g.url)}
            className="aspect-[4/3] rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition group relative"
          >
            <img src={g.url} alt={g.caption} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition flex items-end p-3">
              <span className="text-white text-sm font-medium truncate">{g.caption}</span>
            </div>
          </motion.button>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16 text-slate-400">No photos in this category yet.</div>
      )}

      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
            onClick={() => setLightbox(null)}
          >
            <button className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white hover:bg-white/20">
              <X className="w-6 h-6" />
            </button>
            <motion.img
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              src={lightbox}
              alt="Lightbox"
              className="max-w-full max-h-[90vh] rounded-xl shadow-2xl"
              onClick={e => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
