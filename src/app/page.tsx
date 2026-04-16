import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export default async function HomePage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const role = session.user.role;
  if (role === "ICR") redirect("/icr");
  if (role === "TEAM_MANAGER") redirect("/manager");
  if (role === "EXEC_MANAGER") redirect("/executive");
  if (role === "UNIVERSITY_COUNTERPART") redirect("/university");

  redirect("/login");
}
