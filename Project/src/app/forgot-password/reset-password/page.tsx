"use client";

import { Button } from "@/components/buttons/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/cards/Card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/forms/Form";
import { Input } from "@/components/extra/Input";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { resetPasswordFunc } from "./action";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { createClient } from "@/utils/supabase/client";

const formSchema = z.object({
  password: z.string().min(6, "Wachtwoord moet minimaal 6 karakters bevatten"),
  passwordConfirm: z.string().min(6, "Wachtwoord moet minimaal 6 karakters bevatten"),
}).refine((data) => data.password === data.passwordConfirm, {
  message: "Wachtwoorden komen niet overeen",
  path: ["passwordConfirm"],
});

export default function ResetPassword() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  // Check for the code in URL and exchange it for a session
  useEffect(() => {
    const code = searchParams.get('code');
    
    if (code) {
      supabase.auth.exchangeCodeForSession(code).catch((error) => {
        console.error("Error exchanging code for session:", error);
        setServerError("Ongeldige of verlopen reset link. Vraag een nieuwe aan.");
      });
    } else {
      setServerError("Geen reset code gevonden. Vraag een nieuwe reset link aan.");
    }
  }, [searchParams]);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: "",
      passwordConfirm: "",
    },
  });

  const handleSubmit = async (data: z.infer<typeof formSchema>) => {
    setServerError(null);
    setIsLoading(true);

    try {
      const response = await resetPasswordFunc({
        password: data.password,
        passwordConfirm: data.passwordConfirm,
      });

      if (response.error) {
        setServerError(response.message);
      } else {
        router.push("/login");
      }
    } catch (error) {
      setServerError("Er is een onverwachte fout opgetreden. Probeer het opnieuw.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="flex justify-center items-center min-h-screen">
      <Card className="w-[380px] bg-[var(--color-1)] text-white">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Wachtwoord Reset</CardTitle>
          <CardDescription>
            Voer je nieuwe wachtwoord in om je wachtwoord bij te werken
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form
              onSubmit={form.handleSubmit(handleSubmit)}
              className="flex flex-col gap-4"
            >
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nieuw wachtwoord</FormLabel>
                    <FormControl>
                      <Input {...field} type="password" className="bg-[var(--color-1)] border-[var(--color-3)] border" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="passwordConfirm"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bevestig wachtwoord</FormLabel>
                    <FormControl>
                      <Input {...field} type="password" className="bg-[var(--color-1)] border-[var(--color-3)] border" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {serverError && (
                <p className="text-red-500 text-sm mt-2">{serverError}</p>
              )}
              <Button type="submit" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Even geduld...
                  </>
                ) : (
                  "Wachtwoord bijwerken"
                )}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </main>
  );
}
