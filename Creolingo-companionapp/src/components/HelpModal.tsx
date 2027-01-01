import { X } from 'lucide-react';

interface HelpModalProps {
  onClose: () => void;
}

export function HelpModal({ onClose }: HelpModalProps) {
  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <h2 id="help-modal-title" className="modal-title">
            Promemoria Creolingo
          </h2>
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
          <div className="help-step">
            <span className="help-num">QR</span>
            <div className="help-content">
              <h4>Stanza condivisa e Capotribù</h4>
              <p>
                Scansionate il QR code per entrare col vostro nickname. Il primo che entra diventa il <strong>Capotribù</strong>, sceglie le parole di base e avvia la partita. Se perde la connessione, il ruolo passa automaticamente al giocatore successivo!
              </p>
            </div>
          </div>

          <div className="help-step">
            <span className="help-num">0</span>
            <div className="help-content">
              <h4>Generazione 0 · Le fondamenta</h4>
              <p>
                Create insieme <strong>18 parole di base</strong> osservando le carte rupestri. Quattro sono obbligatorie: <strong>Sì, No, Io, Sapere</strong>.
              </p>
            </div>
          </div>

          <div className="help-step">
            <span className="help-num">1</span>
            <div className="help-content">
              <h4>Mentore e Studenti</h4>
              <p>
                A turno il Mentore pesca un concetto segreto, gli dà una nuova pronuncia e lo spiega usando <strong>solo la lingua inventata</strong> e i gesti.
              </p>
            </div>
          </div>

          <div className="help-step">
            <span className="help-num">2</span>
            <div className="help-content">
              <h4>Ogni parola resta nel dizionario</h4>
              <p>
                Che sia indovinata o meno, aggiungete ogni nuova parola: l’app la mantiene in ordine alfabetico per ritrovarla subito nei turni successivi.
              </p>
            </div>
          </div>

          <div className="help-step">
            <span className="help-num">3</span>
            <div className="help-content">
              <h4>Vittoria</h4>
              <p>
                In modalità <strong>Base</strong> si gioca fino alla <strong>Gen 3</strong>; in modalità <strong>Esperto</strong> si arriva fino alla <strong>Gen 5</strong>.
              </p>
            </div>
          </div>

          <div className="shortcut-row">
            <span>
              <kbd>N</kbd> nuova parola
            </span>
            <span>
              <kbd>/</kbd> cerca
            </span>
            <span>
              <kbd>Esc</kbd> chiudi finestra
            </span>
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-primary btn-sm" onClick={onClose}>
            Tutto chiaro
          </button>
        </div>
      </div>
    </div>
  );
}
