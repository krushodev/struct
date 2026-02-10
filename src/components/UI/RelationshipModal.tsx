import { useRef, useEffect } from 'react';
import gsap from 'gsap';
import { GitBranch } from 'lucide-react';
import { useSchemaStore } from '../../store/useSchemaStore';

interface RelationshipModalProps {
  onConfirm: (type: 'one-to-one' | 'one-to-many' | 'many-to-many') => void;
  onCancel: () => void;
}

const options: { label: string; value: 'one-to-one' | 'one-to-many' | 'many-to-many'; desc: string }[] = [
  { label: '1 : 1', value: 'one-to-one', desc: 'One to One' },
  { label: '1 : N', value: 'one-to-many', desc: 'One to Many' },
  { label: 'N : M', value: 'many-to-many', desc: 'Many to Many' }
];

export function RelationshipModal({ onConfirm, onCancel }: RelationshipModalProps) {
  const dk = useSchemaStore(s => s.theme) === 'dark';
  const cardRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (overlayRef.current) gsap.fromTo(overlayRef.current, { opacity: 0 }, { opacity: 1, duration: 0.2 });
    if (cardRef.current) gsap.fromTo(cardRef.current, { scale: 0.95, opacity: 0, y: 10 }, { scale: 1, opacity: 1, y: 0, duration: 0.25, ease: 'back.out(1.5)' });
  }, []);

  return (
    <div ref={overlayRef} className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-[2px]" onClick={onCancel}>
      <div ref={cardRef} onClick={e => e.stopPropagation()} className={`rounded-xl border p-6 w-[340px] shadow-2xl ${dk ? 'bg-surface border-border' : 'bg-surface-light border-border-light'}`}>
        <div className="flex items-center gap-2.5 mb-4">
          <div className="p-2 rounded-lg bg-accent/10">
            <GitBranch size={16} className="text-accent" />
          </div>
          <div>
            <p className={`text-sm font-semibold ${dk ? 'text-fg' : 'text-fg-light'}`}>Define Relationship</p>
            <p className={`text-[11px] ${dk ? 'text-muted' : 'text-muted-light'}`}>Select the cardinality type</p>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          {options.map(opt => (
            <button
              key={opt.value}
              onClick={() => onConfirm(opt.value)}
              className={`flex items-center gap-4 px-4 py-3 rounded-lg border text-left transition-all ${
                dk ? 'border-border hover:border-accent/50 hover:bg-accent/5' : 'border-border-light hover:border-accent/50 hover:bg-accent/5'
              }`}
            >
              <span className="text-accent font-mono font-bold text-sm w-10 text-center">{opt.label}</span>
              <span className={`text-xs font-medium ${dk ? 'text-fg' : 'text-fg-light'}`}>{opt.desc}</span>
            </button>
          ))}
        </div>

        <button
          onClick={onCancel}
          className={`mt-4 w-full py-2.5 rounded-lg text-xs font-medium transition-colors ${
            dk ? 'text-muted hover:text-fg hover:bg-surface-2' : 'text-muted-light hover:text-fg-light hover:bg-surface-2-light'
          }`}
        >
          Cancel
        </button>
      </div>
    </div>
  );
}
