export const DEMO_DATA_ENABLED =
  import.meta.env.MODE !== "production" ||
  import.meta.env.VITE_DEMO_DATA === "1"
