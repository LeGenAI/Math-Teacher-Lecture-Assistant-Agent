'use client';

import React, { useState, useEffect } from 'react';
import { 
  X, 
  Upload, 
  Save, 
  Trash2, 
  FileText, 
  Tag,
  Clock,
  BookOpen,
  GraduationCap,
  Target
} from 'lucide-react';

interface LectureMaterial {
  id?: number;
  title: string;
  description?: string;
  file_name: string;
  file_path: string;
  file_size: number;
  mime_type?: string;
  tags?: string[];
  subject?: string;
  grade_level?: string;
  duration_minutes?: number;
  difficulty_level?: 'beginner' | 'intermediate' | 'advanced';
  is_active?: boolean;
  created_by: string;
  created_at?: string;
  updated_at?: string;
  last_accessed_at?: string;
  access_count?: number;
  version?: number;
}

interface MaterialManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  material?: LectureMaterial | null;
  onSave: (material: LectureMaterial) => Promise<void>;
  onDelete?: (id: number) => Promise<void>;
}

export default function MaterialManagementModal({
  isOpen,
  onClose,
  material,
  onSave,
  onDelete
}: MaterialManagementModalProps) {
  const [formData, setFormData] = useState<Partial<LectureMaterial>>({
    title: '',
    description: '',
    tags: [],
    subject: 'Mathematics',
    grade_level: 'Elementary',
    duration_minutes: 30,
    difficulty_level: 'beginner'
  });
  
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [tagInput, setTagInput] = useState('');

  // Initialize form data
  useEffect(() => {
    if (material) {
      setFormData({
        ...material,
        tags: material.tags || []
      });
    } else {
      setFormData({
        title: '',
        description: '',
        tags: [],
        subject: 'Mathematics',
        grade_level: 'Elementary',
        duration_minutes: 30,
        difficulty_level: 'beginner'
      });
    }
    setUploadFile(null);
    setError('');
  }, [material, isOpen]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddTag = () => {
    if (tagInput.trim() && !formData.tags?.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...(prev.tags || []), tagInput.trim()]
      }));
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags?.filter(tag => tag !== tagToRemove) || []
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== 'application/pdf') {
        setError('Only PDF files are allowed');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB');
        return;
      }
      setUploadFile(file);
      setError('');
      
      // Auto-fill title if empty
      if (!formData.title) {
        const fileName = file.name.replace('.pdf', '');
        setFormData(prev => ({
          ...prev,
          title: fileName
        }));
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (!material && !uploadFile) {
        throw new Error('Please select a file to upload');
      }

      if (!formData.title?.trim()) {
        throw new Error('Title is required');
      }

      if (uploadFile) {
        // Handle file upload
        const uploadFormData = new FormData();
        uploadFormData.append('file', uploadFile);
        uploadFormData.append('title', formData.title);
        uploadFormData.append('description', formData.description || '');
        uploadFormData.append('subject', formData.subject || 'Mathematics');
        uploadFormData.append('grade_level', formData.grade_level || 'Elementary');
        uploadFormData.append('difficulty_level', formData.difficulty_level || 'beginner');
        uploadFormData.append('duration_minutes', (formData.duration_minutes || 30).toString());
        uploadFormData.append('tags', JSON.stringify(formData.tags || []));

        const response = await fetch('/api/materials/upload', {
          method: 'POST',
          body: uploadFormData
        });

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || 'Upload failed');
        }

        const result = await response.json();
        await onSave(result.material);
      } else if (material) {
        // Handle material update
        const updateData = {
          title: formData.title,
          description: formData.description,
          tags: formData.tags,
          subject: formData.subject,
          grade_level: formData.grade_level,
          duration_minutes: formData.duration_minutes,
          difficulty_level: formData.difficulty_level
        };

        await onSave({ ...material, ...updateData });
      }

      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!material?.id || !onDelete) return;
    
    if (!confirm('Are you sure you want to delete this material?')) return;
    
    setLoading(true);
    try {
      await onDelete(material.id);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const isEditing = !!material;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-bold text-gray-900">
            {isEditing ? 'Edit Material' : 'Add New Material'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-red-600 text-sm">
              {error}
            </div>
          )}

          {/* File Upload (only for new materials) */}
          {!isEditing && (
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                <Upload className="h-4 w-4 inline mr-2" />
                PDF File *
              </label>
              <input
                type="file"
                accept=".pdf"
                onChange={handleFileChange}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              {uploadFile && (
                <div className="text-sm text-gray-600">
                  Selected: {uploadFile.name} ({(uploadFile.size / (1024 * 1024)).toFixed(2)} MB)
                </div>
              )}
            </div>
          )}

          {/* Title */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              <FileText className="h-4 w-4 inline mr-2" />
              Title *
            </label>
            <input
              type="text"
              value={formData.title || ''}
              onChange={(e) => handleInputChange('title', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Enter material title"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              value={formData.description || ''}
              onChange={(e) => handleInputChange('description', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Brief description of the material"
              rows={3}
            />
          </div>

          {/* Subject and Grade Level */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                <BookOpen className="h-4 w-4 inline mr-2" />
                Subject
              </label>
              <select
                value={formData.subject || 'Mathematics'}
                onChange={(e) => handleInputChange('subject', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Mathematics">Mathematics</option>
                <option value="Science">Science</option>
                <option value="English">English</option>
                <option value="Social Studies">Social Studies</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                <GraduationCap className="h-4 w-4 inline mr-2" />
                Grade Level
              </label>
              <select
                value={formData.grade_level || 'Elementary'}
                onChange={(e) => handleInputChange('grade_level', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Elementary">Elementary</option>
                <option value="Middle School">Middle School</option>
                <option value="High School">High School</option>
              </select>
            </div>
          </div>

          {/* Duration and Difficulty */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                <Clock className="h-4 w-4 inline mr-2" />
                Duration (minutes)
              </label>
              <input
                type="number"
                min="1"
                max="180"
                value={formData.duration_minutes || 30}
                onChange={(e) => handleInputChange('duration_minutes', parseInt(e.target.value))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700">
                <Target className="h-4 w-4 inline mr-2" />
                Difficulty Level
              </label>
              <select
                value={formData.difficulty_level || 'beginner'}
                onChange={(e) => handleInputChange('difficulty_level', e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              <Tag className="h-4 w-4 inline mr-2" />
              Tags
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Add a tag and press Enter"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="px-4 py-3 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Add
              </button>
            </div>
            {formData.tags && formData.tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {formData.tags.map((tag, index) => (
                  <span
                    key={index}
                    className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="hover:bg-blue-200 rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between pt-6 border-t">
            <div>
              {isEditing && onDelete && (
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={loading}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              )}
            </div>
            
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={loading}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
              >
                <Save className="h-4 w-4" />
                {loading ? 'Saving...' : isEditing ? 'Update' : 'Create'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}