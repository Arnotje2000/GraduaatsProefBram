"use client";

import Link from "next/link"
import Image from "next/image"
import { Label } from "@/components/extra/label"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/cards/card"
import { Input } from "@/components/extra/input"
import { login } from "@/lib/auth-actions"
import SignInWithGoogleButton from "./SignInWithGoogleButton"
import { useState } from "react"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

export function LoginForm() {
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const formData = new FormData(e.currentTarget);
      const result = await login(formData);
      
      if (result?.error) {
        setError(result.error);
      } else {
        router.push("/dashboard");
      }
    } catch (err) {
      setError("Er is een onverwachte fout opgetreden. Probeer het opnieuw.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="mx-auto w-full max-w-md bg-[var(--color-1)] text-white p-8">
      <CardContent>
        <div className="flex flex-col items-center mb-6">
          <div className="w-16 h-16 rounded-full border-2 border-[var(--color-2)] flex items-center justify-center mb-4">
            <Image
              src="/user-6764.svg"
              alt="User Icon"
              width={32}
              height={32}
              className="invert"
            />
          </div>
          <h1 className="text-xl font-medium">Welkom terug</h1>
          <p className="text-sm text-gray-400">Voer je gegevens in om in te loggen</p>
        </div>
        
        <div className="w-full mb-6">
          <SignInWithGoogleButton />
        </div>

        <div className="relative text-center mb-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[var(--color-3)]"></div>
          </div>
          <span className="relative px-4 bg-[var(--color-1)] text-sm text-gray-400">
            OF
          </span>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="Voer je e-mailadres in..."
                className="bg-[var(--color-1)] border-[var(--color-3)] border w-full"
                required
              />
            </div>
            <div>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="••••••••"
                className="bg-[var(--color-1)] border-[var(--color-3)] border w-full"
                required
              />
              <Link href="/forgot-password" className="ml-auto inline-block text-sm underline">
                Wachtwoord vergeten?
              </Link>
            </div>
            {error && (
              <p className="text-red-500 text-sm">{error}</p>
            )}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[var(--color-1)] border border-[var(--color-3)] text-white py-2 rounded-md hover:bg-[var(--color-2)] transition-colors disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
                  Even geduld...
                </>
              ) : (
                "Inloggen"
              )}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center text-sm text-gray-400">
          Nog geen account?{" "}
          <Link href="/signup" className="text-white hover:underline">
            Registreren
          </Link>
        </div>
      </CardContent>
    </Card>
  )
}
