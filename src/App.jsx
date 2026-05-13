import { useState } from "react";

const QUICK_WORDS = [
  "arbejde","rejse","dejlig","derfor","måske","aftale",
  "forslag","selvom","alligevel","desværre","endelig","straks",
  "bestille","fortælle","hjælpe","færdig","heldig","forskellig",
  "savne","kærlighed","strand","skov","tog","bil"
];

async function lookupWord(word, direction) {
  const prompt = direction === "da-en"
    ? `You are a comprehensive Danish dictionary. For the Danish word "${word}", provide ALL of the following in this EXACT JSON format (no markdown, no extra text):
{
  "word": "${word}",
  "type": "verb/noun/adjective/adverb/conjunction/etc",
  "english": "main English meaning",
  "all_meanings": ["meaning 1", "meaning 2", "etc"],
  "pronunciation": "phonetic guide",
  "forms": {
    "present": "present tense (if verb)",
    "past": "past tense (if verb)",
    "perfect": "perfect tense (if verb)",
    "imperative": "imperative (if verb)",
    "singular_definite": "with -en/-et (if noun)",
    "plural": "plural form (if noun)",
    "plural_definite": "plural definite (if noun)",
    "comparative": "comparative (if adjective)",
    "superlative": "superlative (if adjective)",
    "neuter": "neuter form t-word (if adjective)"
  },
  "examples": [
    {"danish": "example sentence", "english": "translation"},
    {"danish": "example sentence 2", "english": "translation 2"}
  ],
  "related_words": ["related1", "related2"],
  "tip": "memory tip or usage note"
}`
    : `You are a comprehensive Danish dictionary. For the English word "${word}", find the Danish translation and provide ALL of the following in this EXACT JSON format (no markdown, no extra text):
{
  "word": "Danish word here",
  "type": "verb/noun/adjective/adverb/conjunction/etc",
  "english": "${word}",
  "all_meanings": ["Danish meaning 1", "Danish meaning 2"],
  "pronunciation": "phonetic guide for Danish word",
  "forms": {
    "present": "present tense (if verb)",
    "past": "past tense (if verb)",
    "perfect": "perfect tense (if verb)",
    "imperative": "imperative (if verb)",
    "singular_definite": "with -en/-et (if noun)",
    "plural": "plural form (if noun)",
    "plural_definite": "plural definite (if noun)",
    "comparative": "comparative (if adjective)",
    "superlative": "superlative (if adjective)",
    "neuter": "neuter form t-word (if adjective)"
  },
  "examples": [
    {"danish": "example sentence", "english": "translation"},
    {"danish": "example sentence 2", "english": "translation 2"}
  ],
  "related_words": ["related1", "related2"],
  "tip": "memory tip or usage note"
}`;

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      messages: [{ role: "user", content: prompt }]
    })
  });

  const data = await response.json();
  const text = data.content.map(i => i.text || "").join("");
  const clean = text.replace(/```json|```/g, "").trim();
  return JSON.parse(clean);
}

const typeColors = {
  verb: "#10b981", noun: "#3b82f6", adjective: "#ec4899",
  adverb: "#f59e0b", conjunction: "#8b5cf6", preposition: "#06b6d4",
  pronoun: "#f97316", default: "#6366f1"
};

function Badge({ label, color }) {
  return (
    <span style={{
      background: `${color}22`, color, border: `1px solid ${color}44`,
      borderRadius: "20px", padding: "3px 10px", fontSize: "11px",
      fontWeight: "700", letterSpacing: "0.5px", textTransform: "uppercase"
    }}>{label}</span>
  );
}

function FormRow({ label, value }) {
  if (!value || value === "N/A" || value === "" || value === "n/a") return null;
  return (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "8px 0", borderBottom: "1px solid #1e293b"
    }}>
      <span style={{ color: "#64748b", fontSize: "12px", fontWeight: "600", textTransform: "uppercase", letterSpacing: "0.5px" }}>{label}</span>
      <span style={{ color: "#e2e8f0", fontSize: "15px", fontWeight: "600" }}>{value}</span>
    </div>
  );
}

