import React, { useState, useMemo } from 'react';
import { INITIAL_CHARACTERS, INITIAL_LINKS } from './data';
import { CharacterNode, CharacterLink } from './types';
import { calculateSnaMetrics, calculateEIIndices, detectCommunities } from './utils/network';
import NetworkGraph from './components/NetworkGraph';
import CharacterList from './components/CharacterList';
import AnalysisPanel from './components/AnalysisPanel';
import TheoryPanel from './components/TheoryPanel';
import EditorPanel from './components/EditorPanel';
import { BookOpen, Network, BarChart3, Sparkles, HelpCircle, Shield, Layers, HelpCircle as HelpIcon, Filter, Calendar } from 'lucide-react';

export default function App() {
  // 1. Sandbox Model State
  const [characters, setCharacters] = useState<CharacterNode[]>(INITIAL_CHARACTERS);
  const [links, setLinks] = useState<CharacterLink[]>(INITIAL_LINKS);

  // 2. Active Screen Tabs
  const [activeTab, setActiveTab] = useState<'graph' | 'analysis' | 'theory' | 'editor'>('graph');

  // 3. Filtering States
  const [selectedSeasonEra, setSelectedSeasonEra] = useState<'all' | 'highschool' | 'metropolis' | 'justiceleague'>('all');
  const [selectedRelationType, setSelectedRelationType] = useState<string>('all');
  const [selectedCharacterId, setSelectedCharacterId] = useState<string | null>(null);

  // 4. Sandbox state modifiers
  const handleAddCharacter = (newChar: CharacterNode) => {
    setCharacters((prev) => [...prev, newChar]);
  };

  const handleAddLink = (newLink: CharacterLink) => {
    // Check if link already exists (same source/target or target/source)
    const existsIndex = links.findIndex((l) => {
      const s1 = typeof l.source === 'object' ? (l.source as any).id : l.source;
      const t1 = typeof l.target === 'object' ? (l.target as any).id : l.target;
      const s2 = typeof newLink.source === 'object' ? (newLink.source as any).id : newLink.source;
      const t2 = typeof newLink.target === 'object' ? (newLink.target as any).id : newLink.target;
      return (s1 === s2 && t1 === t2) || (s1 === t2 && t1 === s2);
    });

    if (existsIndex > -1) {
      // Overwrite/Update existing connection
      setLinks((prev) => {
        const copy = [...prev];
        copy[existsIndex] = newLink;
        return copy;
      });
    } else {
      setLinks((prev) => [...prev, newLink]);
    }
  };

  const handleDeleteCharacter = (charId: string) => {
    // Remove node
    setCharacters((prev) => prev.filter((c) => c.id !== charId));
    // Remove attached links
    setLinks((prev) => prev.filter((l) => {
      const s = typeof l.source === 'object' ? (l.source as any).id : l.source;
      const t = typeof l.target === 'object' ? (l.target as any).id : l.target;
      return s !== charId && t !== charId;
    }));
    if (selectedCharacterId === charId) {
      setSelectedCharacterId(null);
    }
  };

  const handleReset = () => {
    setCharacters(INITIAL_CHARACTERS);
    setLinks(INITIAL_LINKS);
    setSelectedCharacterId(null);
  };

  // 5. Compute filtered links based on Season/Era and type
  const activeLinks = useMemo(() => {
    return links.filter((link) => {
      const srcId = typeof link.source === 'object' ? (link.source as any).id : link.source;
      const tgtId = typeof link.target === 'object' ? (link.target as any).id : link.target;

      // Filter 1: Check if source and target characters exist in our active characters list (in case some were deleted)
      const srcExists = characters.some((c) => c.id === srcId);
      const tgtExists = characters.some((c) => c.id === tgtId);
      if (!srcExists || !tgtExists) return false;

      // Filter 2: Era segment checks
      if (selectedSeasonEra === 'highschool') {
        const matchesSeason = link.seasons.some((s) => s >= 1 && s <= 4);
        if (!matchesSeason) return false;
      } else if (selectedSeasonEra === 'metropolis') {
        const matchesSeason = link.seasons.some((s) => s >= 5 && s <= 7);
        if (!matchesSeason) return false;
      } else if (selectedSeasonEra === 'justiceleague') {
        const matchesSeason = link.seasons.some((s) => s >= 8 && s <= 10);
        if (!matchesSeason) return false;
      }

      // Filter 3: Relationship Type check
      if (selectedRelationType !== 'all' && link.type !== selectedRelationType) {
        return false;
      }

      return true;
    });
  }, [links, characters, selectedSeasonEra, selectedRelationType]);

  // Nodes are just the active characters
  const activeNodes = characters;

  // 6. Calculate SNA Metrics & Communities on the active subset
  const metrics = useMemo(() => {
    return calculateSnaMetrics(activeNodes, activeLinks);
  }, [activeNodes, activeLinks]);

  const communityMap = useMemo(() => {
    return detectCommunities(activeNodes, activeLinks);
  }, [activeNodes, activeLinks]);

  const eiResults = useMemo(() => {
    return calculateEIIndices(activeNodes, activeLinks);
  }, [activeNodes, activeLinks]);

  // Extract alignment-based homophily (alignment EI Index) for header status
  const alignmentEi = useMemo(() => {
    const found = eiResults.find(r => r.attribute.includes('Moralnost'));
    return found ? found.eiIndex : 0;
  }, [eiResults]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans" id="app-root">
      {/* 1. Header Banner */}
      <header className="bg-slate-950 border-b border-slate-800/80 sticky top-0 z-50 shadow-lg" id="app-header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
              <span className="font-mono text-[9px] font-bold tracking-widest text-[#f59e0b] uppercase bg-[#f59e0b]/10 border border-[#f59e0b]/20 px-2 py-0.5 rounded-full">
                SNA KOGNITIVNI PROJEKT
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1 flex items-center gap-2">
              ANALIZA LIKOVA I MEĐUSOBNIH ODNOSA U SERIJI SMALLVILLE
            </h1>
            <p className="text-slate-400 text-xs mt-1">
              Kompilacija mrežnih modela, pronalaska kohezivnih zajednica te sociološke analize homofilije u dugovječnoj seriji.
            </p>
          </div>

          {/* Quick Stats Header indicators */}
          <div className="flex items-center space-x-3 text-xs" id="header-mini-stats">
            <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-xl text-center min-w-[100px]">
              <span className="text-slate-500 block text-[9.5px] uppercase font-bold tracking-wider">Homofilija uloga</span>
              <span className="text-sm font-bold text-teal-400 font-mono mt-0.5 inline-block">
                {alignmentEi < 0 ? alignmentEi.toFixed(2) : `+${alignmentEi.toFixed(2)}`}
              </span>
            </div>
          </div>
        </div>

        {/* Dynamic Navigation row & Era filters combined */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-900 bg-slate-950 flex flex-col sm:flex-row sm:items-center sm:justify-between py-2 gap-4" id="navigation-and-filters">
          {/* Tabs */}
          <nav className="flex space-x-2 text-xs sm:text-sm font-semibold overflow-x-auto pb-1 sm:pb-0" id="main-navigation">
            <button
              onClick={() => setActiveTab('graph')}
              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeTab === 'graph'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
              id="nav-btn-graph"
            >
              <Network className="w-4 h-4" /> Graf i Likovi
            </button>
            <button
              onClick={() => setActiveTab('analysis')}
              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeTab === 'analysis'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
              id="nav-btn-analysis"
            >
              <BarChart3 className="w-4 h-4" /> Statistička Analiza
            </button>
            <button
              onClick={() => setActiveTab('theory')}
              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeTab === 'theory'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
              id="nav-btn-theory"
            >
              <BookOpen className="w-4 h-4" /> Metodologija (Završni rad)
            </button>
            <button
              onClick={() => setActiveTab('editor')}
              className={`px-4 py-2 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                activeTab === 'editor'
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
              id="nav-btn-editor"
            >
              <Sparkles className="w-4 h-4" /> Sandbox Mod
            </button>
          </nav>

          {/* Global Network filters active exclusively for relevant tabs (e.g. graph or analytics) */}
          <div className="flex items-center space-x-3 text-xs" id="global-filters-controls">
            {/* Era filter */}
            <div className="flex items-center space-x-2" id="era-filter">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span className="text-slate-500 font-medium">Razdoblje serije:</span>
              <select
                value={selectedSeasonEra}
                onChange={(e) => setSelectedSeasonEra(e.target.value as any)}
                className="bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-slate-200 outline-none focus:border-indigo-500"
                id="era-select"
              >
                <option value="all">Sve sezone (1-10)</option>
                <option value="highschool">Srednja škola (Sezone 1-4)</option>
                <option value="metropolis">Tranzicija i Metropolis (Sezone 5-7)</option>
                <option value="justiceleague">Daily Planet i Savez (Sezone 8-10)</option>
              </select>
            </div>

            {/* Type filter */}
            <div className="flex items-center space-x-2" id="type-filter">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                value={selectedRelationType}
                onChange={(e) => setSelectedRelationType(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-slate-200 outline-none focus:border-indigo-500"
                id="type-select"
              >
                <option value="all">Sve vrste odnosa</option>
                <option value="Prijateljstvo">Prijateljstva</option>
                <option value="Romansa">Romanse</option>
                <option value="Rivalstvo">Rivalstva</option>
                <option value="Obitelj">Obitelj</option>
                <option value="Savez">Savez</option>
                <option value="Neprijateljstvo">Neprijateljstva</option>
              </select>
            </div>
          </div>
        </div>
      </header>

      {/* 2. Main Content Body Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8" id="app-main-content">
        
        {/* TAB 1: GRAPH & CHARACTER BROWSER */}
        {activeTab === 'graph' && (
          <div className="space-y-6" id="tab-graph-view">
            {/* Split viewport: D3 Network Graphic + Details panel underneath or side by side */}
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6" id="graph-split-view">
              {/* D3 Graphical container */}
              <div className="xl:col-span-7 h-[500px]" id="d3-graph-box">
                <NetworkGraph
                  nodes={activeNodes}
                  links={activeLinks}
                  selectedCharacterId={selectedCharacterId}
                  onSelectCharacter={setSelectedCharacterId}
                  communityMap={communityMap}
                />
              </div>

              {/* Quick Summary Sidebar of network attributes */}
              <div className="xl:col-span-5 bg-slate-950 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between" id="quick-indicators-box">
                <div className="space-y-4">
                  <div className="border-b border-sidebar border-slate-800 pb-2">
                    <h3 className="font-bold text-white text-sm flex items-center gap-2">
                      <Layers className="w-4.5 h-4.5 text-indigo-400" /> Detektirani mrežni parametri
                    </h3>
                    <p className="text-slate-400 text-[11px] mt-0.5">Automatska kognitivna očitanja za učitanu podskupinu</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3" id="quick-grid-stats">
                    <div className="p-3 bg-slate-900 border border-slate-800/80 rounded-xl">
                      <span className="text-slate-500 text-[10px] block font-bold uppercase">Gustoća (Density)</span>
                      <span className="text-lg font-mono font-bold text-slate-100">
                        {((activeLinks.length / (activeNodes.length > 1 ? (activeNodes.length * (activeNodes.length - 1)) / 2 : 1)) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="p-3 bg-slate-900 border border-slate-800/80 rounded-xl">
                      <span className="text-slate-500 text-[10px] block font-bold uppercase">Zajednice vijeća</span>
                      <span className="text-lg font-mono font-bold text-indigo-400">
                        {Array.from(new Set(communityMap.values())).length} skupine
                      </span>
                    </div>
                  </div>

                  {/* Informational callout on selected era to understand Smallville lore */}
                  <div className="p-3.5 bg-slate-900/60 border border-slate-800/60 rounded-xl text-xs text-slate-400 leading-relaxed" id="era-lore-explainer">
                    <span className="font-semibold text-slate-200 block mb-1">
                      {selectedSeasonEra === 'all' && '📚 Cjelokupan Smallville ep (Sezone 1-10)'}
                      {selectedSeasonEra === 'highschool' && '🎒 Srednjoškolsko doba (Sezone 1-4)'}
                      {selectedSeasonEra === 'metropolis' && '🏢 Doba Luthora i Tranzicija (Sezone 5-7)'}
                      {selectedSeasonEra === 'justiceleague' && '🦸‍♂️ Daily Planet i Savez Heroja (Sezone 8-10)'}
                    </span>
                    {selectedSeasonEra === 'all' && 'Mreža obuhvaća cjelovitu sliku odnosa. Vidi se stabilnost obitelji Kent, širenje baze Watchtower te tragičan razvoj neprijateljstva s Lexom.'}
                    {selectedSeasonEra === 'highschool' && 'U ranoj fazi Clark živi na obiteljskoj farmi sa svojim posvojiteljima i potajno voli Lanu Lang. Lex Luthor mu je još uvijek odani prijatelj i zaštitnik.'}
                    {selectedSeasonEra === 'metropolis' && 'Fokus se seli u Metropolis. Brak Lexa i Lane, sumnje dosežu vrhunac, a Clark se bori s gubitkom oca i započinje rad s Lois na Daily Planetu.'}
                    {selectedSeasonEra === 'justiceleague' && 'Završno razdoblje. Clark preuzima obveze superheroja, stvara Justice League s Oliverom, bori se s novim prijetnjama i stupa u brak s Lois.'}
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-800 text-[11px] text-slate-500 italic leading-snug">
                  📌 Savjet: Koristite filtre gore za promatranje promjena u grafu kako likovi mijenjaju saveze, prerastaju u neprijatelje ili započinju romanse kroz 10 godina emitiranja serije.
                </div>
              </div>
            </div>

            {/* Comprehensive Detail Grid: browser of characters and full details */}
            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-md" id="full-character-details-wrapper">
              <CharacterList
                characters={activeNodes}
                links={activeLinks}
                selectedId={selectedCharacterId}
                onSelect={setSelectedCharacterId}
                metrics={metrics}
              />
            </div>
          </div>
        )}

        {/* TAB 2: ANALYTICAL CHARTS & HOMOPHILY */}
        {activeTab === 'analysis' && (
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-md text-slate-800" id="tab-analysis-view">
            <AnalysisPanel
              characters={activeNodes}
              links={activeLinks}
              metrics={metrics}
              eiResults={eiResults}
            />
          </div>
        )}

        {/* TAB 3: THEORETICAL GUIDE & DOCUMENTATION */}
        {activeTab === 'theory' && (
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-md" id="tab-theory-view">
            <TheoryPanel />
          </div>
        )}

        {/* TAB 4: SANDBOX EXPERIMENTAL EDITOR */}
        {activeTab === 'editor' && (
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 shadow-md text-slate-800" id="tab-editor-view">
            <EditorPanel
              characters={characters}
              onAddCharacter={handleAddCharacter}
              onAddLink={handleAddLink}
              onReset={handleReset}
              onDeleteCharacter={handleDeleteCharacter}
            />
          </div>
        )}

      </main>

      {/* 3. Footer */}
      <footer className="bg-slate-950 border-t border-slate-800/80 py-6 mt-12 text-center text-xs text-slate-500" id="app-footer">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p>© 2026 Google AI Studio Build • Mrežna analiza likova i homofilije u seriji Smallville.</p>
          <p className="text-[10px] text-slate-600 font-mono">
            Projekt inspiriran završnim radovima iz područja analize socijalnih mreža (SNA). Izgrađeno uz visoku preciznost, D3 vizualizaciju i Recharts analitiku.
          </p>
        </div>
      </footer>
    </div>
  );
}
