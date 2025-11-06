import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { problemAPI, adminAPI, userAPI } from '../services/api';
import type { Problem, User } from '../types';
import { Settings, Plus, Edit, Trash2, Users, Code2, Shield } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState<'problems' | 'users'>('problems');
  const [problems, setProblems] = useState<Problem[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showProblemForm, setShowProblemForm] = useState(false);
  const [editingProblem, setEditingProblem] = useState<Problem | null>(null);
  const [problemForm, setProblemForm] = useState({
    title: '',
    description: '',
    difficulty: 'EASY' as 'EASY' | 'MEDIUM' | 'HARD',
    timeLimitMs: 1000,
    memoryLimitMb: 256,
  });

  useEffect(() => {
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      if (activeTab === 'problems') {
        const data = await problemAPI.getAll();
        setProblems(data);
      } else {
        const data = await adminAPI.getAllUsers();
        setUsers(data);
      }
    } catch (error: any) {
      toast.error('Failed to load data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newProblem = await problemAPI.create({
        ...problemForm,
        constraints: {
          timeLimitMs: problemForm.timeLimitMs,
          memoryLimitMb: problemForm.memoryLimitMb,
        },
        testCases: [],
      });
      toast.success('Problem created successfully!');
      setShowProblemForm(false);
      resetForm();
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data || 'Failed to create problem');
    }
  };

  const handleUpdateProblem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProblem) return;

    try {
      await problemAPI.update(editingProblem.id, {
        ...problemForm,
        constraints: {
          timeLimitMs: problemForm.timeLimitMs,
          memoryLimitMb: problemForm.memoryLimitMb,
        },
      });
      toast.success('Problem updated successfully!');
      setEditingProblem(null);
      resetForm();
      loadData();
    } catch (error: any) {
      toast.error(error.response?.data || 'Failed to update problem');
    }
  };

  const handleDeleteProblem = async (id: string) => {
    if (!confirm('Are you sure you want to delete this problem?')) return;

    try {
      await problemAPI.delete(id);
      toast.success('Problem deleted successfully!');
      loadData();
    } catch (error: any) {
      toast.error('Failed to delete problem');
    }
  };

  const handlePromoteUser = async (userId: string) => {
    try {
      await adminAPI.promoteUser(userId);
      toast.success('User promoted to admin!');
      loadData();
    } catch (error: any) {
      toast.error('Failed to promote user');
    }
  };

  const resetForm = () => {
    setProblemForm({
      title: '',
      description: '',
      difficulty: 'EASY',
      timeLimitMs: 1000,
      memoryLimitMb: 256,
    });
  };

  const openEditForm = (problem: Problem) => {
    setEditingProblem(problem);
    setProblemForm({
      title: problem.title,
      description: problem.description,
      difficulty: problem.difficulty,
      timeLimitMs: problem.constraints.timeLimitMs,
      memoryLimitMb: problem.constraints.memoryLimitMb,
    });
    setShowProblemForm(true);
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2 flex items-center">
          <Settings className="h-8 w-8 mr-3 text-primary-600" />
          Admin Panel
        </h1>
        <p className="text-gray-600">Manage problems and users</p>
      </div>

      {/* Tabs */}
      <div className="mb-6 border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('problems')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'problems'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Code2 className="h-5 w-5 inline mr-2" />
            Problems
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`py-4 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'users'
                ? 'border-primary-500 text-primary-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Users className="h-5 w-5 inline mr-2" />
            Users
          </button>
        </nav>
      </div>

      {/* Problems Tab */}
      {activeTab === 'problems' && (
        <div>
          <div className="mb-6 flex justify-between items-center">
            <h2 className="text-xl font-semibold text-gray-900">Problems Management</h2>
            <button
              onClick={() => {
                setEditingProblem(null);
                resetForm();
                setShowProblemForm(true);
              }}
              className="btn btn-primary flex items-center"
            >
              <Plus className="h-5 w-5 mr-2" />
              Create Problem
            </button>
          </div>

          {/* Problem Form Modal */}
          {showProblemForm && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
              <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-4">
                    {editingProblem ? 'Edit Problem' : 'Create New Problem'}
                  </h3>
                  <form
                    onSubmit={editingProblem ? handleUpdateProblem : handleCreateProblem}
                    className="space-y-4"
                  >
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Title
                      </label>
                      <input
                        type="text"
                        value={problemForm.title}
                        onChange={(e) => setProblemForm({ ...problemForm, title: e.target.value })}
                        required
                        className="input"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Description
                      </label>
                      <textarea
                        value={problemForm.description}
                        onChange={(e) =>
                          setProblemForm({ ...problemForm, description: e.target.value })
                        }
                        required
                        rows={8}
                        className="input"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Difficulty
                        </label>
                        <select
                          value={problemForm.difficulty}
                          onChange={(e) =>
                            setProblemForm({
                              ...problemForm,
                              difficulty: e.target.value as 'EASY' | 'MEDIUM' | 'HARD',
                            })
                          }
                          className="input"
                        >
                          <option value="EASY">Easy</option>
                          <option value="MEDIUM">Medium</option>
                          <option value="HARD">Hard</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Time Limit (ms)
                        </label>
                        <input
                          type="number"
                          value={problemForm.timeLimitMs}
                          onChange={(e) =>
                            setProblemForm({
                              ...problemForm,
                              timeLimitMs: parseInt(e.target.value),
                            })
                          }
                          required
                          min={1}
                          className="input"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Memory Limit (MB)
                        </label>
                        <input
                          type="number"
                          value={problemForm.memoryLimitMb}
                          onChange={(e) =>
                            setProblemForm({
                              ...problemForm,
                              memoryLimitMb: parseInt(e.target.value),
                            })
                          }
                          required
                          min={1}
                          className="input"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-3 pt-4">
                      <button
                        type="button"
                        onClick={() => {
                          setShowProblemForm(false);
                          setEditingProblem(null);
                          resetForm();
                        }}
                        className="btn btn-secondary"
                      >
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-primary">
                        {editingProblem ? 'Update' : 'Create'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* Problems List */}
          <div className="space-y-4">
            {problems.map((problem) => (
              <div key={problem.id} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{problem.title}</h3>
                      <span className={`badge ${
                        problem.difficulty === 'EASY' ? 'badge-easy' :
                        problem.difficulty === 'MEDIUM' ? 'badge-medium' : 'badge-hard'
                      }`}>
                        {problem.difficulty}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-3 line-clamp-2">{problem.description}</p>
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <span>Time: {problem.constraints.timeLimitMs}ms</span>
                      <span>Memory: {problem.constraints.memoryLimitMb}MB</span>
                      <span>{problem.testCases?.length || 0} Test Cases</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 ml-4">
                    <button
                      onClick={() => openEditForm(problem)}
                      className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg"
                    >
                      <Edit className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => handleDeleteProblem(problem.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div>
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Users Management</h2>
          <div className="space-y-4">
            {users.map((user) => (
              <div key={user.id} className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-3 mb-1">
                      <h3 className="text-lg font-semibold text-gray-900">{user.username}</h3>
                      {user.role === 'ADMIN' && (
                        <span className="badge bg-purple-100 text-purple-800">
                          <Shield className="h-3 w-3 inline mr-1" />
                          Admin
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 text-sm">{user.email}</p>
                    <p className="text-gray-500 text-xs mt-1">
                      Joined: {new Date(user.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  {user.role !== 'ADMIN' && (
                    <button
                      onClick={() => handlePromoteUser(user.id)}
                      className="btn btn-primary text-sm"
                    >
                      <Shield className="h-4 w-4 mr-2" />
                      Promote to Admin
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

