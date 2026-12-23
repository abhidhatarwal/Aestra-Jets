import { redirect } from "next/navigation";

export default function HowItWorksRedirect() {
  redirect("/about#how-it-works");
}