export default function App() {
  const [input, setInput] = useState("");
  const [direction, setDirection] = useState("da-en");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);

  async function search(word) {
    const w = (word || input).trim();
    if (!w) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const data = await lookupWord(w, direction);
      setResult(data);
      setHistory(prev => {
        const newH = [{ word: w, direction }, ...prev.filter(h => h.word !== w)].slice(0, 10);
        return newH;
      });
    } catch (e) {
      setError("Could not find this word. Please try again.");
    }
    setLoading(false);
  }

  const typeColor = result ? (typeColors[result.type] || typeColors.default) : "#6366f1";
  const hasVerb = result && (result.forms?.present || result.forms?.past || result.forms?.perfect);
  const hasNoun = result && (result.forms?.singular_definite || result.forms?.plural);
  const hasAdj = result && (result.forms?.comparative || result.forms?.superlative);

  return (
    <div style={{ minHeight: "100vh", background: "#0a0f1e", fontFamily: "'Georgia', serif", color: "#e2e8f0" }}>
      {/* Top bar */}
      <div style={{ background: "linear-gradient(90deg, #1e1b4b, #312e81)", padding: "16px", borderBottom: "1px solid #312e81" }}>
        <div style={{ textAlign: "center", marginBottom: "14px" }}>
          <div style={{ fontSize: "10px", letterSpacing: "5px", color: "#a78bfa", textTransform: "uppercase" }}>Complete Dictionary</div>
          <h1 style={{ margin: "4px 0 0", fontSize: "24px", color: "#fff", fontWeight: "bold" }}>🇩🇰 Dansk Ordbog</h1>
          <p style={{ margin: "2px 0 0", color: "#818cf8", fontSize: "12px" }}>All forms · All tenses · Examples · Any word</p>
        </div>

        {/* Direction */}
        <div style={{ display: "flex", background: "#0f0a2e", borderRadius: "10px", padding: "3px", marginBottom: "10px" }}>
          {[{ v: "da-en", l: "🇩🇰 Danish → English" }, { v: "en-da", l: "🇬🇧 English → Danish" }].map(d => (
            <button key={d.v} onClick={() => { setDirection(d.v); setResult(null); }}
              style={{
                flex: 1, padding: "9px 6px", border: "none", borderRadius: "8px", cursor: "pointer",
                fontSize: "12px", fontWeight: "700", transition: "all 0.2s",
                background: direction === d.v ? "#6d28d9" : "transparent",
                color: direction === d.v ? "#fff" : "#6366f1"
              }}>{d.l}</button>
          ))}
        </div>

        {/* Search */}
        <div style={{ display: "flex", gap: "8px" }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && search()}
            placeholder={direction === "da-en" ? "Type ANY Danish word..." : "Type ANY English word..."}
            style={{
              flex: 1, padding: "12px 14px", borderRadius: "10px",
              border: "1px solid #312e81", background: "#0f0a2e",
              color: "#e2e8f0", fontSize: "15px", outline: "none"
            }}
          />
          <button onClick={() => search()}
            style={{
              padding: "12px 18px", borderRadius: "10px", border: "none",
              background: "#6d28d9", color: "#fff", cursor: "pointer", fontSize: "18px", fontWeight: "bold"
            }}>→</button>
        </div>
      </div>

      <div style={{ padding: "14px" }}>

        {/* Quick words */}
        {!result && !loading && (
          <>
            <div style={{ color: "#475569", fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "10px" }}>Quick search</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "20px" }}>
              {QUICK_WORDS.map(w => (
                <button key={w} onClick={() => { setInput(w); search(w); }}
                  style={{
                    padding: "5px 12px", borderRadius: "20px", border: "1px solid #1e3a5f",
                    background: "#0f172a", color: "#60a5fa", cursor: "pointer", fontSize: "12px", fontWeight: "600"
                  }}>{w}</button>
              ))}
            </div>

            {history.length > 0 && (
              <>
                <div style={{ color: "#475569", fontSize: "11px", letterSpacing: "2px", textTransform: "uppercase", marginBottom: "10px" }}>Recent</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", marginBottom: "20px" }}>
                  {history.map((h, i) => (
                    <button key={i} onClick={() => { setInput(h.word); setDirection(h.direction); search(h.word); }}
                      style={{
                        padding: "5px 12px", borderRadius: "20px", border: "1px solid #1e293b",
                        background: "#111827", color: "#94a3b8", cursor: "pointer", fontSize: "12px"
                      }}>🕐 {h.word}</button>
                  ))}
                </div>
              </>
            )}

            <div style={{ background: "#0f172a", border: "1px solid #1e3a5f", borderRadius: "14px", padding: "16px" }}>
              <div style={{ color: "#3b82f6", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "10px" }}>✨ What this dictionary shows</div>
              {[
                ["🔤", "Verb forms", "present, past, perfect, imperative"],
                ["📦", "Noun forms", "singular, definite, plural, plural definite"],
                ["✨", "Adjective forms", "neuter, comparative, superlative"],
                ["💬", "Example sentences", "with English translation"],
                ["🔗", "Related words", "tap to look them up instantly"],
                ["💡", "Memory tips", "to help you remember"],
              ].map(([icon, title, desc]) => (
                <div key={title} style={{ display: "flex", gap: "10px", marginBottom: "8px" }}>
                  <span style={{ fontSize: "16px" }}>{icon}</span>
                  <div>
                    <span style={{ color: "#e2e8f0", fontSize: "13px", fontWeight: "600" }}>{title} </span>
                    <span style={{ color: "#64748b", fontSize: "12px" }}>{desc}</span>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Loading */}
        {loading && (
          <div style={{ textAlign: "center", padding: "50px 20px" }}>
            <div style={{ fontSize: "36px", marginBottom: "16px" }}>⚙️</div>
            <div style={{ color: "#6366f1", fontSize: "14px", fontWeight: "600" }}>Looking up all word forms...</div>
            <div style={{ color: "#475569", fontSize: "12px", marginTop: "6px" }}>tenses · plural · examples · tips</div>
          </div>
        )}

        {/* Error */}
        {error && (
          <div style={{ background: "#1f0a0a", border: "1px solid #7f1d1d", borderRadius: "12px", padding: "16px", color: "#fca5a5", textAlign: "center" }}>
            ⚠️ {error}
          </div>
        )}

        {/* Result */}
        {result && (
          <div>
            <button onClick={() => setResult(null)} style={{
              background: "none", border: "1px solid #1e293b", color: "#64748b",
              padding: "6px 12px", borderRadius: "8px", cursor: "pointer", fontSize: "12px", marginBottom: "14px"
            }}>← Back</button>

            {/* Main card */}
            <div style={{
              background: "linear-gradient(135deg, #0f172a, #1e1b4b)",
              border: `1px solid ${typeColor}44`, borderRadius: "16px", padding: "20px", marginBottom: "12px"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
                <div>
                  <div style={{ fontSize: "28px", fontWeight: "bold", color: "#f8fafc", lineHeight: 1 }}>{result.word}</div>
                  {result.pronunciation && (
                    <div style={{ color: "#64748b", fontSize: "13px", marginTop: "4px", fontStyle: "italic" }}>/{result.pronunciation}/</div>
                  )}
                </div>
                <Badge label={result.type} color={typeColor} />
              </div>

              <div style={{
                background: `${typeColor}15`, borderLeft: `3px solid ${typeColor}`,
                borderRadius: "0 10px 10px 0", padding: "10px 14px", marginBottom: "10px"
              }}>
                <div style={{ color: typeColor, fontSize: "11px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "4px" }}>
                  {direction === "da-en" ? "English meaning" : "Danish word"}
                </div>
                <div style={{ color: "#f1f5f9", fontSize: "16px", fontWeight: "600" }}>{result.english}</div>
              </div>

              {result.all_meanings?.length > 0 && (
                <div>
                  <div style={{ color: "#64748b", fontSize: "11px", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "6px" }}>All meanings</div>
                  {result.all_meanings.map((m, i) => (
                    <div key={i} style={{ display: "flex", gap: "8px", marginBottom: "4px" }}>
                      <span style={{ color: typeColor, fontWeight: "bold" }}>{i + 1}.</span>
                      <span style={{ color: "#cbd5e1", fontSize: "14px" }}>{m}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Verb forms */}
            {hasVerb && (
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "14px", padding: "16px", marginBottom: "12px" }}>
                <div style={{ color: "#10b981", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "12px" }}>🔤 Verb Forms</div>
                <FormRow label="Infinitive" value={`at ${result.word}`} />
                <FormRow label="Present" value={result.forms?.present} />
                <FormRow label="Past" value={result.forms?.past} />
                <FormRow label="Perfect" value={result.forms?.perfect} />
                <FormRow label="Imperative" value={result.forms?.imperative} />
              </div>
            )}

            {/* Noun forms */}
            {hasNoun && (
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "14px", padding: "16px", marginBottom: "12px" }}>
                <div style={{ color: "#3b82f6", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "12px" }}>📦 Noun Forms</div>
                <FormRow label="Singular" value={result.word} />
                <FormRow label="Singular definite" value={result.forms?.singular_definite} />
                <FormRow label="Plural" value={result.forms?.plural} />
                <FormRow label="Plural definite" value={result.forms?.plural_definite} />
              </div>
            )}

            {/* Adjective forms */}
            {hasAdj && (
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "14px", padding: "16px", marginBottom: "12px" }}>
                <div style={{ color: "#ec4899", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "12px" }}>✨ Adjective Forms</div>
                <FormRow label="Base form" value={result.word} />
                <FormRow label="Neuter (-t)" value={result.forms?.neuter} />
                <FormRow label="Comparative" value={result.forms?.comparative} />
                <FormRow label="Superlative" value={result.forms?.superlative} />
              </div>
            )}

            {/* Examples */}
            {result.examples?.length > 0 && (
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "14px", padding: "16px", marginBottom: "12px" }}>
                <div style={{ color: "#f59e0b", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "12px" }}>💬 Example Sentences</div>
                {result.examples.map((ex, i) => (
                  <div key={i} style={{ marginBottom: "12px", paddingBottom: "12px", borderBottom: i < result.examples.length - 1 ? "1px solid #1e293b" : "none" }}>
                    <div style={{ color: "#e2e8f0", fontSize: "14px", fontWeight: "600", marginBottom: "3px" }}>🇩🇰 {ex.danish}</div>
                    <div style={{ color: "#64748b", fontSize: "13px", fontStyle: "italic" }}>🇬🇧 {ex.english}</div>
                  </div>
                ))}
              </div>
            )}

            {/* Related words */}
            {result.related_words?.length > 0 && (
              <div style={{ background: "#0f172a", border: "1px solid #1e293b", borderRadius: "14px", padding: "16px", marginBottom: "12px" }}>
                <div style={{ color: "#8b5cf6", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "10px" }}>🔗 Related Words</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                  {result.related_words.map((w, i) => (
                    <button key={i} onClick={() => { setInput(w); search(w); }}
                      style={{
                        padding: "6px 14px", borderRadius: "20px", border: "1px solid #312e81",
                        background: "#0f0a2e", color: "#a78bfa", cursor: "pointer", fontSize: "13px"
                      }}>{w}</button>
                  ))}
                </div>
              </div>
            )}

            {/* Tip */}
            {result.tip && (
              <div style={{ background: "#0f2010", border: "1px solid #14532d", borderRadius: "14px", padding: "14px", marginBottom: "12px" }}>
                <div style={{ color: "#4ade80", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "1px", marginBottom: "6px" }}>💡 Memory Tip</div>
                <div style={{ color: "#86efac", fontSize: "13px", lineHeight: "1.6" }}>{result.tip}</div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
