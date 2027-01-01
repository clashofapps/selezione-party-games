import { useState } from 'react';
import { Pencil, Star, Trash2, X } from 'lucide-react';
import { CATEGORY_META } from '../constants';
import { WordEntry } from '../types';

interface WordDetailModalProps {
  word: WordEntry;
  onEdit: (word: WordEntry) => void;
  onDelete: (wordId: string) => void;
  onClose: () => void;
}

export function WordDetailModal({
  word,
  onEdit,
  onDelete,
  onClose,
}: WordDetailModalProps) {
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-word-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <span className="badge badge-gen">Generazione {word.generation}</span>
          <button
            type="button"
            className="icon-btn icon-btn-sm"
            onClick={onClose}
            aria-label="Chiudi"
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="detail-showcase">
            <h2 id="detail-word-title" className="detail-word">
              {word.pronunciation}
            </h2>
            <p className="detail-meaning">{word.meaning}</p>
            <div className="detail-badges">
              {word.isCore && (
                <span className="badge badge-core">
                  <Star size={11} />
                  Obbligatoria Gen 0
                </span>
              )}
              {word.category && (
                <span className={`badge ${CATEGORY_META[word.category].colorClass}`}>
                  {CATEGORY_META[word.category].label}
                </span>
              )}
            </div>
          </div>

          {word.note && <p className="detail-note">{word.note}</p>}
        </div>

        <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
          {confirmDelete ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => onDelete(word.id)}
              >
                Conferma elimina
              </button>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setConfirmDelete(false)}
              >
                Annulla
              </button>
            </div>
          ) : (
            <button
              type="button"
              className="btn btn-danger-soft btn-sm"
              onClick={() => setConfirmDelete(true)}
            >
              <Trash2 size={15} />
              Elimina
            </button>
          )}

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onEdit(word)}
          >
            <Pencil size={15} />
            Modifica
          </button>
        </div>
      </div>
    </div>
  );
}
