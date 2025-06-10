import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import Sidebar from "@/components/bars/dashboard-sidebar";
import TopBar from "@/components/bars/topBar";
import TransactionList from "@/app/transactions/components/TransactionList";
import { getTransactionsForUser } from "@/app/transactions/action";

export default async function TransactionsPage() {
  const supabase = await createClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData?.user) {
    redirect("/login");
  }

  const fullName = userData.user.user_metadata.full_name;
  const firstName = userData.user.user_metadata.full_name?.split(' ')[0];
  const avatarUrl = userData.user.user_metadata.avatar_url;

  const transactions = await getTransactionsForUser();

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar avatarUrl={avatarUrl} fullName={fullName} activePage="transactions" />
      <div className="ml-64 flex-1">
        <TopBar firstName={firstName} currentPage="transactions"/>
        
        {/* Transactions Section */}
        <div>         
          <TransactionList transactions={transactions} />
        </div>
      </div>
    </div>
  );
}