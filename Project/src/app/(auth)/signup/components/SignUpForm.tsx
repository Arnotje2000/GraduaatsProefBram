"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/cards/card";
import { Input } from "@/components/extra/input";
import { Label } from "@/components/extra/label";
import { signup } from "@/lib/auth-actions";
import { passwordMatchSchema } from "@/validation/passwordMatchSchema";

export function SignUpForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget as HTMLFormElement);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const firstName = formData.get("first-name") as string;
    const lastName = formData.get("last-name") as string;
    const passwordConfirm = formData.get("passwordConfirm") as string;

    const { error } = await signup({ email, password, firstName, lastName, passwordConfirm });
    if (!error) {
      setMessage("Controleer je e-mail om je account te verifiëren.");
      setErrorMessage(null);
    } else {
      setMessage(null);
      setErrorMessage(error);
    }
  };

  return (
    <Card className="mx-auto max-w-sm bg-[var(--color-1)] text-white p-8">
      <CardContent>
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 rounded-full border-2 border-[var(--color-2)] flex items-center justify-center mb-4">
            <Image
              src="/user-6764.svg"
              alt="Gebruiker Icoon"
              width={32}
              height={32}
              className="invert"
            />
          </div>
          <CardTitle className="text-xl font-medium">Registreren</CardTitle>
          <CardDescription className="text-sm text-gray-400">
            Vul je gegevens in om een account aan te maken
          </CardDescription>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="first-name" className="text-white">Voornaam</Label>
                <Input
                  name="first-name"
                  id="first-name"
                  placeholder="Max"
                  required
                  className="bg-[var(--color-1)] border-[var(--color-3)] border"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="last-name" className="text-white">Achternaam</Label>
                <Input
                  name="last-name"
                  id="last-name"
                  placeholder="Robinson"
                  required
                  className="bg-[var(--color-1)] border-[var(--color-3)] border"
                />
              </div>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-white">E-mailadres</Label>
              <Input
                name="email"
                id="email"
                type="email"
                placeholder="m@voorbeeld.com"
                required
                className="bg-[var(--color-1)] border-[var(--color-3)] border"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="password" className="text-white">Wachtwoord</Label>
              <Input 
                name="password" 
                id="password" 
                type="password" 
                required
                className="bg-[var(--color-1)] border-[var(--color-3)] border"
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="passwordConfirm" className="text-white">Bevestig wachtwoord</Label>
              <Input 
                name="passwordConfirm" 
                id="passwordConfirm" 
                type="password" 
                required
                className="bg-[var(--color-1)] border-[var(--color-3)] border"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-[var(--color-1)] border border-[var(--color-3)] text-white py-2 rounded-md hover:bg-[var(--color-2)] transition-colors"
            >
              Account aanmaken
            </button>
          </div>
        </form>
        {message && <p className="mt-4 text-center text-sm text-green-600">Controleer je e-mail om je account te verifiëren.</p>}
        {errorMessage && <p className="mt-4 text-center text-sm text-red-600">{errorMessage}</p>}
        <div className="mt-6 text-center text-sm text-gray-400">
          Heb je al een account?{" "}
          <Link href="/login" className="text-white hover:underline">
            Inloggen
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
