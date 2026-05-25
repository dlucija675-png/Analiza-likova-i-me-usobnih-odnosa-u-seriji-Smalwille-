import React, { useState, useMemo } from 'react';
import { CharacterNode, CharacterLink } from '../types';
import { CalculatedMetrics, EIIndexResult } from '../utils/network';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { BarChart3, TrendingUp, Grid, Shield, Info, Network, AlertCircle } from 'lucide-react';

interface AnalysisPanelProps {
  characters: CharacterNode[];
  links: CharacterLink[];
  metrics: CalculatedMetrics;
  eiResults: EIIndexResult[];
}

const METRIC_LABELS: Record<string, string> = {
  degree: 'Stupanj centralnosti (Broj izravnih veza)',
  betweenness: 'Centralnost posredništva (Betweenness)',
  closeness: 'Centralnost bliskosti (Closeness)',
};

const STATS_EXPLAINERS: Record<string, string> = {
  degree: 'Predstavlja broj izravnih veza lika. Pokazuje koji je lik najaktivniji i najviše povezan.',
  betweenness: 'Pokazuje koji lik ima funkciju "mosta" (predvodnika) između inače nepovezanih skupina u mreži.',
  closeness: 'Mjerilo brzine pristupa svim ostalim likovima. Veći postotak znači da lik lakše može stupiti u kontakt sa svima.',
};

const CHART_COLORS = ['#3b82f6', '#f43f5e', '#f59e0b', '#10b981', '#8b5cf6', '#ec4899'];

