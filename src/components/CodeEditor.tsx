import { Editor } from '@monaco-editor/react';
import { Language } from '../types';

interface CodeEditorProps {
  value: string;
  onChange: (value: string | undefined) => void;
  language: Language;
  height?: string;
  readOnly?: boolean;
}

const languageMap: Record<Language, string> = {
  JAVA: 'java',
  CPP: 'cpp',
  PYTHON: 'python',
  PYTHON3: 'python',
  JAVASCRIPT: 'javascript',
};

export default function CodeEditor({
  value,
  onChange,
  language,
  height = '500px',
  readOnly = false,
}: CodeEditorProps) {
  const editorLanguage = languageMap[language] || 'plaintext';

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      <Editor
        height={height}
        language={editorLanguage}
        value={value}
        onChange={onChange}
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          readOnly,
          scrollBeyondLastLine: false,
          automaticLayout: true,
          wordWrap: 'on' as const,
        }}
      />
    </div>
  );
}

