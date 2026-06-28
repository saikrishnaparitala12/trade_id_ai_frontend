import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_public/r/$code")({
  beforeLoad: ({ params }) => {
    throw redirect({
      to: "/signup",
      search: { ref: params.code },
    });
  },
  component: () => null,
});