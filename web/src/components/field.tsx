import { useId } from "react";

// Ruled form field in the sheet style: label on top, ink underline, error below.
export function Field({
  label,
  hint,
  error,
  multiline,
  className = "",
  ...input
}: {
  label: string;
  hint?: string;
  error?: string;
  multiline?: boolean;
  className?: string;
} & React.InputHTMLAttributes<HTMLInputElement> &
  React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const control =
    "mt-1 block w-full border-b-2 border-ink bg-transparent px-1 text-[1.05rem] outline-none placeholder:text-ink-soft/70 focus:border-orange aria-[invalid=true]:border-gourmet";
  return (
    <div className={className}>
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {multiline ? (
        <textarea
          id={id}
          rows={2}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={`${control} resize-none py-1`}
          {...(input as React.TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={`${control} min-h-11`}
          {...(input as React.InputHTMLAttributes<HTMLInputElement>)}
        />
      )}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-[0.92rem] text-ink-soft">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-[0.95rem] text-gourmet">
          {error}
        </p>
      )}
    </div>
  );
}
