import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { problemAPI, submissionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CodeEditor from '../components/CodeEditor';
import type { Problem, Language, Submission } from '../types';
import { ArrowLeft, Play, Code2, Clock, HardDrive } from 'lucide-react';
import toast from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

const languages: Language[] = ['JAVA', 'CPP', 'PYTHON3', 'JAVASCRIPT'];
const languageLabels: Record<Language, string> = {
  JAVA: 'Java',
  CPP: 'C++',
  PYTHON3: 'Python 3',
  PYTHON: 'Python',
  JAVASCRIPT: 'JavaScript',
};

const defaultCode: Record<Language, string> = {
  JAVA: `public class Solution {
    public static void main(String[] args) {
        // Your code here
    }
}`,
  CPP: `#include <iostream>
using namespace std;

int main() {
    // Your code here
    return 0;
}`,
  PYTHON3: `# Your code here`,
  PYTHON: `# Your code here`,
  JAVASCRIPT: `// Your code here`,
};

export default function ProblemDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [problem, setProblem] = useState<Problem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedLanguage, setSelectedLanguage] = useState<Language>('JAVA');
  const [code, setCode] = useState(defaultCode['JAVA']);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissions, setSubmissions] = useState<Submission[]>([]);

  useEffect(() => {
    if (id) {
      loadProblem();
      loadSubmissions();
    }
  }, [id]);

  useEffect(() => {
    setCode(defaultCode[selectedLanguage]);
  }, [selectedLanguage]);

  const loadProblem = async () => {
    try {
      if (!id) return;
      const data = await problemAPI.getById(id);
      setProblem(data);
    } catch (error: any) {
      toast.error('Failed to load problem');
      navigate('/');
    } finally {
      setIsLoading(false);
    }
  };

  const loadSubmissions = async () => {
    try {
      if (!id) return;
      const data = await submissionAPI.getByProblem(id);
      setSubmissions(data);
    } catch (error) {
      console.error('Failed to load submissions:', error);
    }
  };

  const handleSubmit = async () => {
    if (!user || !id || !code.trim()) {
      toast.error('Please write some code before submitting');
      return;
    }

    // If user ID is not available, try to get it from submissions
    let userId = user.id;
    if (!userId) {
      try {
        const submissions = await submissionAPI.getAll();
        if (submissions.length > 0 && submissions[0].user?.id) {
          userId = submissions[0].user.id;
        } else {
          toast.error('Unable to get user ID. Please try logging out and logging back in.');
          return;
        }
      } catch (error) {
        toast.error('Unable to get user ID. Please try logging out and logging back in.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const submission = await submissionAPI.create({
        userId: userId,
        problemId: id,
        language: selectedLanguage,
        code,
      });
      toast.success('Submission created! Check submissions page for results.');
      navigate('/submissions');
    } catch (error: any) {
      toast.error(error.response?.data || 'Failed to submit solution');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!problem) {
    return (
      <div className="card text-center py-12">
        <p className="text-gray-600">Problem not found</p>
      </div>
    );
  }

  const sampleTestCases = problem.testCases?.filter((tc) => tc.sample) || [];

  return (
    <div>
      <button
        onClick={() => navigate('/')}
        className="mb-4 flex items-center text-gray-600 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Problems
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Problem Description */}
        <div className="space-y-6">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold text-gray-900">{problem.title}</h1>
              <span className={`badge ${
                problem.difficulty === 'EASY' ? 'badge-easy' :
                problem.difficulty === 'MEDIUM' ? 'badge-medium' : 'badge-hard'
              }`}>
                {problem.difficulty}
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-2">Description</h2>
                <p className="text-gray-700 whitespace-pre-wrap">{problem.description}</p>
              </div>

              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-2">Constraints</h2>
                <div className="flex items-center space-x-6 text-sm text-gray-600">
                  <div className="flex items-center">
                    <Clock className="h-4 w-4 mr-2" />
                    Time Limit: {problem.constraints.timeLimitMs}ms
                  </div>
                  <div className="flex items-center">
                    <HardDrive className="h-4 w-4 mr-2" />
                    Memory Limit: {problem.constraints.memoryLimitMb}MB
                  </div>
                </div>
              </div>

              {sampleTestCases.length > 0 && (
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 mb-2">Sample Test Cases</h2>
                  <div className="space-y-4">
                    {sampleTestCases.map((tc, idx) => (
                      <div key={idx} className="bg-gray-50 rounded-lg p-4">
                        <div className="mb-2">
                          <span className="text-sm font-medium text-gray-700">Input:</span>
                          <pre className="mt-1 text-sm bg-white p-2 rounded border border-gray-200 overflow-x-auto">
                            {tc.input}
                          </pre>
                        </div>
                        <div>
                          <span className="text-sm font-medium text-gray-700">Expected Output:</span>
                          <pre className="mt-1 text-sm bg-white p-2 rounded border border-gray-200 overflow-x-auto">
                            {tc.expectedOutput}
                          </pre>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Code Editor */}
        <div className="space-y-4">
          <div className="card">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Select Language
              </label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value as Language)}
                className="input"
              >
                {languages.map((lang) => (
                  <option key={lang} value={lang}>
                    {languageLabels[lang]}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Solution
              </label>
              <CodeEditor
                value={code}
                onChange={(value) => setCode(value || '')}
                language={selectedLanguage}
                height="500px"
              />
            </div>

            <button
              onClick={handleSubmit}
              disabled={isSubmitting || !code.trim()}
              className="w-full btn btn-primary py-3 text-base font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Submitting...
                </>
              ) : (
                <>
                  <Play className="h-5 w-5 mr-2" />
                  Submit Solution
                </>
              )}
            </button>
          </div>

          {submissions.length > 0 && (
            <div className="card">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Submissions</h3>
              <div className="space-y-2">
                {submissions.slice(0, 5).map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <Code2 className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-700">
                        {languageLabels[sub.language]}
                      </span>
                      <span className={`badge ${
                        sub.status === 'ACCEPTED' ? 'badge-success' :
                        sub.status === 'FAILED' || sub.status === 'REJECTED' ? 'badge-failed' :
                        'badge-pending'
                      }`}>
                        {sub.status}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">
                      {new Date(sub.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

