export enum Language {
  PYTHON3 = 'PYTHON3',
  PYTHON = 'PYTHON',
  JAVA = 'JAVA',
  CPP = 'CPP',
  JAVASCRIPT = 'JAVASCRIPT'
}

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD'
}

export enum Status {
  PENDING = 'PENDING',
  RUNNING = 'RUNNING',
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
  TIMEOUT = 'TIMEOUT'
}

export enum ExecutionStatus {
  SUCCESS = 'SUCCESS',
  FAILED = 'FAILED',
  RUNNING = 'RUNNING',
  TIMEOUT = 'TIMEOUT'
}

export enum Role {
  USER = 'USER',
  ADMIN = 'ADMIN'
}

export interface User {
  id: string;
  username: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface Problem {
  id: string;
  title: string;
  description: string;
  difficulty: Difficulty;
  constraints: {
    timeLimitMs: number;
    memoryLimitMb: number;
  };
  testCases: TestCase[];
}

export interface TestCase {
  input: string;
  expectedOutput: string;
  sample: boolean;
}

export interface Submission {
  id: string;
  user: User;
  problem: Problem;
  language: Language;
  code: string;
  status: Status;
  createdAt: string;
  updatedAt: string;
}

export interface SubmissionRequest {
  userId: string;
  problemId: string;
  language: Language;
  code: string;
}

export interface AuthRequest {
  username: string;
  password: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
}

export interface ResultDTO {
  id: string;
  submissionId: string;
  testCaseResults: TestCaseResult[];
  status: ExecutionStatus;
  timeMs: number;
  memoryKb: number;
  timedOut: boolean;
  createdAt: string;
}

export interface TestCaseResult {
  input: string;
  expectedOutput: string;
  actualOutput: string;
  passed: boolean;
  stderr: string;
  exitCode: number;
  timeMs: number;
}

export interface UserDashboard {
  totalSubmissions: number;
  acceptedSubmissions: number;
  problemsSolved: number;
  recentSubmissions: Submission[];
}

