import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { submissionAPI, resultAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Submission, ResultDTO } from '../types';
import { Code2, Clock, CheckCircle, XCircle, Loader } from 'lucide-react';
import LoadingSpinner from '../components/LoadingSpinner';
import { format } from 'date-fns';

const languageLabels: Record<string, string> = {
  JAVA: 'Java',
  CPP: 'C++',
  PYTHON3: 'Python 3',
  PYTHON: 'Python',
  JAVASCRIPT: 'JavaScript',
};

const statusIcons: Record<string, React.ReactNode> = {
  ACCEPTED: <CheckCircle className="h-5 w-5 text-green-600" />,
  SUCCESS: <CheckCircle className="h-5 w-5 text-green-600" />,
  FAILED: <XCircle className="h-5 w-5 text-red-600" />,
  REJECTED: <XCircle className="h-5 w-5 text-red-600" />,
  PENDING: <Loader className="h-5 w-5 text-yellow-600 animate-spin" />,
  RUNNING: <Loader className="h-5 w-5 text-blue-600 animate-spin" />,
  TIMEOUT: <XCircle className="h-5 w-5 text-orange-600" />,
};

export default function Submissions() {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [results, setResults] = useState<Record<string, ResultDTO[]>>({});

  useEffect(() => {
    loadSubmissions();
  }, []);

  const loadSubmissions = async () => {
    try {
      const data = await submissionAPI.getAll();
      setSubmissions(data);
    } catch (error: any) {
      console.error('Failed to load submissions:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const loadResult = async (submissionId: string) => {
    if (results[submissionId]) return;

    try {
      const resultList = await resultAPI.getBySubmission(submissionId);
      setResults((prev) => ({ ...prev, [submissionId]: resultList }));
    } catch (error) {
      console.error('Failed to load result:', error);
    }
  };

  const toggleExpand = (id: string) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
      loadResult(id);
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Submissions</h1>
        <p className="text-gray-600">View your submission history and results</p>
      </div>

      {submissions.length === 0 ? (
        <div className="card text-center py-12">
          <Code2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600 mb-4">No submissions yet</p>
          <Link to="/" className="btn btn-primary">
            Start Solving Problems
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
            {submissions.map((submission) => {
            const resultList = results[submission.id];
            const result = resultList && resultList.length > 0 ? resultList[0] : null;
            const isExpanded = expandedId === submission.id;

            return (
              <div key={submission.id} className="card">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <Link
                        to={`/problems/${submission.problem.id}`}
                        className="text-lg font-semibold text-primary-600 hover:text-primary-700"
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

                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                      <div className="flex items-center">
                        <Code2 className="h-4 w-4 mr-1" />
                        {languageLabels[submission.language] || submission.language}
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {format(new Date(submission.createdAt), 'MMM dd, yyyy HH:mm')}
                      </div>
                      {result && (
                        <>
                          <span>Time: {result.timeMs}ms</span>
                          <span>Memory: {result.memoryKb}KB</span>
                        </>
                      )}
                    </div>

                    {isExpanded && (
                      <div className="mt-4 pt-4 border-t border-gray-200 space-y-4">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-2">Code</h4>
                          <pre className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto text-sm">
                            {submission.code}
                          </pre>
                        </div>

                        {result && result.testCaseResults && (
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-2">Test Case Results</h4>
                            <div className="space-y-3">
                              {result.testCaseResults.map((tcResult, idx) => (
                                <div
                                  key={idx}
                                  className={`p-4 rounded-lg border ${
                                    tcResult.passed
                                      ? 'bg-green-50 border-green-200'
                                      : 'bg-red-50 border-red-200'
                                  }`}
                                >
                                  <div className="flex items-center justify-between mb-2">
                                    <span className="font-medium text-gray-900">
                                      Test Case {idx + 1}
                                    </span>
                                    <span
                                      className={`badge ${
                                        tcResult.passed ? 'badge-success' : 'badge-failed'
                                      }`}
                                    >
                                      {tcResult.passed ? 'Passed' : 'Failed'}
                                    </span>
                                  </div>
                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
                                    <div>
                                      <span className="font-medium text-gray-700">Input:</span>
                                      <pre className="mt-1 bg-white p-2 rounded border text-xs overflow-x-auto">
                                        {tcResult.input}
                                      </pre>
                                    </div>
                                    <div>
                                      <span className="font-medium text-gray-700">Expected:</span>
                                      <pre className="mt-1 bg-white p-2 rounded border text-xs overflow-x-auto">
                                        {tcResult.expectedOutput}
                                      </pre>
                                    </div>
                                    <div>
                                      <span className="font-medium text-gray-700">Actual:</span>
                                      <pre className="mt-1 bg-white p-2 rounded border text-xs overflow-x-auto">
                                        {tcResult.actualOutput}
                                      </pre>
                                    </div>
                                  </div>
                                  {tcResult.stderr && (
                                    <div className="mt-2">
                                      <span className="font-medium text-gray-700">Error:</span>
                                      <pre className="mt-1 bg-red-100 p-2 rounded border border-red-300 text-xs overflow-x-auto">
                                        {tcResult.stderr}
                                      </pre>
                                    </div>
                                  )}
                                  <div className="mt-2 text-xs text-gray-600">
                                    Time: {tcResult.timeMs}ms | Exit Code: {tcResult.exitCode}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center space-x-2 ml-4">
                    {statusIcons[submission.status] || <Code2 className="h-5 w-5 text-gray-400" />}
                    <button
                      onClick={() => toggleExpand(submission.id)}
                      className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                    >
                      {isExpanded ? 'Hide' : 'View Details'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

