import React, { useState } from 'react';
import { CharacterNode, CharacterLink, SpeciesType, AlignmentType, OriginType } from '../types';
import { Shield, Skull, Heart, Award, HelpCircle, Star, User, Users, MapPin, Zap, Info, Search } from 'lucide-react';

interface CharacterListProps {
  characters: CharacterNode[];
  links: CharacterLink[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  metrics: {
    [nodeId: string]: {
      degree: number;
      closeness: number;
      betweenness: number;
      normalizedDegree: number;
      normalizedCloseness: number;
      normalizedBetweenness: number;
    };
  };
}

const SPECIES_BADGES: Record<SpeciesType, string> = {
  Kryptonac: 'bg-red-50 text-red-700 border-red-200',
  Čovjek: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  'Meteor-Infect': 'bg-lime-50 text-lime-700 border-lime-200',
  Klon: 'bg-sky-50 text-sky-700 border-sky-200',
  Kandorac: 'bg-purple-50 text-purple-700 border-purple-200',
};

const ALIGNMENT_BADGES: Record<AlignmentType, { bg: string, icon: any }> = {
  Heroj: { bg: 'bg-blue-600 text-white', icon: Shield },
  Neutralan: { bg: 'bg-slate-500 text-white', icon: HelpCircle },
  Zlikovac: { bg: 'bg-red-600 text-white', icon: Skull },
};

export default function CharacterList({
  characters,
  links,
  selectedId,
  onSelect,
  metrics,
}: CharacterListProps) {
  const [search, setSearch] = useState('');
  const [filterSpecies, setFilterSpecies] = useState<string>('all');
  const [filterAlignment, setFilterAlignment] = useState<string>('all');

  const selectedChar = characters.find((c) => c.id === selectedId);

  // Filter list of character cards on left
  const filteredChars = characters.filter((c) => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) || 
                          c.actor.toLowerCase().includes(search.toLowerCase());
    const matchesSpecies = filterSpecies === 'all' || c.species === filterSpecies;
    const matchesAlignment = filterAlignment === 'all' || c.alignment === filterAlignment;
    return matchesSearch && matchesSpecies && matchesAlignment;
  });

  // Calculate direct relationships of selected character
  const charRelations = selectedId
    ? links.filter((link) => {
        const srcId = typeof link.source === 'object' ? (link.source as any).id : link.source;
        const tgtId = typeof link.target === 'object' ? (link.target as any).id : link.target;
        return srcId === selectedId || tgtId === selectedId;
      })
    : [];

  const getPartnerNode = (link: CharacterLink) => {
    const srcId = typeof link.source === 'object' ? (link.source as any).id : link.source;
    const tgtId = typeof link.target === 'object' ? (link.target as any).id : link.target;
    const partnerId = srcId === selectedId ? tgtId : srcId;
    return characters.find((c) => c.id === partnerId);
  };

  const getRelationIcon = (type: string) => {
    switch (type) {
      case 'Romansa': return <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />;
      case 'Obitelj': return <Users className="w-4 h-4 text-blue-500" />;
      case 'Savez': return <Award className="w-4 h-4 text-purple-500" />;
      case 'Rivalstvo': return <Zap className="w-4 h-4 text-amber-500" />;
      case 'Neprijateljstvo': return <Skull className="w-4 h-4 text-red-500" />;
      default: return <User className="w-4 h-4 text-slate-500" />;
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full" id="character-list-grid">
      {/* Sidebar Character Browser */}
      <div className="lg:col-span-5 flex flex-col space-y-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm" id="sidebar-browser">
        <div className="space-y-3">
          <h3 className="font-semibold text-slate-800 text-lg flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-500" /> Imenik likova ({filteredChars.length})
          </h3>
          
          {/* Quick Search */}
          <div className="relative" id="character-search-wrapper">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Pretraži lika ili glumca..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:bg-white transition-all"
              id="char-search-input"
            />
          </div>

          {/* Quick Filters */}
          <div className="grid grid-cols-2 gap-2 text-xs" id="quick-filters">
            <div>
              <label className="block text-slate-500 mb-1 font-medium">Vrsta</label>
              <select
                value={filterSpecies}
                onChange={(e) => setFilterSpecies(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-300"
                id="filter-species-select"
              >
                <option value="all">Sve vrste</option>
                <option value="Kryptonac">Kryptonci</option>
                <option value="Čovjek">Ljudi</option>
                <option value="Meteor-Infect">Meteor-Infected</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-500 mb-1 font-medium">Uloga</label>
              <select
                value={filterAlignment}
                onChange={(e) => setFilterAlignment(e.target.value)}
                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-300"
                id="filter-alignment-select"
              >
                <option value="all">Sve uloge</option>
                <option value="Heroj">Heroj</option>
                <option value="Neutralan">Neutralan</option>
                <option value="Zlikovac">Zlikovac</option>
              </select>
            </div>
          </div>
        </div>

        {/* Actionable List */}
        <div className="flex-1 max-h-[460px] overflow-y-auto space-y-2 pr-1" id="characters-scroll-area">
          {filteredChars.map((char) => {
            const isSelected = char.id === selectedId;
            const charMetrics = metrics[char.id] || { degree: 0 };
            const AlignIcon = ALIGNMENT_BADGES[char.alignment]?.icon || User;
            
            return (
              <button
                key={char.id}
                onClick={() => onSelect(isSelected ? null : char.id)}
                className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-50 border-indigo-200 ring-2 ring-indigo-500/20'
                    : 'bg-white hover:bg-slate-50 border-slate-100 hover:border-slate-200'
                }`}
                id={`btn-char-${char.id}`}
              >
                <div className="flex items-center space-x-3">
                  {/* Miniature Avatar Placeholder */}
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white shadow-sm ${
                    char.alignment === 'Heroj' ? 'bg-blue-500' : char.alignment === 'Zlikovac' ? 'bg-rose-500' : 'bg-slate-500'
                  }`} id={`avatar-${char.id}`}>
                    {char.name.split(' ').map((p) => p[0]).join('')}
                  </div>

                  <div>
                    <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-1.5">
                      {char.name}
                      <AlignIcon className={`w-3.5 h-3.5 ${
                        char.alignment === 'Heroj' ? 'text-blue-500' : char.alignment === 'Zlikovac' ? 'text-rose-500' : 'text-slate-500'
                      }`} />
                    </h4>
                    <p className="text-slate-400 font-mono text-[11px] mt-0.5">{char.actor}</p>
                  </div>
                </div>

                <div className="text-right" id={`metrics-badge-${char.id}`}>
                  <span className="font-mono text-xs font-semibold text-slate-500 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md">
                    Veza: {charMetrics.degree}
                  </span>
                </div>
              </button>
            );
          })}
          {filteredChars.length === 0 && (
            <div className="text-center py-12 text-slate-400 text-sm italic" id="empty-results">
              Nema rezultata za zadane filtre.
            </div>
          )}
        </div>
      </div>

      {/* Profile Detail bento grid */}
      <div className="lg:col-span-7" id="profile-details-area">
        {selectedChar ? (
          <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 space-y-6 flex flex-col h-full justify-between" id="full-profile-card">
            
            {/* Header info */}
            <div className="space-y-4" id="profile-header-info">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="flex items-center space-x-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg text-white shadow-md ${
                    selectedChar.alignment === 'Heroj' ? 'bg-blue-600' : selectedChar.alignment === 'Zlikovac' ? 'bg-rose-600' : 'bg-slate-600'
                  }`}>
                    {selectedChar.name.split(' ').map((p) => p[0]).join('')}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-800 tracking-tight">{selectedChar.name}</h2>
                    <p className="text-slate-500 text-sm font-medium">Glumi: {selectedChar.actor}</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2" id="profile-badges">
                  <span className={`px-2.5 py-1 rounded-full border text-xs font-semibold ${SPECIES_BADGES[selectedChar.species]}`}>
                    {selectedChar.species}
                  </span>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold flex items-center gap-1 ${ALIGNMENT_BADGES[selectedChar.alignment]?.bg}`}>
                    {React.createElement(ALIGNMENT_BADGES[selectedChar.alignment]?.icon, { className: 'w-3.5 h-3.5' })}
                    {selectedChar.alignment}
                  </span>
                  <span className="px-2.5 py-1 bg-slate-100 border border-slate-200 text-slate-700 rounded-full text-xs font-semibold flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500" />
                    {selectedChar.origin}
                  </span>
                </div>
              </div>

              {/* Description */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 text-slate-600 text-sm leading-relaxed" id="profile-desc bg">
                <span className="font-semibold text-slate-800 block mb-1">Pozadina lika:</span>
                {selectedChar.description}
              </div>
            </div>

            {/* Network Centrality Scores for Selected Character */}
            <div className="space-y-3" id="profile-centrality">
              <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-1.5 border-b border-slate-100 pb-2">
                <Info className="w-4 h-4 text-indigo-500" /> Mjere mrežne pozicije lika
              </h4>
              <div className="grid grid-cols-3 gap-3 text-center" id="character-specific-sna-grid">
                <div className="p-3 bg-indigo-50/50 rounded-xl border border-indigo-100/30">
                  <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Stupanj centralnosti</div>
                  <div className="text-xl font-bold text-indigo-600 mt-1">{(metrics[selectedChar.id]?.normalizedDegree * 100).toFixed(0)}%</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Veza: {metrics[selectedChar.id]?.degree}</div>
                </div>
                <div className="p-3 bg-violet-50/50 rounded-xl border border-violet-100/30">
                  <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Bliskost (Closeness)</div>
                  <div className="text-xl font-bold text-violet-600 mt-1">{(metrics[selectedChar.id]?.normalizedCloseness * 100).toFixed(0)}%</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Dosegljivost u mreži</div>
                </div>
                <div className="p-3 bg-rose-50/50 rounded-xl border border-rose-100/30">
                  <div className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Posredništvo (Between)</div>
                  <div className="text-xl font-bold text-rose-600 mt-1">{(metrics[selectedChar.id]?.normalizedBetweenness * 100).toFixed(0)}%</div>
                  <div className="text-[10px] text-slate-400 mt-0.5">Premosnik podskupina</div>
                </div>
              </div>
            </div>

            {/* Direct relationships connections */}
            <div className="space-y-3 pt-4 border-t border-slate-100" id="profile-relations">
              <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-500" /> Izravni odnosi s drugima ({charRelations.length})
              </h4>
              
              <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1" id="profile-relations-list">
                {charRelations.map((l, idx) => {
                  const partner = getPartnerNode(l);
                  if (!partner) return null;

                  return (
                    <div
                      key={idx}
                      onClick={() => onSelect(partner.id)}
                      className="group flex flex-col p-3 bg-white hover:bg-slate-50 border border-slate-100 hover:border-slate-200 rounded-xl transition-all cursor-pointer"
                      id={`relation-row-${idx}`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2.5">
                          <span className="p-1 px-2.5 bg-slate-50 group-hover:bg-indigo-50 text-slate-600 group-hover:text-indigo-600 text-[10px] font-bold rounded-lg transition-colors">
                            {partner.name}
                          </span>
                          <span className="text-slate-300">→</span>
                          <span className="flex items-center space-x-1 text-xs font-semibold">
                            {getRelationIcon(l.type)}
                            <span>{l.type}</span>
                          </span>
                        </div>

                        <div className="flex items-center space-x-1.5" id={`relation-strength-indicator-${idx}`}>
                          <span className="text-[10px] text-slate-400 font-medium">Snaga:</span>
                          <span className="flex">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${
                                  i < l.strength ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                                }`}
                              />
                            ))}
                          </span>
                        </div>
                      </div>
                      <p className="text-slate-500 text-xs mt-1.5 leading-relaxed italic group-hover:text-slate-600">
                        "{l.description}"
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center p-12 bg-slate-50/50 rounded-2xl border border-dashed border-slate-200 text-center min-h-[460px]" id="no-character-selected-prompt">
            <Users className="w-12 h-12 text-slate-300 animate-pulse mb-3" />
            <h3 className="font-semibold text-slate-700 text-base">Kliknite na lik u grafu ili s lijeve liste</h3>
            <p className="text-slate-500 text-xs mt-1.5 max-w-sm">
              Pregledat ćete detaljne informacije o liku, biografiji glumca, njegovoj točnoj mrežnoj poziciji i detaljno opisanim odnosima s drugima.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
