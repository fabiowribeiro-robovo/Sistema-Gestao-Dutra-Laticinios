import { createFileRoute, redirect } from "@tanstack/react-router";

// The app has no public home: / forwards to the dashboard, whose layout asks for sign-in.
export const Route = createFileRoute("/")({
  beforeLoad: () => {
    throw redirect({ to: "/dashboard" });
  },
});
