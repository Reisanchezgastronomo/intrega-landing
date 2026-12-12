import { redirect } from "next/navigation";

// INTEGRA ya tiene una portada editorial aprobada, servida como documento estático.
export default function Home() {
  redirect("/integra.html");
}
