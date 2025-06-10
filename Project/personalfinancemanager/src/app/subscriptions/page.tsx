import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import Sidebar from "@/components/bars/dashboard-sidebar";
import TopBar from "@/components/bars/topBar";
import SubscriptionList from "./components/SubscriptionList";
import { getSubscriptionsForUser } from "./action";

export default async function SubscriptionsPage() {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData?.user) {
    redirect("/login");
  }

  const fullName = userData.user.user_metadata.full_name;
  const firstName = userData.user.user_metadata.full_name?.split(' ')[0];
  const avatarUrl = userData.user.user_metadata.avatar_url;

  const subscriptions = await getSubscriptionsForUser();

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar avatarUrl={avatarUrl} fullName={fullName} activePage="subscriptions" />
      <div className="ml-64 flex-1">
        <TopBar firstName={firstName} currentPage="subscriptions"/>
        
        {/* Subscriptions Section */}
        <div>         
          <SubscriptionList subscriptions={subscriptions} />
        </div>
      </div>
    </div>
  );
} 