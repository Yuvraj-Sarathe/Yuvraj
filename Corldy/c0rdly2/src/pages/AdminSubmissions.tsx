import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Navigate } from 'react-router-dom';
import { Download, Filter, Search, Loader2 } from 'lucide-react';
import Papa from 'papaparse';

export function AdminSubmissions() {
  const user = auth.currentUser;
  const isAdmin = user?.email === 'yuvrajsarathe07@gmail.com';

  const [statusFilter, setStatusFilter] = useState('All');
  const [orgFilter, setOrgFilter] = useState('');
  const [formFilter, setFormFilter] = useState('All');
  const [classFilter, setClassFilter] = useState('');
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const { data: forms } = useQuery({
    queryKey: ['admin-forms-list'],
    queryFn: async () => {
      const snapshot = await getDocs(collection(db, 'form_definitions'));
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
    },
    enabled: isAdmin,
  });

  const { data: submissions, isLoading, refetch } = useQuery({
    queryKey: ['admin-submissions'],
    queryFn: async () => {
      const snapshot = await getDocs(collection(db, 'submissions'));
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
    },
    enabled: isAdmin,
  });

  if (!isAdmin) return <Navigate to="/" replace />;

  const handleStatusChange = async (id: string, newStatus: string) => {
    setUpdatingId(id);
    try {
      await updateDoc(doc(db, 'submissions', id), { status: newStatus });
      // Simulate sending email notification
      console.log(`Email notification triggered for submission ${id} - Status: ${newStatus}`);
      await refetch();
    } catch (err) {
      console.error(err);
      alert('Failed to update status');
    } finally {
      setUpdatingId(null);
    }
  };

  const exportToCSV = () => {
    if (!filteredSubmissions) return;

    const exportData = filteredSubmissions.flatMap(sub => {
      const formTitle = forms?.find(f => f.id === sub.formId)?.title || 'Unknown Form';
      // Handle bulk vs manual
      if (sub.data.bulkEntries) {
        return sub.data.bulkEntries.map((entry: any) => ({
          SubmissionID: sub.id,
          Organization: sub.organizationName,
          Form: formTitle,
          Status: sub.status,
          Date: new Date(sub.createdAt).toLocaleDateString(),
          ...entry
        }));
      } else {
        return [{
          SubmissionID: sub.id,
          Organization: sub.organizationName,
          Form: formTitle,
          Status: sub.status,
          Date: new Date(sub.createdAt).toLocaleDateString(),
          ...sub.data
        }];
      }
    });

    const csv = Papa.unparse(exportData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `submissions_export_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredSubmissions = submissions?.filter(sub => {
    if (statusFilter !== 'All' && sub.status !== statusFilter) return false;
    if (formFilter !== 'All' && sub.formId !== formFilter) return false;
    if (orgFilter && !sub.organizationName.toLowerCase().includes(orgFilter.toLowerCase())) return false;
    
    if (classFilter) {
      // Check if any entry has a class matching the filter
      const searchClass = classFilter.toLowerCase();
      if (sub.data.bulkEntries) {
        const hasClass = sub.data.bulkEntries.some((entry: any) => 
          Object.entries(entry).some(([k, v]) => 
            k.toLowerCase().includes('class') && String(v).toLowerCase().includes(searchClass)
          )
        );
        if (!hasClass) return false;
      } else {
        const hasClass = Object.entries(sub.data).some(([k, v]) => 
          k.toLowerCase().includes('class') && String(v).toLowerCase().includes(searchClass)
        );
        if (!hasClass) return false;
      }
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Submissions</h2>
          <p className="text-gray-500 mt-1">Manage and export client requests.</p>
        </div>
        <button
          onClick={exportToCSV}
          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium text-sm"
        >
          <Download className="w-4 h-4" />
          Export to CSV
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Filter by Organization..."
            value={orgFilter}
            onChange={(e) => setOrgFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
          />
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Filter by Class..."
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm"
          />
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <select
            value={formFilter}
            onChange={(e) => setFormFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm appearance-none"
          >
            <option value="All">All Form Types</option>
            {forms?.map(f => (
              <option key={f.id} value={f.id}>{f.title}</option>
            ))}
          </select>
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 text-sm appearance-none"
          >
            <option value="All">All Statuses</option>
            <option value="Received">Received</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center p-12"><Loader2 className="animate-spin text-blue-600 w-8 h-8" /></div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Organization</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Form</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Records</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredSubmissions?.map((sub) => (
                  <tr key={sub.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">{sub.organizationName}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{forms?.find(f => f.id === sub.formId)?.title || 'Unknown Form'}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {new Date(sub.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {sub.data.bulkEntries ? 'Bulk Upload' : 'Manual Entry'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {sub.data.bulkEntries ? sub.data.bulkEntries.length : 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={sub.status}
                        onChange={(e) => handleStatusChange(sub.id, e.target.value)}
                        disabled={updatingId === sub.id}
                        className={`text-sm rounded-full px-3 py-1 font-medium border-0 cursor-pointer focus:ring-2 focus:ring-offset-1 ${
                          sub.status === 'Done' ? 'bg-green-100 text-green-800 focus:ring-green-500' :
                          sub.status === 'In Progress' ? 'bg-yellow-100 text-yellow-800 focus:ring-yellow-500' :
                          'bg-blue-100 text-blue-800 focus:ring-blue-500'
                        }`}
                      >
                        <option value="Received">Received</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Done">Done</option>
                      </select>
                    </td>
                  </tr>
                ))}
                {filteredSubmissions?.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-8 text-center text-gray-500 text-sm">
                      No submissions found matching the criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
