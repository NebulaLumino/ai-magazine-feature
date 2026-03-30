"use client";
import { useState } from "react";
const PUBLICATIONS = ["Vogue", "The Atlantic", "National Geographic", "Wired", "Rolling Stone", "Time", "GQ", "Forbes", "The New Yorker", "Vanity Fair", "Esquire", "Architectural Digest", "Bon Appétit", "Travel + Leisure"];
const ARTICLE_TYPES = ["Feature Story", "Profile / Interview", "Investigative Report", "Trend Piece", "How-To / Guide", "Personal Essay", "Review", "Roundup / Listicle", "Opinion / Op-Ed", "Photo Essay"];

function renderMarkdown(text: string) {
  return text.split("\n").map((line, i) => {
    const t = line.trim();
    if (!t) return <div key={i} className="h-2" />;
    if (t.startsWith("## ")) return <h2 key={i} className="text-xl font-bold text-white mt-7 mb-3">{t.replace("## ","")}</h2>;
    if (t.startsWith("### ")) return <h3 key={i} className="text-base font-bold text-orange-300 mt-4 mb-2">{t.replace("### ","")}</h3>;
    if (t.startsWith("- ")) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1 list-disc">{t.replace("- ","")}</li>;
    if (/^\d+\.\s/.test(t)) return <li key={i} className="text-slate-300 text-sm ml-4 mb-1 list-decimal">{t.replace(/^\d+\.\s/,"")}</li>;
    if (t.startsWith("**")) return <p key={i} className="text-orange-200 text-sm font-semibold mt-3 mb-1">{t.replace(/\*\*/g,"")}</p>;
    return <p key={i} className="text-slate-300 text-sm leading-relaxed mb-1">{t}</p>;
  });
}

export default function Home() {
  const [topic, setTopic] = useState("");
  const [publication, setPublication] = useState("Vogue");
  const [articleType, setArticleType] = useState("Feature Story");
  const [angle, setAngle] = useState("");
  const [loading, setLoading] = useState(false);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    if (!topic.trim()) { setError("Please enter an article topic."); return; }
    setError(""); setLoading(true); setOutput("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `You are an expert magazine journalist and feature writer. Generate a complete magazine feature article with headlines and supporting content.\n\nTopic: ${topic}\nPublication: ${publication}\nArticle Type: ${articleType}\nUnique Angle: ${angle}\n\nProvide:\n1. **Headline** (compelling, editorial-quality)\n2. **Deck / Subheadline** (supporting title)\n3. **Standfirst / Lead Paragraph** (compelling opening that hooks readers)\n4. **Article Body** (structured sections with subheadings, ~600-800 words of engaging prose)\n5. **Pull Quotes** (2-3 impactful quotes to highlight)\n6. **Closing / Conclusion** paragraph\n7. **Suggested Illustrations / Photo Captions** (for editorial layout)\n8. **SEO-Friendly Online Headline** (alternative for web version)\n\nWrite with the sophistication expected of ${publication}. Format in clean markdown.`
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setOutput(data.output || data.text || "");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center text-xl">📰</div>
            <h1 className="text-3xl font-bold">AI Magazine Feature</h1>
          </div>
          <p className="text-slate-400 text-sm">Generate editorial-quality magazine feature articles with headlines and body copy.</p>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Article Topic</label>
            <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="The quiet revolution happening in regenerative farming" className="w-full bg-slate-800/60 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Publication</label>
              <select value={publication} onChange={e => setPublication(e.target.value)} className="w-full bg-slate-800/60 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500">
                {PUBLICATIONS.map(p => <option key={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Article Type</label>
              <select value={articleType} onChange={e => setArticleType(e.target.value)} className="w-full bg-slate-800/60 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm focus:outline-none focus:ring-2 focus:ring-orange-500">
                {ARTICLE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Unique Angle / Angle to Pursue (optional)</label>
            <input value={angle} onChange={e => setAngle(e.target.value)} placeholder="Focus on the human stories of farmers transitioning, economic risks involved" className="w-full bg-slate-800/60 border border-slate-700 rounded-xl px-4 py-3 text-white text-sm placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-orange-500" />
          </div>

          {error && <div className="bg-red-900/30 border border-red-700 rounded-xl px-4 py-3 text-red-300 text-sm">{error}</div>}

          <button onClick={handleGenerate} disabled={loading}
            className="w-full bg-orange-600 hover:bg-orange-500 disabled:bg-orange-800 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2">
            {loading ? <><span className="animate-spin">◌</span> Writing Feature...</> : "📰 Generate Magazine Feature"}
          </button>
        </div>

        {output && (
          <div className="mt-8 bg-slate-800/40 border border-slate-700 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-orange-300">Your Magazine Feature</h2>
              <button onClick={() => navigator.clipboard.writeText(output)} className="text-xs text-slate-400 hover:text-white bg-slate-700 px-3 py-1.5 rounded-lg transition-colors">Copy</button>
            </div>
            <div className="space-y-1">{renderMarkdown(output)}</div>
          </div>
        )}
      </div>
    </div>
  );
}
