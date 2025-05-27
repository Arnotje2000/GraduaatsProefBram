import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import Sidebar from "@/components/bars/dashboard-sidebar";
import TopBar from "@/components/bars/topBar";
import WalletContent from "@/app/wallet/WalletContent";
import { getAccountsWithTransactions } from "@/API/WalletPage";

export default async function WalletPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) {
    redirect("/login");
  }

  const fullName = data.user.user_metadata.full_name;
  const firstName = data.user.user_metadata.full_name?.split(' ')[0];
  const avatarUrl = data.user.user_metadata.avatar_url;

  const accounts = await getAccountsWithTransactions(data.user.id);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar avatarUrl={avatarUrl} fullName={fullName} activePage="wallet" />
      <div className="ml-64 flex-1 flex flex-col overflow-hidden">
        <TopBar firstName={firstName} currentPage="wallet"/>
        <div className="flex-1 overflow-hidden">
          <WalletContent accounts={accounts} />
        </div>
      </div>
    </div>
  );
}