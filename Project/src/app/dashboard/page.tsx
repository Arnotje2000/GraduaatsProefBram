import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import Sidebar from "@/components/bars/DashboardSidebar";
import TopBar from "@/components/bars/TopBar";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data?.user) {
    redirect("/login");
  }

  const fullName = data.user.user_metadata.full_name;
  const firstName = data.user.user_metadata.full_name?.split(' ')[0];
  const avatarUrl = data.user.user_metadata.avatar_url;

  return (
    <div className="flex h-screen ">
      <Sidebar avatarUrl={avatarUrl} fullName={fullName} activePage="dashboard" /> {/* Pass activePage prop */}
      <div className="ml-64 flex-1 bg-gray-50">
        <TopBar firstName={firstName} currentPage="dashboard"/>
        <div className="pt-10 w-full space-y-2 font-medium border-t border-gray-200"></div>
          <div className="grid grid-cols-3 gap-4 px-5">
            <div className="bg-white p-4 rounded shadow mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Total Balance</h2>
            <p className="text-2xl">$240,399</p>
          </div>
          <div className="bg-white p-4 rounded shadow mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Goals</h2>
            <p className="text-2xl">$20,000</p>
          </div>
          <div className="bg-white p-4 rounded shadow mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Upcoming Bills</h2>
            <p className="text-lg">Figma - $150</p>
          </div>
        </div>       
      </div>
    </div>
  );
}
