import { useId } from "react"

type HoneypotFieldProps = {
  value: string
  onChange: (value: string) => void
  name?: string
}

export default function HoneypotField({
  value,
  onChange,
  name = "_aaujar_hp",
}: HoneypotFieldProps) {
  const id = useId()
  return (
    <span className="honeypot-field" aria-hidden="true">
      <label htmlFor={id}>Do not fill this field</label>
      <input
        id={id}
        name={name}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        data-lpignore="true"
        data-1p-ignore="true"
        data-form-type="other"
        aria-hidden="true"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </span>
  )
}
