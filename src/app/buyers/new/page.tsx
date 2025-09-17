import { getServerSession } from 'next-auth';
import { authOptions } from '@/auth/next-auth';
import BuyerForm from '@/components/BuyerForm';

export default async function NewBuyerPage() {
  const session = await getServerSession(authOptions);
  return <BuyerForm session={session} />;
}
