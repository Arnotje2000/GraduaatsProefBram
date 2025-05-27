import { Card, CardContent, CardHeader, CardTitle } from "@/components/cards/card";
import { Mail } from "lucide-react";

export default function RegistrationConfirmation() {
  return (
    <main className="flex justify-center items-center min-h-screen">
      <Card className="w-[540px] text-center">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">E-mail ontvangen</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-center mb-6">
            <Mail className="h-16 w-16 text-blue-500" />
          </div>
          <p className="text-gray-600 mb-4">
            We hebben een wachtwoord reset link verzonden naar je e-mailadres. 
            Klik op de link in de e-mail om je wachtwoord te resetten.            
          </p>
          <p className="text-sm text-gray-500">
            Als je de e-mail niet ontvangt, controleer dan je spam folder.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
