import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import ProfileContent from "./components/ProfileContent";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  
  if (error || !data?.user) {
    redirect("/login");
  }

  return (
    <div className="fixed inset-0 min-h-screen w-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-2xl w-full">
        <ProfileContent userId={data.user.id} />
      </div>
    </div>
  );
}