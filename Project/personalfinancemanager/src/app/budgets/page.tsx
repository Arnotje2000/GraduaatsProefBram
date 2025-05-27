import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import Sidebar from "@/components/bars/dashboard-sidebar";
import TopBar from "@/components/bars/topBar";
import BudgetList from "@/app/budgets/BudgetList";
import { getBudgetsForUser } from "@/app/budgets/action";

export default async function BudgetsPage() {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData?.user) {
    redirect("/login");
  }

  console.log('User authenticated:', userData.user.id);

  const fullName = userData.user.user_metadata.full_name;
  const firstName = userData.user.user_metadata.full_name?.split(' ')[0];
  const avatarUrl = userData.user.user_metadata.avatar_url;

  console.log('Fetching budgets for user...');
  const budgets = await getBudgetsForUser();
  console.log('Budgets loaded:', budgets);

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar avatarUrl={avatarUrl} fullName={fullName} activePage="budgets" />
      <div className="ml-64 flex-1">
        <TopBar firstName={firstName} currentPage="budgets"/>
        
        {/* Budgets Section */}
        <div>         
          <BudgetList budgets={budgets} />
        </div>
      </div>
    </div>
  );
}
