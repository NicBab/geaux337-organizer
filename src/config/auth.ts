export const clerkConfigured = Boolean(
  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
);
export const apiUrl =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5001";
export const clientUrl =
  process.env.NEXT_PUBLIC_CLIENT_URL ?? "http://localhost:3001";
export const marketingUrl =
  process.env.NEXT_PUBLIC_MARKETING_URL ?? "http://localhost:3000";
export const organizerUrl =
  process.env.NEXT_PUBLIC_ORGANIZER_URL ?? "http://localhost:3002";
export const clerkAppearance = {
  variables: {
    colorPrimary: "hsl(var(--primary))",
    colorBackground: "hsl(var(--card))",
    colorText: "hsl(var(--foreground))",
    colorInputBackground: "hsl(var(--background))",
    colorInputText: "hsl(var(--foreground))",
    borderRadius: "0.75rem",
  },
  elements: {
    rootBox: { width: "100%" },
    cardBox: { width: "100%", maxWidth: "28rem" },
  },
};
