import { useState, useEffect, useRef } from 'react';
import { Play, Square, AlertCircle, CheckCircle2 } from 'lucide-react';

declare global {
  interface Window {
    loadPyodide: any;
  }
}

interface CodeSandboxProps {
  initialCode: string;
}

export default function CodeSandbox({ initialCode }: CodeSandboxProps) {
  const [code, setCode] = useState(initialCode);
  const [output, setOutput] = useState<string[]>([]);
  const [isRunning, setIsRunning] = useState(false);
  const [pyodide, setPyodide] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/pyodide/v0.25.0/full/pyodide.js';
    script.onload = async () => {
      try {
        const py = await window.loadPyodide({
          indexURL: "https://cdn.jsdelivr.net/pyodide/v0.25.0/full/"
        });
        await py.loadPackage(["numpy", "pandas", "scikit-learn","matplotlib"]);
        if (mounted) setPyodide(py);
      } catch (err) {
        console.error("Failed to load Pyodide", err);
      }
    };
    document.head.appendChild(script);
    return () => { mounted = false; };
  }, []);

  const runCode = async () => {
    if (!pyodide) return;
    setIsRunning(true);
    setOutput([]);
    setError(null);

    try {
      // Redirect stdout to capture print statements
      await pyodide.runPythonAsync(`
        import sys
        import io
        sys.stdout = io.StringIO()
      `);

      await pyodide.runPythonAsync(code);
      
      const stdout = pyodide.runPython("sys.stdout.getvalue()");
      setOutput(stdout.split('\n').filter((line: string) => line.length > 0));
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="bg-zinc-900 rounded-xl overflow-hidden border border-zinc-800 shadow-2xl my-6">
      <div className="flex items-center justify-between px-4 py-2 bg-zinc-800/50 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50" />
            <div className="w-3 h-3 rounded-full bg-amber-500/20 border border-amber-500/50" />
            <div className="w-3 h-3 rounded-full bg-emerald-500/20 border border-emerald-500/50" />
          </div>
          <span className="text-xs font-mono text-zinc-400 ml-2">main.py</span>
        </div>
        <button
          onClick={runCode}
          disabled={isRunning || !pyodide}
          className="flex items-center gap-2 px-3 py-1 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 text-white rounded-md text-sm font-medium transition-colors"
        >
          {isRunning ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
          {isRunning ? 'Running...' : 'Run Code'}
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 h-[400px]">
        <div className="relative border-r border-zinc-800">
          <textarea
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full h-full p-4 bg-transparent text-zinc-300 font-mono text-sm resize-none focus:outline-none"
            spellCheck={false}
          />
        </div>
        <div className="bg-black/50 p-4 font-mono text-sm overflow-auto">
          <div className="text-zinc-500 mb-2 uppercase tracking-widest text-[10px] font-bold">Output</div>
          {error ? (
            <div className="text-red-400 flex gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          ) : output.length > 0 ? (
            output.map((line, i) => (
              <div key={i} className="text-zinc-300 flex gap-2">
                <span className="text-zinc-600 select-none">{i + 1}</span>
                <span>{line}</span>
              </div>
            ))
          ) : (
            <div className="text-zinc-600 italic">No output yet. Click run to execute.</div>
          )}
          {!pyodide && (
            <div className="mt-4 p-3 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-400 text-xs">
              Initializing Python runtime...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