export default function AnalysisPanel({
  characters,
  links,
  metrics,
  eiResults,
}: AnalysisPanelProps) {
  const [selectedMetric, setSelectedMetric] = useState<'degree' | 'betweenness' | 'closeness'>('degree');

  // 1. Prepare data for Centrality Scores list & chart
  const centralityData = useMemo(() => {
    return Object.values(metrics)
      .map((m) => {
        const char = characters.find((c) => c.id === m.id);
        const name = char ? char.name : m.id;
        
        let score = 0;
        let normScore = 0;
        if (selectedMetric === 'degree') {
          score = m.degree;
          normScore = m.normalizedDegree;
        } else if (selectedMetric === 'betweenness') {
          score = m.betweenness;
          normScore = m.normalizedBetweenness;
        } else if (selectedMetric === 'closeness') {
          score = m.closeness;
          normScore = m.normalizedCloseness;
        }

        return {
          id: m.id,
          name,
          Raw: Number(score.toFixed(2)),
          Normalizirano: Number((normScore * 100).toFixed(0)), // Keep as %
        };
      })
      .sort((a, b) => b.Raw - a.Raw);
  }, [metrics, characters, selectedMetric]);

  // 2. Prepare data for Attribute Proportions (e.g. alignment distribution)
  const alignmentDistribution = useMemo(() => {
    const counts: Record<string, number> = {};
    characters.forEach((c) => {
      counts[c.alignment] = (counts[c.alignment] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [characters]);

  // 3. Prepare network metrics (density etc)
  const networkDensity = useMemo(() => {
    const n = characters.length;
    if (n <= 1) return 0;
    const maxLinks = (n * (n - 1)) / 2;
    return (links.length / maxLinks) * 100; // Returns percentage
  }, [characters, links]);

  const avgDegree = useMemo(() => {
    if (characters.length === 0) return 0;
    return (links.length * 2) / characters.length;
  }, [characters, links]);

  // Homophily Interpretation Croatian Generator
  const getHomophilyInterpretation = (val: number) => {
    if (val < -0.3) {
      return {
        label: 'Izražena Homofilija (Isti se udružuju s istima)',
        desc: 'Likovi stvaraju veze pretežito unutar svojih vlastitih kategorija. Mreža je visoko segregirana i grupirana.',
        color: 'text-amber-600 bg-amber-50 border-amber-100',
      };
    } else if (val > 0.3) {
      return {
        label: 'Izražena Heterofilija (Suprotnosti se privlače)',
        desc: 'Veći broj veza stvara se s likovima iz drugih skupina. Ovo ukazuje na visoku međuzavisnost i premošćivanje razlika.',
        color: 'text-emerald-700 bg-emerald-50 border-emerald-100',
      };
    } else {
      return {
        label: 'Uravnotežen trend (Nasumične veze)',
        desc: 'Veze u mreži se formiraju slobodno, bez izraženijih preferencija prema sličnosti ili različitosti u dotičnom obilježju.',
        color: 'text-sky-600 bg-slate-50 border-slate-100',
      };
    }
  };

  return (
    <div className="space-y-6" id="analysis-panel-root">
      
      {/* 1. Global Network Aggregates */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="network-indicators-grid">
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm text-center">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Broj čvorova (Likova)</div>
          <div className="text-3xl font-extrabold text-slate-800 mt-1">{characters.length}</div>
          <div className="text-[10px] text-slate-400 mt-1 font-medium">Svi ključni akteri Smallvillea</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm text-center">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Broj veza (Relations)</div>
          <div className="text-3xl font-extrabold text-slate-800 mt-1">{links.length}</div>
          <div className="text-[10px] text-slate-400 mt-1 font-medium">Aktivni odnosi u odabranom filtru</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm text-center">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Gustoća mreže (Density)</div>
          <div className="text-3xl font-extrabold text-slate-800 mt-1">{networkDensity.toFixed(1)}%</div>
          <div className="text-[10px] text-slate-400 mt-1 font-medium">Ostvareno od mogućih veza</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm text-center">
          <div className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Prosječni stupanj</div>
          <div className="text-3xl font-extrabold text-slate-800 mt-1">{avgDegree.toFixed(2)}</div>
          <div className="text-[10px] text-slate-400 mt-1 font-medium">Prosječan broj kontakata po liku</div>
        </div>
      </div>

      {/* 2. Main SNA Indicators and Graphs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="charts-main-grid">
        {/* Centrality Chart Panel */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col space-y-4" id="centrality-chart-panel">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-800 text-base flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-indigo-500" /> Profiliranje utjecaja likova
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">Analiza mrežne centralnosti na temelju graf algoritama</p>
            </div>

            {/* Selector buttons */}
            <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-semibold self-start" id="metric-selectors">
              {(['degree', 'betweenness', 'closeness'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setSelectedMetric(m)}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    selectedMetric === m
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                  id={`metric-btn-${m}`}
                >
                  {m === 'degree' ? 'Stupanj' : m === 'betweenness' ? 'Posredništvo' : 'Bliskost'}
                </button>
              ))}
            </div>
          </div>

          {/* Explainer note */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600 leading-relaxed flex items-start gap-2" id="metric-explainer-box">
            <Info className="w-4 h-4 text-indigo-500 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold text-slate-800">{METRIC_LABELS[selectedMetric]}: </span>
              {STATS_EXPLAINERS[selectedMetric]}
            </div>
          </div>

          {/* Recharts Bar chart */}
          <div className="h-[280px] w-full" id="centrality-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={centralityData}
                margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
              >
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} interval={0} angle={-35} textAnchor="end" />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} unit="%" />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', fontFamily: 'sans-serif' }}
                  formatter={(value, name) => [`${value}%`, name]}
                />
                <Bar dataKey="Normalizirano" name="Relativni utjecaj" fill="#4f46e5" radius={[4, 4, 0, 0]}>
                  {centralityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Demographic Proportions Panel */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between space-y-4" id="demographic-proportions-panel">
          <div>
            <h3 className="font-semibold text-slate-800 text-base flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-500" /> Distribucija uloga (Moral)
            </h3>
            <p className="text-slate-400 text-xs mt-0.5">Zastupljenost heroja i zlikovaca</p>
          </div>

          <div className="h-[180px] w-full flex items-center justify-center relative" id="pie-chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={alignmentDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {alignmentDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.name === 'Heroj' ? '#3b82f6' : entry.name === 'Zlikovac' ? '#ef4444' : '#64748b'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Custom stats list */}
          <div className="space-y-2 text-xs font-semibold" id="pie-legend">
            {alignmentDistribution.map((entry, index) => {
              const color = entry.name === 'Heroj' ? 'bg-[#3b82f6]' : entry.name === 'Zlikovac' ? 'bg-[#ef4444]' : 'bg-[#64748b]';
              return (
                <div key={entry.name} className="flex items-center justify-between p-2 bg-slate-50 border border-slate-100 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${color}`} />
                    <span className="text-slate-600">{entry.name}s</span>
                  </div>
                  <span className="text-slate-800 font-mono">
                    {entry.value} ({((entry.value / characters.length) * 100).toFixed(0)}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Homophily & E-I Indices Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4" id="homophily-section">
        <div>
          <h3 className="font-semibold text-slate-800 text-base flex items-center gap-2">
            <Network className="w-5 h-5 text-teal-500" /> Analiza homofilije u Smallvilleu (E-I Indeks)
          </h3>
          <p className="text-slate-400 text-xs mt-0.5">
            Analiza sklona povezivanju sličnih likova. Izračunava se preko Krackhardtovog E-I (External-Internal) indeksa koji se kreće od <strong>-1.00</strong> (čista izolacija/homofilija) do <strong>+1.00</strong> (čista heterofilija).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5" id="ei-index-cards">
          {eiResults.map((result, idx) => {
            const interpret = getHomophilyInterpretation(result.eiIndex);
            return (
              <div
                key={idx}
                className="p-5 rounded-2xl border border-slate-100/80 bg-slate-50/50 flex flex-col justify-between space-y-4 shadow-sm"
                id={`ei-card-${idx}`}
              >
                <div className="space-y-1">
                  <span className="px-2 py-0.5 font-mono text-[9px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-md">
                    SNA METRIKA
                  </span>
                  <h4 className="font-bold text-slate-800 text-sm mt-1">{result.attribute}</h4>
                  <p className="text-slate-500 text-xs leading-relaxed">{result.description}</p>
                </div>

                {/* Meter graphic */}
                <div className="bg-white p-3.5 rounded-xl border border-slate-100 flex flex-col items-center">
                  <div className="text-xs text-slate-400 uppercase tracking-widest font-semibold font-mono">E-I INDEX</div>
                  <div className="text-2xl font-black text-indigo-600 mt-1 font-mono">
                    {result.eiIndex > 0 ? `+${result.eiIndex.toFixed(2)}` : result.eiIndex.toFixed(2)}
                  </div>
                  
                  {/* Gauge line visual */}
                  <div className="w-full bg-slate-100 h-1.5 rounded-full mt-3 relative overflow-hidden">
                    {/* Progress starting from center (for positive or negative values) */}
                    <div
                      className={`h-full rounded-full transition-all absolute ${result.eiIndex < 0 ? 'bg-amber-400 right-[50%]' : 'bg-emerald-400 left-[50%]'}`}
                      style={{
                        width: `${Math.abs(result.eiIndex) * 50}%`
                      }}
                    />
                    <div className="absolute left-[50%] top-0 w-0.5 h-full bg-slate-400" />
                  </div>
                  <div className="w-full flex justify-between text-[8px] text-slate-400 font-bold mt-1.5 font-mono px-0.5">
                    <span>HOMOFILIJA (-1)</span>
                    <span>HETERO (1)</span>
                  </div>
                </div>

                {/* Interpretation */}
                <div className={`p-3 rounded-xl border text-xs leading-relaxed ${interpret.color}`} id={`interpret-box-${idx}`}>
                  <div className="font-bold flex items-center gap-1.5 mb-1 text-[11px]">
                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                    {interpret.label}
                  </div>
                  <span className="text-[11px] block text-slate-600 leading-snug">{interpret.desc}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
