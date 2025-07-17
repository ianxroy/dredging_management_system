

import { Logo } from '@/components/logo';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { LguRegisterForm } from './_components/lgu-register-form';
import { FacilitatorRegisterForm } from './_components/facilitator-register-form';
import { AdminRegisterForm } from './_components/admin-register-form';

export default function RegisterPage() {
  return (
    <div className="flex items-center justify-center min-h-screen bg-background py-12">
      <Tabs defaultValue="lgu" className="w-full max-w-lg">
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
                <Logo />
            </div>
            <CardTitle className="font-headline text-2xl">Create an Account</CardTitle>
            <CardDescription>Select your role to begin registration.</CardDescription>
          </CardHeader>
          <CardContent>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="lgu">LGU Representative</TabsTrigger>
                <TabsTrigger value="facilitator">Facilitator</TabsTrigger>
                <TabsTrigger value="admin">Admin</TabsTrigger>
              </TabsList>
              <TabsContent value="lgu" className="pt-6">
                <LguRegisterForm />
              </TabsContent>
              <TabsContent value="facilitator" className="pt-6">
                <FacilitatorRegisterForm />
              </TabsContent>
              <TabsContent value="admin" className="pt-6">
                <AdminRegisterForm />
              </TabsContent>
          </CardContent>
        </Card>
      </Tabs>
    </div>
  );
}
