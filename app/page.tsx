import { redirect } from "next/navigation";

// Web-app baseline: the product IS the admin. The front door sends every
// visitor straight to the login gate (proxy.ts bounces authed users to /admin).
export default function Home() {
  redirect("/admin/login");
}
