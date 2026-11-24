import type { ComponentProps } from 'react'

type ButtonVariant = 'primary' | 'secondary' | 'danger'

interface ButtonProps extends ComponentProps<'button'> {
  variant?: ButtonVariant
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-[#21563e] text-white hover:bg-[#19422f]',
  secondary: 'border border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-50',
  danger: 'bg-[#873d34] text-white hover:bg-[#6e2f28]',
}

export function Input({ className = '', ...props }: ComponentProps<'input'>) {
  return (
    <input
      data-slot="input"
      className={`mt-1 block h-9 w-full rounded-md border border-neutral-300 bg-white px-3 text-sm font-normal shadow-sm focus-visible:outline-2 focus-visible:outline-[#21563e] ${className}`}
      {...props}
    />
  )
}

export function Textarea({ className = '', ...props }: ComponentProps<'textarea'>) {
  return (
    <textarea
      data-slot="textarea"
      className={`mt-1 block w-full rounded-md border border-neutral-300 bg-white p-2.5 text-sm font-normal shadow-sm focus-visible:outline-2 focus-visible:outline-[#21563e] ${className}`}
      {...props}
    />
  )
}

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  return (
    <button
      data-slot="button"
      className={`inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium transition disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${className}`}
      {...props}
    />
  )
}

interface SwitchFieldProps {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}

export function SwitchField({ label, checked, onChange, disabled }: SwitchFieldProps) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-neutral-800">
      <input
        type="checkbox"
        role="switch"
        aria-checked={checked}
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 accent-[#21563e]"
      />
      <span>{label}</span>
    </label>
  )
}
