import { Link, Navigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { collection, getDocs } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { FileText, Users, Settings, Plus } from 'lucide-react';

export function AdminDashboard() {
  const user = auth.currentUser;
  const isAdmin = user?.email === 'yuvrajsarathe07@gmail.com';

  const { data: forms } = useQuery({
    queryKey: ['admin-forms'],
    queryFn: async () => {
      const snapshot = await getDocs(collection(db, 'form_definitions'));
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
    },
    enabled: isAdmin,
  });

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Admin Dashboard</h2>
          <p className="text-gray-500 mt-1">Manage forms, view submissions, and configure settings.</p>
        </div>
        <Link
          to="/admin/forms/new"
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create New Form
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Link to="/admin/submissions" className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all flex items-center gap-4">
          <div className="bg-green-100 p-4 rounded-full">
            <Users className="w-8 h-8 text-green-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Submissions</h3>
            <p className="text-sm text-gray-500">View and manage client requests</p>
          </div>
        </Link>
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm flex items-center gap-4 opacity-50 cursor-not-allowed">
          <div className="bg-purple-100 p-4 rounded-full">
            <Settings className="w-8 h-8 text-purple-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Settings</h3>
            <p className="text-sm text-gray-500">Configure system preferences</p>
          </div>
        </div>
      </div>

      <h3 className="text-xl font-bold text-gray-900 mb-4">Active Forms</h3>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Form Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {forms?.map((form) => (
              <tr key={form.id} className="hover:bg-gray-50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <FileText className="flex-shrink-0 h-5 w-5 text-gray-400 mr-3" />
                    <div className="text-sm font-medium text-gray-900">{form.title}</div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {new Date(form.createdAt).toLocaleDateString()}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                  <Link to={`/admin/forms/${form.id}`} className="text-blue-600 hover:text-blue-900">Edit</Link>
                </td>
              </tr>
            ))}
            {forms?.length === 0 && (
              <tr>
                <td colSpan={3} className="px-6 py-8 text-center text-gray-500 text-sm">
                  No forms created yet. Click "Create New Form" to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
