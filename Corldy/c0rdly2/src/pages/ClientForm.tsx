import React, { useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { doc, getDoc, collection, addDoc } from 'firebase/firestore';
import { db, auth } from '../firebase';
import Papa from 'papaparse';
import levenshtein from 'fast-levenshtein';
import { Upload, AlertCircle, CheckCircle2, Loader2, FileSpreadsheet } from 'lucide-react';

export function ClientForm() {
  const { formId } = useParams();
  const navigate = useNavigate();
  const user = auth.currentUser;
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<Record<string, any>>({});
  const [bulkData, setBulkData] = useState<any[]>([]);
  const [validationSummary, setValidationSummary] = useState<{ valid: number; invalid: number; errors: string[] } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mode, setMode] = useState<'manual' | 'bulk'>('manual');

  const { data: formDef, isLoading } = useQuery({
    queryKey: ['form', formId],
    queryFn: async () => {
      const snapshot = await getDoc(doc(db, 'form_definitions', formId!));
      return { id: snapshot.id, ...snapshot.data() } as any;
    },
    enabled: !!formId,
  });

  const { data: orgData } = useQuery({
    queryKey: ['org', user?.uid],
    queryFn: async () => {
      const snapshot = await getDoc(doc(db, 'organizations', user!.uid));
      return snapshot.data();
    },
    enabled: !!user,
  });

  const handleManualSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !orgData) return;

    setIsSubmitting(true);
    try {
      await addDoc(collection(db, 'submissions'), {
        formId,
        organizationId: user.uid,
        organizationName: orgData.name,
        data: formData,
        status: 'Received',
        createdAt: new Date().toISOString(),
      });
      alert('Submission successful!');
      navigate('/portal');
    } catch (err) {
      console.error(err);
      alert('Failed to submit.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !formDef) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsedData = results.data as Record<string, any>[];
        const formFields = formDef.fields.map((f: any) => f.name);
        
        const mappedData = parsedData.map(row => {
          const mappedRow: Record<string, any> = {};
          formFields.forEach((field: string) => {
            // Find best matching header
            let bestMatch = '';
            let minDistance = Infinity;
            
            Object.keys(row).forEach(header => {
              const distance = levenshtein.get(field.toLowerCase(), header.toLowerCase());
              if (distance < minDistance && distance <= 3) { // Threshold for fuzzy match
                minDistance = distance;
                bestMatch = header;
              }
            });

            if (bestMatch) {
              mappedRow[field] = row[bestMatch];
            } else {
              mappedRow[field] = ''; // Missing data
            }
          });
          return mappedRow;
        });

        // Validate
        let validCount = 0;
        let invalidCount = 0;
        const errors: string[] = [];

        mappedData.forEach((row, index) => {
          let isValid = true;
          formDef.fields.forEach((field: any) => {
            if (field.required && !row[field.name]) {
              isValid = false;
              if (errors.length < 5) {
                errors.push(`Row ${index + 1}: Missing required field "${field.name}"`);
              }
            }
          });
          if (isValid) validCount++;
          else invalidCount++;
        });

        setBulkData(mappedData);
        setValidationSummary({ valid: validCount, invalid: invalidCount, errors });
      }
    });
  };

  const handleBulkSubmit = async () => {
    if (!user || !orgData || bulkData.length === 0) return;
    
    setIsSubmitting(true);
    try {
      // In a real app, we might batch these or save as one large submission
      // For this spec, we'll save it as one submission with an array of data
      await addDoc(collection(db, 'submissions'), {
        formId,
        organizationId: user.uid,
        organizationName: orgData.name,
        data: { bulkEntries: bulkData },
        status: 'Received',
        createdAt: new Date().toISOString(),
      });
      alert('Bulk submission successful!');
      navigate('/portal');
    } catch (err) {
      console.error(err);
      alert('Failed to submit bulk data.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin text-blue-600" /></div>;
  if (!formDef) return <div>Form not found</div>;

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">{formDef.title}</h2>
        <p className="text-gray-500 mt-1">{formDef.description}</p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="flex border-b border-gray-200">
          <button
            className={`flex-1 py-4 text-sm font-medium text-center ${mode === 'manual' ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600' : 'text-gray-500 hover:bg-gray-50'}`}
            onClick={() => setMode('manual')}
          >
            Manual Entry
          </button>
          <button
            className={`flex-1 py-4 text-sm font-medium text-center flex justify-center items-center gap-2 ${mode === 'bulk' ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600' : 'text-gray-500 hover:bg-gray-50'}`}
            onClick={() => setMode('bulk')}
          >
            <FileSpreadsheet className="w-4 h-4" />
            Bulk CSV Upload
          </button>
        </div>

        <div className="p-6">
          {mode === 'manual' ? (
            <form onSubmit={handleManualSubmit} className="space-y-6">
              {formDef.fields.map((field: any) => (
                <div key={field.name}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {field.label} {field.required && <span className="text-red-500">*</span>}
                  </label>
                  {field.type === 'select' ? (
                    <select
                      required={field.required}
                      className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border"
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                    >
                      <option value="">Select an option</option>
                      {field.options?.map((opt: string) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : field.type === 'file' ? (
                    <input
                      type="file"
                      required={field.required}
                      className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          // In a real app, upload to Storage and save URL. Here we just save the name.
                          setFormData({ ...formData, [field.name]: file.name });
                        }
                      }}
                    />
                  ) : (
                    <input
                      type={field.type === 'number' ? 'number' : 'text'}
                      required={field.required}
                      className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm p-2 border"
                      onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
                    />
                  )}
                </div>
              ))}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Form'}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              <div 
                className="border-2 border-dashed border-gray-300 rounded-lg p-12 text-center hover:bg-gray-50 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="mx-auto h-12 w-12 text-gray-400" />
                <p className="mt-2 text-sm text-gray-600">Click to upload CSV or Excel file</p>
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                />
              </div>

              {validationSummary && (
                <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                  <h4 className="font-medium text-gray-900 mb-4">Validation Summary</h4>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="bg-green-50 p-3 rounded-md border border-green-100 flex items-center gap-2">
                      <CheckCircle2 className="text-green-600 w-5 h-5" />
                      <div>
                        <p className="text-sm text-green-800 font-medium">Valid Rows</p>
                        <p className="text-2xl font-bold text-green-700">{validationSummary.valid}</p>
                      </div>
                    </div>
                    <div className="bg-red-50 p-3 rounded-md border border-red-100 flex items-center gap-2">
                      <AlertCircle className="text-red-600 w-5 h-5" />
                      <div>
                        <p className="text-sm text-red-800 font-medium">Invalid Rows</p>
                        <p className="text-2xl font-bold text-red-700">{validationSummary.invalid}</p>
                      </div>
                    </div>
                  </div>
                  
                  {validationSummary.errors.length > 0 && (
                    <div className="mt-4">
                      <p className="text-sm font-medium text-red-800 mb-2">Sample Errors:</p>
                      <ul className="list-disc pl-5 text-sm text-red-600 space-y-1">
                        {validationSummary.errors.map((err, i) => (
                          <li key={i}>{err}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <button
                    onClick={handleBulkSubmit}
                    disabled={isSubmitting || validationSummary.valid === 0}
                    className="mt-6 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    {isSubmitting ? 'Submitting...' : `Submit ${validationSummary.valid} Valid Rows`}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
