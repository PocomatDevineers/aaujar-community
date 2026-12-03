export default function PageLoader() {
  return (
    <div
      role="status"
      aria-live="polite"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        background: "var(--ivory)",
        color: "var(--charcoal)",
      }}
    >
      <span
        style={{
          width: 28,
          height: 28,
          borderRadius: "50%",
          border: "2px solid var(--champagne)",
          borderTopColor: "var(--muted-brown)",
          animation: "aaujar-spin 0.8s linear infinite",
        }}
      />
      <p
        style={{
          fontFamily: "'DM Sans', sans-serif",
          fontSize: "0.7rem",
          letterSpacing: "0.2em",
        }}
      >
        LOADING
      </p>
    </div>
  )
}
