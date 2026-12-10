'use client';

import { CheckIcon, CopyIcon, DownloadIcon } from 'lucide-react';
import { type ReactNode, useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

interface TextFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChange?: (value: string) => void;
  readonly rows?: number;
  readonly placeholder?: string;
  readonly readOnly?: boolean;
  readonly hint?: string;
  readonly testId?: string;
  readonly dir?: 'auto' | 'ltr' | 'rtl';
  readonly className?: string;
}

/** Labelled textarea used by every tool. */
export function TextField({
  label,
  value,
  onChange,
  rows = 8,
  placeholder,
  readOnly,
  hint,
  testId,
  dir = 'auto',
  className,
}: TextFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  return (
    <div className={cn('grid gap-1.5', className)}>
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        value={value}
        rows={rows}
        dir={dir}
        placeholder={placeholder}
        readOnly={readOnly}
        spellCheck={!readOnly}
        aria-describedby={hint ? hintId : undefined}
        data-testid={testId}
        onChange={(e) => onChange?.(e.target.value)}
        className="min-h-32 font-[inherit]"
      />
      {hint && (
        <p id={hintId} className="text-xs text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  );
}

interface CheckProps {
  readonly label: string;
  readonly checked: boolean;
  readonly onChange: (checked: boolean) => void;
}

export function Check({ label, checked, onChange }: CheckProps) {
  const id = useId();
  return (
    <div className="flex items-center gap-2">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-4 accent-primary"
      />
      <Label htmlFor={id} className="font-normal">
        {label}
      </Label>
    </div>
  );
}

interface SelectFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly options: readonly { readonly value: string; readonly label: string }[];
}

export function SelectField({ label, value, onChange, options }: SelectFieldProps) {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full min-w-0 rounded-md border border-input bg-background px-2.5 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

interface InputFieldProps {
  readonly label: string;
  readonly value: string;
  readonly onChange: (value: string) => void;
  readonly type?: 'text' | 'number';
  readonly min?: number;
  readonly max?: number;
  readonly placeholder?: string;
}

export function InputField({
  label,
  value,
  onChange,
  type = 'text',
  min,
  max,
  placeholder,
}: InputFieldProps) {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <input
        id={id}
        type={type}
        value={value}
        min={min}
        max={max}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full min-w-0 rounded-md border border-input bg-transparent px-2.5 text-sm shadow-xs outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
      />
    </div>
  );
}

export function CopyButton({ text, label = 'Copy' }: { readonly text: string; readonly label?: string }) {
  const [done, setDone] = useState(false);
  return (
    <Button
      variant="outline"
      size="sm"
      disabled={!text}
      onClick={() => {
        void navigator.clipboard?.writeText(text).then(() => {
          setDone(true);
          setTimeout(() => setDone(false), 1500);
        });
      }}
    >
      {done ? <CheckIcon aria-hidden="true" /> : <CopyIcon aria-hidden="true" />}
      {done ? 'Copied' : label}
    </Button>
  );
}

export function downloadText(text: string, filename: string, type = 'text/plain;charset=utf-8'): void {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function DownloadButton({
  text,
  filename,
  label = 'Download .txt',
  type,
}: {
  readonly text: string;
  readonly filename: string;
  readonly label?: string;
  readonly type?: string;
}) {
  return (
    <Button variant="outline" size="sm" disabled={!text} onClick={() => downloadText(text, filename, type)}>
      <DownloadIcon aria-hidden="true" />
      {label}
    </Button>
  );
}

export function Actions({ children }: { readonly children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-2">{children}</div>;
}

export interface Stat {
  readonly label: string;
  readonly value: string | number;
}

export function StatGrid({ stats, testId }: { readonly stats: readonly Stat[]; readonly testId?: string }) {
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" data-testid={testId}>
      {stats.map((s) => (
        <div key={s.label} className="rounded-lg border bg-background p-3">
          <dt className="text-xs text-muted-foreground">{s.label}</dt>
          <dd className="mt-1 text-xl font-semibold tabular-nums">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Output panel: read-only result with copy and download. */
export function Output({
  label,
  text,
  filename,
  testId,
  rows = 8,
}: {
  readonly label: string;
  readonly text: string;
  readonly filename: string;
  readonly testId?: string;
  readonly rows?: number;
}) {
  return (
    <div className="grid gap-2">
      <TextField label={label} value={text} readOnly rows={rows} testId={testId} />
      <Actions>
        <CopyButton text={text} />
        <DownloadButton text={text} filename={filename} />
      </Actions>
    </div>
  );
}
