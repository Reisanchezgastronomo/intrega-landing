import { redirect } from "next/navigation";
// El alias de esta rama abre el demostrador matriz; la producción principal no se modifica.
export default function Home() {
  redirect("/venezuela-autentica.html");
}
