import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import Sidebar from "@/components/bars/dashboard-sidebar";
import TopBar from "@/components/bars/topBar";
import ProfileContent from "./ProfileContent";

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  
  if (error || !data?.user) {
    redirect("/login");
  }

  const fullName = data.user.user_metadata.full_name;
  const firstName = data.user.user_metadata.full_name?.split(' ')[0];
  const avatarUrl = data.user.user_metadata.avatar_url;

  return (
    <div className="fixed inset-0 min-h-screen w-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-2xl w-full">
        <ProfileContent userId={data.user.id} />
      </div>
    </div>
  );
}