"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/utils/supabase/server";

export type AuthResult = {
  error?: string;
};

export type SignupData = {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  passwordConfirm: string;
};

async function retry<T>(
  fn: () => Promise<T>,
  retries = 3,
  delay = 1000
): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (retries <= 0) throw error;
    await new Promise(resolve => setTimeout(resolve, delay));
    return retry(fn, retries - 1, delay * 2);
  }
}

export async function login(formData: FormData): Promise<AuthResult> {
  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: formData.get("email") as string,
    password: formData.get("password") as string,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  redirect("/");
  return {};
}

export async function signup({ email, password, firstName, lastName, passwordConfirm }: SignupData): Promise<AuthResult> {
  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        first_name: firstName,
        last_name: lastName,
        full_name: `${firstName} ${lastName}`,
      },
    },
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  redirect("/");
  return {};
}

export async function signout() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.log(error);
    redirect("/error");
  }

  redirect("/logout");
}

export async function signInWithGoogle(): Promise<AuthResult> {
  console.log('Starting Google sign-in process...');
  const supabase = await createClient();
  console.log('Supabase client created');
  
  try {
    console.log('Attempting OAuth sign-in with Google...');
    
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
        queryParams: {
          access_type: "offline",
          prompt: "consent",
        },
      },
    });

    if (error) {
      console.error('OAuth error:', error);
      console.error('Error details:', {
        message: error.message,
        status: error.status,
        name: error.name
      });
      
      return { error: error.message };
    }

    if (!data?.url) {
      console.error('No URL returned from OAuth provider');
      return { error: "Failed to get authentication URL" };
    }

    console.log('Redirecting to:', data.url.split('?')[0]);
    redirect(data.url);
    return {};
  } catch (err) {
    console.error('Unexpected error during Google sign-in:', err);
    if (err instanceof Error) {
      console.error('Error details:', {
        name: err.name,
        message: err.message,
        stack: err.stack
      });
    }

    return { 
      error: "An unexpected error occurred during sign in. Please try again."
    };
  }
}