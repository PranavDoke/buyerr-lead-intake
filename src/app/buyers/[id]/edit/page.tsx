import { getServerSession } from 'next-auth';
import { authOptions } from '@/auth/next-auth';
import { PrismaClient } from '@prisma/client';
import { notFound, redirect } from 'next/navigation';
import BuyerForm from '@/components/BuyerForm';

const prisma = new PrismaClient();

export default async function BuyerEditPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions);
  const { id } = await Promise.resolve(params);
  
  if (!session?.user?.id) {
    redirect('/api/auth/signin');
  }

  const buyer = await prisma.buyer.findUnique({
    where: { id },
  });

  if (!buyer) {
    notFound();
  }

  // Check ownership
  if (buyer.ownerId !== session.user.id && session.user.role !== 'admin') {
    return (
      <div className="p-4 text-red-500">
        You don't have permission to edit this buyer lead.
      </div>
    );
  }

  // Convert buyer data to match form expectations
  const buyerForForm = {
    ...buyer,
    email: buyer.email ?? undefined,
    bhk: buyer.bhk ?? undefined,
    notes: buyer.notes ?? undefined,
    tags: buyer.tags ? buyer.tags.split(',').filter(Boolean) : [],
    budgetMin: buyer.budgetMin || undefined,
    budgetMax: buyer.budgetMax || undefined,
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Edit Buyer Lead</h1>
        <p className="text-gray-600">Editing lead for {buyer.fullName}</p>
      </div>
      <BuyerForm 
        session={session} 
        buyer={buyerForForm}
        onSuccess={() => {
          // Redirect to buyer view page after successful update
          window.location.href = `/buyers/${id}`;
        }}
      />
    </div>
  );
}