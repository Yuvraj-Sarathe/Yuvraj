import { useQuery } from '@tanstack/react-query';
import { collection, getDocs } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Link, Navigate } from 'react-router-dom';
import { FileText, ChevronRight, Loader2 } from 'lucide-react';

export function ClientPortal() {
  const user = auth.currentUser;

  const { data: forms, isLoading } = useQuery({
    queryKey: ['forms'],
    queryFn: async () => {
      const snapshot = await getDocs(collection(db, 'form_definitions'));
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
    },
    enabled: !!user,
  });

  if (!user) {
    return <Navigate to="/" replace />;
  }

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Available Forms</h2>
        <p className="text-gray-500 mt-1">Select a form to submit your printing requirements.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {forms?.map((form) => (
          <Link
            key={form.id}
            to={`/portal/form/${form.id}`}
            className="group bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all flex items-start gap-4"
          >
            <div className="bg-blue-50 p-3 rounded-lg group-hover:bg-blue-100 transition-colors">
              <FileText className="h-6 w-6 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors">
                {form.title}
              </h3>
              <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                {form.description || 'No description provided.'}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 text-gray-400 group-hover:text-blue-600 self-center" />
          </Link>
        ))}
        {forms?.length === 0 && (
          <div className="col-span-full text-center py-12 bg-gray-50 rounded-xl border border-dashed border-gray-300">
            <p className="text-gray-500">No forms available at the moment.</p>
          </div>
        )}
      </div>
    </div>
  );
}
