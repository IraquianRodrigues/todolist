import AuthForm from '@/components/AuthForm';
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function LoginPage() {
  const user = await getCurrentUser();
  
  if (user) redirect('/');
 
  return (
    <main className="py-20">
      <AuthForm />
    </main>
  );
}
