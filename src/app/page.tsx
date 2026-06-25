"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const LINGUAGENS = [
  { value: "", label: "Detectar automaticamente" },
  { value: "JavaScript", label: "JavaScript" },
  { value: "TypeScript", label: "TypeScript" },
  { value: "Python", label: "Python" },
  { value: "Java", label: "Java" },
  { value: "C#", label: "C#" },
  { value: "C", label: "C" },
  { value: "C++", label: "C++" },
  { value: "PHP", label: "PHP" },
  { value: "Ruby", label: "Ruby" },
  { value: "Go", label: "Go" },
  { value: "Rust", label: "Rust" },
  { value: "SQL", label: "SQL" },
  { value: "HTML", label: "HTML" },
  { value: "CSS", label: "CSS" },
  { value: "AdvPL", label: "AdvPL" },
  { value: "TLPP", label: "TLPP" },
];

export default function Home() {
  const [code, setCode] = useState("");
  const [language, setLanguage] = useState("");
  const [explanation, setExplanation] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function handleExplain() {
    if (!code.trim()) return;

    setLoading(true);
    setError("");
    setExplanation("");

    try {
      const res = await fetch("/api/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim(), language }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Erro ao obter explicação.");
        return;
      }

      setExplanation(data.explanation);
    } catch {
      setError("Erro de conexão. Verifique sua internet e tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(explanation);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // fallback
      const textarea = document.createElement("textarea");
      textarea.value = explanation;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
      e.preventDefault();
      handleExplain();
    }
  }

  return (
    <div className="flex h-full flex-col items-center px-4 py-8 sm:px-6 sm:py-12">
      <main className="flex w-full max-w-3xl flex-1 flex-col items-center gap-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-zinc-100 sm:text-5xl">
            ExplicaCode
          </h1>
          <p className="max-w-md text-base leading-relaxed text-zinc-500">
            Cole um trecho de código e receba uma explicação simples e didática em português.
          </p>
        </div>

        <div className="flex w-full flex-1 flex-col items-center gap-6">
          <div className="flex w-full flex-col gap-2">
            <div className="flex items-center justify-between">
              <label htmlFor="code-input" className="text-sm font-medium text-zinc-400">
                Código
              </label>
              <span className="text-xs text-zinc-600">
                {code.length > 4000 ? `${code.length} caracteres (máx 4000)` : `${code.length} caracteres`}
              </span>
            </div>
            <textarea
              id="code-input"
              value={code}
              onChange={(e) => { if (e.target.value.length <= 4000) setCode(e.target.value); }}
              onKeyDown={handleKeyDown}
              placeholder="Cole aqui o trecho de código que você quer entender..."
              className="h-52 w-full resize-y rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 font-mono text-sm leading-relaxed text-zinc-200 placeholder-zinc-600 outline-none transition-colors focus:border-zinc-600 focus:bg-zinc-900/80 sm:h-60"
              spellCheck={false}
            />
          </div>

          <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-end sm:gap-4">
            <div className="flex w-full flex-col gap-2 sm:max-w-56">
              <label htmlFor="lang-select" className="text-sm font-medium text-zinc-400">
                Linguagem <span className="text-zinc-600">(opcional)</span>
              </label>
              <select
                id="lang-select"
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-lg border border-zinc-800 bg-zinc-900/50 px-3 py-2.5 text-sm text-zinc-300 outline-none transition-colors focus:border-zinc-600"
              >
                {LINGUAGENS.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleExplain}
              disabled={loading || !code.trim()}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-emerald-500 disabled:cursor-not-allowed disabled:opacity-40 sm:w-40"
            >
              {loading ? (
                <>
                  <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                  Explicando...
                </>
              ) : (
                "Explicar"
              )}
            </button>
          </div>

          <div className="w-full flex-1">
            {loading && !explanation && !error && (
              <div className="flex min-h-[160px] w-full flex-col items-center justify-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
                <svg className="h-6 w-6 animate-spin text-emerald-500" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                <p className="text-sm text-zinc-500">Analisando o código...</p>
              </div>
            )}

            {error && (
              <div className="min-h-[100px] w-full rounded-xl border border-red-900/50 bg-red-950/20 p-5">
                <p className="text-sm leading-relaxed text-red-400">{error}</p>
              </div>
            )}

            {explanation && !loading && !error && (
              <div className="w-full rounded-xl border border-zinc-800 bg-zinc-900/50 p-5 sm:p-6">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-zinc-400">Explicação</h2>
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300"
                  >
                    {copied ? (
                      <>
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                        Copiado
                      </>
                    ) : (
                      <>
                        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                        </svg>
                        Copiar
                      </>
                    )}
                  </button>
                </div>
                <div className="prose prose-invert prose-sm max-w-none leading-relaxed text-zinc-300">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{explanation}</ReactMarkdown>
                </div>
              </div>
            )}

            {!explanation && !loading && !error && (
              <div className="flex min-h-[120px] w-full items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-900/20 p-6">
                <p className="text-center text-sm text-zinc-600">
                  A explicação aparecerá aqui depois que você clicar em <strong className="text-zinc-500">Explicar</strong>
                </p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
