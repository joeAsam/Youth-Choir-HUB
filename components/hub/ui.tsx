"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { initials, PART_LABEL } from "@/lib/format";
import type { VoicePart } from "@/lib/types";

/* Buttons ----------------------------------------------------------------- */

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "ghost" | "quiet" | "danger";
  size?: "sm" | "md";
  busy?: boolean;
};

export function Button({ variant = "primary", size = "md", busy, children, className = "", disabled, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      className={`hb hb--${variant} hb--${size} ${className}`}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...rest}
    >
      {busy && <span className="hb__spin" aria-hidden="true" />}
      {children}
    </button>
  );
}

/* Fields ------------------------------------------------------------------ */

type FieldShell = { label: string; hint?: string; error?: string };

function Shell({ id, label, hint, error, children }: FieldShell & { id: string; children: ReactNode }) {
  return (
    <div className="field" data-invalid={error ? "true" : undefined}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {children}
      {error ? (
        <p className="field__error" id={`${id}-msg`}>
          {error}
        </p>
      ) : hint ? (
        <p className="field__hint" id={`${id}-msg`}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Field({ label, hint, error, ...input }: FieldShell & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error}>
      <input id={id} className="field__input" aria-invalid={!!error || undefined} aria-describedby={hint || error ? `${id}-msg` : undefined} {...input} />
    </Shell>
  );
}

export function TextArea({ label, hint, error, ...input }: FieldShell & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error}>
      <textarea id={id} className="field__input field__input--area" aria-invalid={!!error || undefined} aria-describedby={hint || error ? `${id}-msg` : undefined} {...input} />
    </Shell>
  );
}

export function Select({ label, hint, error, children, ...input }: FieldShell & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <Shell id={id} label={label} hint={hint} error={error}>
      <select id={id} className="field__input field__input--select" aria-invalid={!!error || undefined} {...input}>
        {children}
      </select>
    </Shell>
  );
}

/** A row of mutually exclusive choices (RSVP, attendance status, voice part). */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
  size = "md",
  disabled,
}: {
  label: string;
  options: Array<{ value: T; label: string; tone?: string }>;
  value: T | null;
  onChange: (value: T) => void;
  size?: "sm" | "md";
  disabled?: boolean;
}) {
  return (
    <div className={`choice choice--${size}`} role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          data-tone={o.tone}
          className="choice__opt"
          disabled={disabled}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* People ------------------------------------------------------------------ */

export function Avatar({ name, part, size = 36 }: { name: string; part?: VoicePart | null; size?: number }) {
  return (
    <span className="avatar" data-part={part ?? undefined} style={{ width: size, height: size, fontSize: size * 0.34 }} aria-hidden="true">
      {initials(name)}
    </span>
  );
}

export function PartBadge({ part }: { part: VoicePart | null }) {
  if (!part) return <span className="muted">No part yet</span>;
  return (
    <span className="part" data-part={part}>
      {PART_LABEL[part]}
    </span>
  );
}

/* States ------------------------------------------------------------------ */

export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="empty">
      <p className="empty__title">{title}</p>
      {children && <p className="empty__body">{children}</p>}
      {action}
    </div>
  );
}

export function ErrorNote({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div className="errnote" role="alert">
      <p>{message}</p>
      {onRetry && (
        <Button variant="ghost" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}

export function Skeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="skeleton" aria-busy="true" aria-label="Loading">
      {Array.from({ length: lines }, (_, i) => (
        <i key={i} style={{ width: `${92 - i * 14}%` }} />
      ))}
    </div>
  );
}

/* Page header ------------------------------------------------------------- */

export function PageHead({ kicker, title, children, actions }: { kicker?: string; title: string; children?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="phead">
      <div className="phead__text">
        {kicker && <p className="phead__kicker">{kicker}</p>}
        <h1 className="phead__title">{title}</h1>
        {children && <p className="phead__lede">{children}</p>}
      </div>
      {actions && <div className="phead__actions">{actions}</div>}
    </header>
  );
}

/* Dialog ------------------------------------------------------------------ */

export function Dialog({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      className="dlg"
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      aria-labelledby="dlg-title"
    >
      <div className="dlg__card">
        <header className="dlg__head">
          <h2 id="dlg-title">{title}</h2>
          <button type="button" className="dlg__x" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        <div className="dlg__body">{children}</div>
        {footer && <footer className="dlg__foot">{footer}</footer>}
      </div>
    </dialog>
  );
}

/* Toasts ------------------------------------------------------------------ */

type Toast = { id: number; text: string; tone: "ok" | "error" };
const ToastContext = createContext<(text: string, tone?: Toast["tone"]) => void>(() => {});

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const push = useCallback((text: string, tone: Toast["tone"] = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, text, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);
  return (
    <ToastContext.Provider value={push}>
      {children}
      <div className="toasts" role="status" aria-live="polite">
        {toasts.map((t) => (
          <p key={t.id} className="toast" data-tone={t.tone}>
            {t.text}
          </p>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
