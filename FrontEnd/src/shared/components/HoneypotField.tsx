import { useId } from "react"

type HoneypotFieldProps = {
  value: string
  onChange: (value: string) => void
  name?: string
}

export default function HoneypotField({
  value,
  onChange,
  name = "website",
}: HoneypotFieldProps) {
  const id = useId()
  return (
    <span className="honeypot-field" aria-hidden="true">
      <label htmlFor={id}>Website</label>
      <input
        id={id}
        name={name}
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </span>
  )
}
