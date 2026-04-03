import { useState, useEffect } from 'react';
import { useParams, useNavigate, Navigate } from 'react-router-dom';
import { doc, getDoc, setDoc, addDoc, collection } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Plus, Trash2, Save, Eye, EyeOff } from 'lucide-react';

export function AdminFormBuilder() {
  const { formId } = useParams();
  const navigate = useNavigate();
  const user = auth.currentUser;
  const isAdmin = user?.email === 'yuvrajsarathe07@gmail.com';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [fields, setFields] = useState<any[]>([]);
  const [isPreview, setIsPreview] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (formId && formId !== 'new') {
      getDoc(doc(db, 'form_definitions', formId)).then(snap => {
        if (snap.exists()) {
          const data = snap.data();
          setTitle(data.title);
          setDescription(data.description || '');
          setFields(data.fields || []);
        }
      });
    }
  }, [formId]);

  if (!isAdmin) return <Navigate to="/" replace />;

  const addField = () => {
    setFields([...fields, { name: `field_${Date.now()}`, label: 'New Field', type: 'text', required: false }]);
  };

  const updateField = (index: number, key: string, value: any) => {
    const newFields = [...fields];
    newFields[index][key] = value;
    setFields(newFields);
  };

  const removeField = (index: number) => {
    setFields(fields.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    if (!title) return alert('Title is required');
    setIsSaving(true);
    try {
      const formData = {
        title,
        description,
        fields,
        createdAt: new Date().toISOString(),
      };

      if (formId && formId !== 'new') {
        await setDoc(doc(db, 'form_definitions', formId), formData, { merge: true });
      } else {
        await addDoc(collection(db, 'form_definitions'), formData);
      }
      navigate('/admin');
    } catch (err) {
      console.error(err);
      alert('Failed to save form');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-2xl font-bold text-gray-900">{formId === 'new' ? 'Create Form' : 'Edit Form'}</h2>
        <div className="flex gap-4">
          <button
            onClick={() => setIsPreview(!isPreview)}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50"
          >
            {isPreview ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {isPreview ? 'Edit Mode' : 'Preview'}
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {isSaving ? 'Saving...' : 'Save Form'}
          </button>
        </div>
      </div>

      {isPreview ? (
        <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-2xl font-bold mb-2">{title || 'Untitled Form'}</h3>
          <p className="text-gray-500 mb-8">{description}</p>
          <div className="space-y-6">
            {fields.map((field, i) => (
              <div key={i}>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {field.label} {field.required && <span className="text-red-500">*</span>}
                </label>
                {field.type === 'select' ? (
                  <select className="block w-full border-gray-300 rounded-md shadow-sm p-2 border">
                    <option>Select...</option>
                    {field.options?.map((opt: string) => <option key={opt}>{opt}</option>)}
                  </select>
                ) : (
                  <input type={field.type} className="block w-full border-gray-300 rounded-md shadow-sm p-2 border" />
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Form Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="block w-full border-gray-300 rounded-md shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g. Student ID Card Request"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="block w-full border-gray-300 rounded-md shadow-sm p-2 border focus:ring-blue-500 focus:border-blue-500"
                rows={3}
              />
            </div>
          </div>

          <div className="space-y-4">
            {fields.map((field, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 flex gap-4 items-start">
                <div className="flex-1 space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Field Label</label>
                      <input
                        type="text"
                        value={field.label}
                        onChange={(e) => updateField(index, 'label', e.target.value)}
                        className="block w-full border-gray-300 rounded-md shadow-sm p-2 border text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Data Key (for CSV mapping)</label>
                      <input
                        type="text"
                        value={field.name}
                        onChange={(e) => updateField(index, 'name', e.target.value)}
                        className="block w-full border-gray-300 rounded-md shadow-sm p-2 border text-sm font-mono"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Field Type</label>
                      <select
                        value={field.type}
                        onChange={(e) => updateField(index, 'type', e.target.value)}
                        className="block w-full border-gray-300 rounded-md shadow-sm p-2 border text-sm"
                      >
                        <option value="text">Text</option>
                        <option value="number">Number</option>
                        <option value="select">Select Dropdown</option>
                        <option value="file">File Upload</option>
                      </select>
                    </div>
                    <div className="flex items-center pt-6">
                      <label className="flex items-center gap-2 text-sm text-gray-700">
                        <input
                          type="checkbox"
                          checked={field.required}
                          onChange={(e) => updateField(index, 'required', e.target.checked)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        Required Field
                      </label>
                    </div>
                  </div>
                  {field.type === 'select' && (
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">Options (comma separated)</label>
                      <input
                        type="text"
                        value={field.options?.join(', ') || ''}
                        onChange={(e) => updateField(index, 'options', e.target.value.split(',').map(s => s.trim()))}
                        className="block w-full border-gray-300 rounded-md shadow-sm p-2 border text-sm"
                        placeholder="Option 1, Option 2, Option 3"
                      />
                    </div>
                  )}
                </div>
                <button
                  onClick={() => removeField(index)}
                  className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  title="Remove Field"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={addField}
            className="w-full py-4 border-2 border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-blue-500 hover:text-blue-600 transition-colors flex items-center justify-center gap-2 font-medium"
          >
            <Plus className="w-5 h-5" />
            Add New Field
          </button>
        </div>
      )}
    </div>
  );
}
