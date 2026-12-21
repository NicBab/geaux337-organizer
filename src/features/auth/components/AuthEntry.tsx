import { redirect } from "next/navigation";
import { clientUrl } from "@/config/auth";

export function AuthEntry({ mode }: { mode: "login" | "register" }) {
  return redirect(clientUrl + (mode === "register" ? "/profile" : "/login"));
}
