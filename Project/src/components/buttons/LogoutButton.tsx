"use client";

import { Button } from "@/components/buttons/Button";
import { logout } from "@/app/dashboard/action";

export default function LogoutButton() {
  return <Button onClick={() => logout()}>Afmelden</Button>;
}
