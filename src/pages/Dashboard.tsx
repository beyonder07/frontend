import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { userAPI, submissionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { UserDashboard } from '../types';
import { Trophy, Code2, CheckCircle, Clock } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

export default function Dashboard() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState<UserDashboard | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      // If user ID is not available, try to get it from submissions
      if (!user.id) {
        loadUserFromSubmissions();
      } else {
        loadDashboard();
      }
    }
  }, [user]);

  const loadUserFromSubmissions = async () => {
    try {
      const submissions = await submissionAPI.getAll();
      if (submissions.length > 0 && submissions[0].user?.id) {
        // Update user context with full user info
        // This is a workaround - ideally we'd have a /auth/me endpoint
        const fullUser = submissions[0].user;
        localStorage.setItem('user', JSON.stringify(fullUser));
        window.location.reload(); // Reload to update context
      } else {
        toast.error('Unable to load user information');
      }
    } catch (error) {
      console.error('Failed to load user from submissions:', error);
      toast.error('Unable to load user information');
    }
  };

  const loadDashboard = async () => {
    try {
      if (!user?.id) return;
      const data = await userAPI.getDashboard(user.id);
      setDashboard(data);
    } catch (error: any) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!dashboard) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-600">Failed to load dashboard</p>
      </div>
    );
  }

  const acceptanceRate =
    dashboard.totalSubmissions > 0
      ? ((dashboard.acceptedSubmissions / dashboard.totalSubmissions) * 100).toFixed(1)
      : '0';

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
        <p className="text-gray-600">Your coding statistics and progress</p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="card bg-gradient-to-br from-blue-500 to-blue-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm font-medium">Total Submissions</p>
              <p className="text-3xl font-bold mt-2">{dashboard.totalSubmissions}</p>
            </div>
            <Code2 className="h-12 w-12 text-blue-200 opacity-50" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-green-500 to-green-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm font-medium">Accepted</p>
              <p className="text-3xl font-bold mt-2">{dashboard.acceptedSubmissions}</p>
            </div>
            <CheckCircle className="h-12 w-12 text-green-200 opacity-50" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-purple-500 to-purple-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm font-medium">Problems Solved</p>
              <p className="text-3xl font-bold mt-2">{dashboard.problemsSolved}</p>
            </div>
            <Trophy className="h-12 w-12 text-purple-200 opacity-50" />
          </div>
        </div>

        <div className="card bg-gradient-to-br from-orange-500 to-orange-600 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm font-medium">Acceptance Rate</p>
              <p className="text-3xl font-bold mt-2">{acceptanceRate}%</p>
            </div>
            <Clock className="h-12 w-12 text-orange-200 opacity-50" />
          </div>
        </div>
      </div>

      {/* Recent Submissions */}
      <div className="card">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Submissions</h2>
        {dashboard.recentSubmissions && dashboard.recentSubmissions.length > 0 ? (
          <div className="space-y-3">
            {dashboard.recentSubmissions.map((submission) => (
              <Link
                key={submission.id}
                to={`/submissions`}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-1">
                    <Link
                      to={`/problems/${submission.problem.id}`}
                      className="font-medium text-gray-900 hover:text-primary-600"
                    >
                      {submission.problem.title}
                    </Link>
                    <span className={`badge ${
                      submission.status === 'ACCEPTED' ? 'badge-success' :
                      submission.status === 'FAILED' || submission.status === 'REJECTED' ? 'badge-failed' :
                      'badge-pending'
                    }`}>
                      {submission.status}
                    </span>
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <span>{submission.language}</span>
                    <span>{format(new Date(submission.createdAt), 'MMM dd, yyyy HH:mm')}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-600">
            <Code2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p>No submissions yet</p>
            <Link to="/" className="btn btn-primary mt-4 inline-block">
              Start Solving Problems
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

