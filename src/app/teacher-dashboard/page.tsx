'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { 
  BookOpen, 
  LogOut, 
  FileText, 
  Play, 
  Search, 
  Calendar,
  Users,
  RefreshCw,
  Download,
  Eye,
  ChevronRight,
  Plus,
  Edit,
  Database,
  Upload,
  Clock,
  BookOpenCheck
} from 'lucide-react';
import MaterialManagementModal from '@/components/MaterialManagementModal';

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

interface User {
  username: string;
  role: string;
}

export default function TeacherDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [materials, setMaterials] = useState<LectureMaterial[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [showManagementModal, setShowManagementModal] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<LectureMaterial | null>(null);
  const [migrationStatus, setMigrationStatus] = useState<any>(null);
  const router = useRouter();

  // 인증 확인 및 사용자 정보 로드
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch('/api/auth/verify');
        if (!response.ok) {
          router.push('/login');
          return;
        }
        
        const data = await response.json();
        setUser(data.user);
        await loadMaterials();
        await checkMigrationStatus();
      } catch (error) {
        console.error('Auth check error:', error);
        router.push('/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  // Load materials from database
  const loadMaterials = async () => {
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('search', searchQuery);
      if (selectedSubject) params.append('subject', selectedSubject);
      if (selectedGrade) params.append('grade_level', selectedGrade);
      if (selectedDifficulty) params.append('difficulty', selectedDifficulty);

      const response = await fetch(`/api/materials?${params}`);
      if (response.ok) {
        const data = await response.json();
        setMaterials(data.materials || []);
      }
    } catch (error) {
      console.error('Failed to load materials:', error);
    }
  };

  // Check migration status
  const checkMigrationStatus = async () => {
    try {
      const response = await fetch('/api/materials/migrate');
      if (response.ok) {
        const data = await response.json();
        setMigrationStatus(data.status);
      }
    } catch (error) {
      console.error('Failed to check migration status:', error);
    }
  };

  // Handle migration
  const handleMigration = async () => {
    if (!confirm('This will import existing PDF files into the database. Continue?')) return;

    try {
      setLoading(true);
      const response = await fetch('/api/materials/migrate', { method: 'POST' });
      if (response.ok) {
        await loadMaterials();
        await checkMigrationStatus();
        alert('Migration completed successfully!');
      } else {
        const error = await response.json();
        alert(`Migration failed: ${error.error}`);
      }
    } catch (error) {
      console.error('Migration error:', error);
      alert('Migration failed');
    } finally {
      setLoading(false);
    }
  };

  // 시드 데이터 추가 (숫자로 시작하는 15개 PDF)
  const handleSeedDatabase = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/materials/seed', { method: 'POST' });
      if (response.ok) {
        const result = await response.json();
        await loadMaterials();
        await checkMigrationStatus();
        alert(`Seed completed! Created: ${result.results.created}, Skipped: ${result.results.skipped}`);
      } else {
        const error = await response.json();
        alert(`Seed failed: ${error.error}`);
      }
    } catch (error) {
      console.error('Seed error:', error);
      alert('Seed failed');
    } finally {
      setLoading(false);
    }
  };

  // 로그아웃 처리
  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  // 강의 시작
  const startLecture = (material: LectureMaterial) => {
    router.push(`/classroom?pdf=${encodeURIComponent(material.file_path)}`);
  };

  // Handle material save (create or update)
  const handleMaterialSave = async (materialData: LectureMaterial) => {
    try {
      if (materialData.id) {
        // Update existing material
        const response = await fetch(`/api/materials/${materialData.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(materialData)
        });
        
        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.error || 'Update failed');
        }
      }
      
      await loadMaterials();
    } catch (error) {
      console.error('Save error:', error);
      throw error;
    }
  };

  // Handle material delete
  const handleMaterialDelete = async (id: number) => {
    try {
      const response = await fetch(`/api/materials/${id}`, { method: 'DELETE' });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Delete failed');
      }
      
      await loadMaterials();
    } catch (error) {
      console.error('Delete error:', error);
      throw error;
    }
  };

  // Filter materials based on search and filters
  const filteredMaterials = materials.filter(material => {
    const matchesSearch = !searchQuery || 
      material.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      material.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      material.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesSearch;
  });

  // 파일 크기 포맷팅
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // 날짜 포맷팅 (한국시간 기준, 영어 표시)
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    // 한국시간으로 변환 (UTC+9)
    const kstDate = new Date(date.getTime() + (9 * 60 * 60 * 1000));
    return kstDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZone: 'Asia/Seoul'
    });
  };

  // Get difficulty badge color
  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'beginner': return 'bg-green-100 text-green-700';
      case 'intermediate': return 'bg-yellow-100 text-yellow-700';
      case 'advanced': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="flex items-center space-x-3">
          <RefreshCw className="h-6 w-6 animate-spin text-blue-600" />
          <span className="text-gray-600">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <div>
                <h1 className="text-xl font-bold text-gray-900">Mathpedia</h1>
                <p className="text-sm text-gray-500">Teacher Dashboard</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-gray-400" />
                <span className="text-sm text-gray-700">Welcome, {user?.username}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-600 hover:text-red-600 transition-colors"
              >
                <LogOut className="h-4 w-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-sm p-6 border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Materials</p>
                <p className="text-3xl font-bold text-gray-900">{materials.length}</p>
              </div>
              <FileText className="h-12 w-12 text-blue-600 bg-blue-50 rounded-lg p-3" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6 border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ready to Teach</p>
                <p className="text-3xl font-bold text-green-600">✓</p>
              </div>
              <Play className="h-12 w-12 text-green-600 bg-green-50 rounded-lg p-3" />
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm p-6 border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Last Updated</p>
                <p className="text-sm font-semibold text-gray-900">Today</p>
              </div>
              <Calendar className="h-12 w-12 text-purple-600 bg-purple-50 rounded-lg p-3" />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6 border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Database Status</p>
                <p className="text-xs font-semibold text-gray-900">
                  {migrationStatus?.migration_needed ? 'Migration Available' : 'Up to Date'}
                </p>
              </div>
              <Database className="h-12 w-12 text-indigo-600 bg-indigo-50 rounded-lg p-3" />
            </div>
          </div>
        </div>

        {/* Migration Alert */}
        {migrationStatus?.migration_needed && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Upload className="h-5 w-5 text-amber-600" />
                <div>
                  <p className="text-sm font-medium text-amber-800">
                    Database Migration Available
                  </p>
                  <p className="text-xs text-amber-600">
                    {migrationStatus.difference} PDF files can be imported into the database
                  </p>
                </div>
              </div>
              <button
                onClick={handleMigration}
                className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors"
              >
                Migrate Now
              </button>
            </div>
          </div>
        )}

        {/* Search and Controls */}
        <div className="bg-white rounded-xl shadow-sm p-4 sm:p-6 mb-6 border">
          <div className="space-y-4">
            {/* Search */}
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search materials..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-3">
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              >
                <option value="">All Subjects</option>
                <option value="Mathematics">Mathematics</option>
                <option value="Science">Science</option>
                <option value="English">English</option>
              </select>

              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
              >
                <option value="">All Grades</option>
                <option value="Elementary">Elementary</option>
                <option value="Middle School">Middle School</option>
                <option value="High School">High School</option>
              </select>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleSeedDatabase}
                className="flex items-center justify-center space-x-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors text-sm"
                disabled={loading}
              >
                <Database className="h-4 w-4" />
                <span className="hidden sm:inline">Seed Sample PDFs</span>
                <span className="sm:hidden">Seed PDFs</span>
              </button>
              
              <button
                onClick={() => {
                  setEditingMaterial(null);
                  setShowManagementModal(true);
                }}
                className="flex items-center justify-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors text-sm"
              >
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Add Material</span>
                <span className="sm:hidden">Add</span>
              </button>
              
              <button
                onClick={loadMaterials}
                className="flex items-center justify-center space-x-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors text-sm"
              >
                <RefreshCw className="h-4 w-4" />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>
        </div>

        {/* Materials Grid */}
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="p-6 border-b">
            <h2 className="text-lg font-semibold text-gray-900">Lecture Materials</h2>
            <p className="text-sm text-gray-500">Select a material to start your lecture</p>
          </div>
          
          <div className="p-6">
            {filteredMaterials.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No lecture materials found</p>
                <button
                  onClick={() => {
                    setEditingMaterial(null);
                    setShowManagementModal(true);
                  }}
                  className="mt-4 flex items-center space-x-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors mx-auto"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Your First Material</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                {filteredMaterials.map((material) => (
                  <div
                    key={material.id}
                    className="border border-gray-200 rounded-lg p-3 sm:p-4 hover:shadow-md transition-all duration-200 cursor-pointer group flex flex-col h-full"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <FileText className="h-8 w-8 text-red-500 flex-shrink-0" />
                      <div className="flex space-x-1">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingMaterial(material);
                            setShowManagementModal(true);
                          }}
                          className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                          title="Edit Material"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(material.file_path, '_blank');
                          }}
                          className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                          title="Preview PDF"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const link = document.createElement('a');
                            link.href = material.file_path;
                            link.download = material.file_name;
                            link.click();
                          }}
                          className="p-1 text-gray-400 hover:text-green-600 transition-colors"
                          title="Download PDF"
                        >
                          <Download className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    
                    <h3 className="font-medium text-gray-900 mb-2 line-clamp-2 min-h-[3rem]">
                      {material.title}
                    </h3>

                    {/* Tags */}
                    {material.tags && material.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {material.tags.slice(0, 3).map((tag, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs"
                          >
                            {tag}
                          </span>
                        ))}
                        {material.tags.length > 3 && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                            +{material.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Metadata */}
                    <div className="text-xs text-gray-500 space-y-1 flex-grow">
                      <div className="flex items-center justify-between">
                        <span>Size: {formatFileSize(material.file_size)}</span>
                        {material.difficulty_level && (
                          <span className={`px-2 py-1 rounded text-xs ${getDifficultyColor(material.difficulty_level)}`}>
                            {material.difficulty_level}
                          </span>
                        )}
                      </div>
                      {material.duration_minutes && (
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{material.duration_minutes} min</span>
                        </div>
                      )}
                      {material.subject && (
                        <div className="flex items-center gap-1">
                          <BookOpenCheck className="h-3 w-3" />
                          <span>{material.subject} • {material.grade_level}</span>
                        </div>
                      )}
                      {material.access_count !== undefined && (
                        <p>Used: {material.access_count} times</p>
                      )}
                      {material.created_at && (
                        <p>Created: {formatDate(material.created_at)}</p>
                      )}
                    </div>
                    
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        startLecture(material);
                      }}
                      className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white py-2 px-3 sm:px-4 rounded-lg flex items-center justify-center space-x-2 transition-colors group-hover:bg-blue-700 text-sm sm:text-base"
                    >
                      <Play className="h-4 w-4" />
                      <span className="hidden sm:inline">Start Lecture</span>
                      <span className="sm:hidden">Start</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Material Management Modal */}
      <MaterialManagementModal
        isOpen={showManagementModal}
        onClose={() => {
          setShowManagementModal(false);
          setEditingMaterial(null);
        }}
        material={editingMaterial}
        onSave={handleMaterialSave}
        onDelete={handleMaterialDelete}
      />

      {/* CSS for line-clamp */}
      <style jsx>{`
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}