import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Create Account",
  description: "Register as a private aviation operator or verified pilot/cabin crew member.",
};

export default function RegisterLayout({ children }: { children: React.ReactNode }) {
  return children;
}
