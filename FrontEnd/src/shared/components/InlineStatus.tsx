type InlineStatusProps = {
  message: string
  status?: "success" | "error" | "busy"
}

export default function InlineStatus({
  message,
  status = "success",
}: InlineStatusProps) {
  if (!message) return null
  return (
    <p className={`inline-form-status ${status}`} role="status" aria-live="polite">
      {message}
    </p>
  )
}
