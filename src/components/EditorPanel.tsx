import React, { useState } from 'react';
import { CharacterNode, CharacterLink, SpeciesType, AlignmentType, OriginType, RelationType } from '../types';
import { PlusCircle, Link2, RefreshCw, Sparkles, UserPlus, Trash } from 'lucide-react';

interface EditorPanelProps {
  characters: CharacterNode[];
  onAddCharacter: (char: CharacterNode) => void;
  onAddLink: (link: CharacterLink) => void;
  onReset: () => void;
  onDeleteCharacter: (id: string) => void;
}

export default function EditorPanel({
  characters,
  onAddCharacter,
  onAddLink,
  onReset,
  onDeleteCharacter,
}: EditorPanelProps) {
  // Tabs: 'character' or 'relationship'
  const [activeTab, setActiveTab] = useState<'character' | 'relationship' | 'delete'>('character');

  // Character Form State
  const [charName, setCharName] = useState('');
  const [charActor, setCharActor] = useState('');
  const [charSpecies, setCharSpecies] = useState<SpeciesType>('Čovjek');
  const [charAlignment, setCharAlignment] = useState<AlignmentType>('Heroj');
  const [charOrigin, setCharOrigin] = useState<OriginType>('Smallville');
  const [charDesc, setCharDesc] = useState('');

  // Relationship Form State
  const [linkSource, setLinkSource] = useState('');
  const [linkTarget, setLinkTarget] = useState('');
  const [linkType, setLinkType] = useState<RelationType>('Prijateljstvo');
  const [linkStrength, setLinkStrength] = useState<number>(3);
  const [linkSeasons, setLinkSeasons] = useState<number[]>([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  const [linkDesc, setLinkDesc] = useState('');

  // Delete State
  const [deleteCharId, setDeleteCharId] = useState('');

  // Handle Character Submit
  const handleCharacterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!charName.trim()) {
      alert('Molimo unesite ime lika!');
      return;
    }
    const id = charName.toLowerCase().replace(/\s+/g, '-');
    
    // Check duplication
    if (characters.some((c) => c.id === id)) {
      alert('Lik s tim imenom već postoji u bazi!');
      return;
    }

    const newChar: CharacterNode = {
      id,
      name: charName,
      actor: charActor || 'Nepoznat glumac',
      species: charSpecies,
      alignment: charAlignment,
      origin: charOrigin,
      status: 'Živ',
      description: charDesc || `Novi zabilježeni lik u Smallvilleu s glumačkom ulogom od strane ${charActor || 'nepoznatog glumca'}.`,
    };

    onAddCharacter(newChar);
    
    // Reset Form
    setCharName('');
    setCharActor('');
    setCharDesc('');
    alert(`Lik "${charName}" uspješno dodan u bazu grafa!`);
  };

  // Handle Relationship Submit
  const handleRelationshipSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkSource || !linkTarget) {
      alert('Morate odabrati oba aktera za stvaranje odnosa!');
      return;
    }
    if (linkSource === linkTarget) {
      alert('Lik ne može uspostaviti mrežni odnos sam sa sobom!');
      return;
    }

    const newLink: CharacterLink = {
      source: linkSource,
      target: linkTarget,
      type: linkType,
      strength: Number(linkStrength),
      seasons: linkSeasons,
      description: linkDesc || `Mrežni odnos vrste ${linkType} između likova u seriji Smallville.`,
    };

    onAddLink(newLink);
    
    // Reset Link description and target/source
    setLinkDesc('');
    alert('Novi odnos/grana je uspješno dodana u mrežni graf!');
  };

  const handleSeasonToggle = (seasonNum: number) => {
    if (linkSeasons.includes(seasonNum)) {
      setLinkSeasons(linkSeasons.filter((s) => s !== seasonNum));
    } else {
      setLinkSeasons([...linkSeasons, seasonNum].sort((a, b) => a - b));
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden" id="editor-panel-root">
      {/* Header */}
      <div className="p-5 bg-slate-50 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4" id="editor-header">
        <div>
          <h3 className="font-semibold text-slate-800 text-base flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-500 animate-pulse" /> Sandbox Mod & Generator mreže
          </h3>
          <p className="text-slate-400 text-xs mt-0.5">Uređujte bazu podataka: dodajte čvorove (likove) i grane (odnose) u realnom vremenu.</p>
        </div>

        {/* Global Reset */}
        <button
          onClick={() => {
            if (confirm('Jeste li sigurni da želite poništiti sandbox izmjene i vratiti bazu na tvorničke izvorne odnose?')) {
              onReset();
            }
          }}
          className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-600 text-xs font-semibold rounded-xl border border-slate-200 transition-colors cursor-pointer self-start"
          id="btn-reset-sandbox"
        >
          <RefreshCw className="w-4 h-4" /> Resetiraj bazu
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100 text-xs font-semibold text-slate-500" id="editor-tabs">
        <button
          onClick={() => setActiveTab('character')}
          className={`flex-1 py-3 text-center transition-colors cursor-pointer border-b-2 font-bold ${
            activeTab === 'character' ? 'border-indigo-500 text-indigo-600 bg-indigo-50/10' : 'border-transparent hover:text-slate-700'
          }`}
          id="tab-btn-add-char"
        >
          <UserPlus className="w-4 h-4 inline-block mr-1" /> Dodaj lik (Čvor)
        </button>
        <button
          onClick={() => setActiveTab('relationship')}
          className={`flex-1 py-3 text-center transition-colors cursor-pointer border-b-2 font-bold ${
            activeTab === 'relationship' ? 'border-indigo-500 text-indigo-600 bg-indigo-50/10' : 'border-transparent hover:text-slate-700'
          }`}
          id="tab-btn-add-rel"
        >
          <Link2 className="w-4 h-4 inline-block mr-1" /> Dodaj odnos (Granu)
        </button>
        <button
          onClick={() => setActiveTab('delete')}
          className={`flex-1 py-3 text-center transition-colors cursor-pointer border-b-2 font-bold ${
            activeTab === 'delete' ? 'border-rose-500 text-rose-600 bg-rose-50/10' : 'border-transparent hover:text-slate-700'
          }`}
          id="tab-btn-delete-char"
        >
          <Trash className="w-4 h-4 inline-block mr-1" /> Ukloni lik
        </button>
      </div>

      <div className="p-6" id="editor-form-wrapper">
        {/* CHARACTER TAB */}
        {activeTab === 'character' && (
          <form onSubmit={handleCharacterSubmit} className="space-y-4" id="add-character-form">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Ime i prezime lika *</label>
                <input
                  type="text"
                  required
                  placeholder="npr. Clark Kent, Kara Zor-El..."
                  value={charName}
                  onChange={(e) => setCharName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:bg-white transition-all"
                  id="input-new-char-name"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Ime glumca / glumice</label>
                <input
                  type="text"
                  placeholder="npr. Tom Welling, Laura Vandervoort..."
                  value={charActor}
                  onChange={(e) => setCharActor(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:bg-white transition-all"
                  id="input-new-char-actor"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Vrsta aktera (Species)</label>
                <select
                  value={charSpecies}
                  onChange={(e) => setCharSpecies(e.target.value as SpeciesType)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:bg-white"
                  id="select-new-char-species"
                >
                  <option value="Čovjek">Čovjek</option>
                  <option value="Kryptonac">Kryptonac</option>
                  <option value="Meteor-Infect">Meteor-Infect (Kryptonit)</option>
                  <option value="Klon">Klon</option>
                  <option value="Kandorac">Kandorac</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Moralna uloga (Alignment)</label>
                <select
                  value={charAlignment}
                  onChange={(e) => setCharAlignment(e.target.value as AlignmentType)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:bg-white"
                  id="select-new-char-alignment"
                >
                  <option value="Heroj">Heroj (Hero)</option>
                  <option value="Neutralan">Neutralan (Neutral)</option>
                  <option value="Zlikovac">Zlikovac (Villain)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Podrijetlo (Origin)</label>
                <select
                  value={charOrigin}
                  onChange={(e) => setCharOrigin(e.target.value as OriginType)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:bg-white"
                  id="select-new-char-origin"
                >
                  <option value="Smallville">Smallville</option>
                  <option value="Metropolis">Metropolis</option>
                  <option value="Krypton">Krypton</option>
                  <option value="Nepoznato">Nepoznato</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Pozadina i opis lika</label>
              <textarea
                placeholder="Kratki opis lika, njegove uloge u seriji ili moćima..."
                value={charDesc}
                onChange={(e) => setCharDesc(e.target.value)}
                rows={3}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:bg-white transition-all resize-none"
                id="textarea-new-char-desc"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              id="btn-submit-character"
            >
              <PlusCircle className="w-5 h-5" /> Spremi lika u mrežu
            </button>
          </form>
        )}

        {/* RELATIONSHIP TAB */}
        {activeTab === 'relationship' && (
          <form onSubmit={handleRelationshipSubmit} className="space-y-4" id="add-relationship-form">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Prvi lik (Čvor A) *</label>
                <select
                  required
                  value={linkSource}
                  onChange={(e) => setLinkSource(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                  id="select-link-source"
                >
                  <option value="">-- Odaberite lika --</option>
                  {characters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.alignment})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Drugi lik (Čvor B) *</label>
                <select
                  required
                  value={linkTarget}
                  onChange={(e) => setLinkTarget(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none"
                  id="select-link-target"
                >
                  <option value="">-- Odaberite lika --</option>
                  {characters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.alignment})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Vrsta odnosa (Edge Type)</label>
                <select
                  value={linkType}
                  onChange={(e) => setLinkType(e.target.value as RelationType)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400"
                  id="select-relation-type"
                >
                  <option value="Prijateljstvo">Prijateljstvo (Friendship)</option>
                  <option value="Romansa">Romansa (Romance)</option>
                  <option value="Rivalstvo">Rivalstvo (Rivalry)</option>
                  <option value="Obitelj">Obitelj (Family)</option>
                  <option value="Savez">Savez (Alliance)</option>
                  <option value="Neprijateljstvo">Neprijateljstvo (Enmities)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Snaga odnosa (Strength: 1 - 5)</label>
                <div className="flex items-center space-x-4 h-10 px-1 bg-slate-50 border border-slate-200 rounded-xl" id="slider-wrapper">
                  <input
                    type="range"
                    min="1"
                    max="5"
                    value={linkStrength}
                    onChange={(e) => setLinkStrength(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                    id="input-relation-strength-range"
                  />
                  <span className="font-mono font-bold text-sm text-indigo-600 pr-3">{linkStrength}/5</span>
                </div>
              </div>
            </div>

            {/* Checkboxes for Active Seasons 1 to 10 */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1.5">Aktivnost u sezonama (Odaberite barem jednu)</label>
              <div className="flex flex-wrap gap-2 p-3 bg-slate-50 border border-slate-200 rounded-xl" id="season-checkboxes-wrapper">
                {Array.from({ length: 10 }).map((_, i) => {
                  const sNum = i + 1;
                  const isChecked = linkSeasons.includes(sNum);
                  return (
                    <button
                      type="button"
                      key={sNum}
                      onClick={() => handleSeasonToggle(sNum)}
                      className={`px-3 py-1 text-xs font-bold rounded-lg transition-all border cursor-pointer ${
                        isChecked
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white hover:bg-slate-100 text-slate-500 border-slate-200'
                      }`}
                      id={`btn-toggle-season-${sNum}`}
                    >
                      S{sNum}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Opis odnosa (primjeri scenarija, epizode)</label>
              <textarea
                placeholder="npr. Clark spašava Lexa i drži tajnu, Lana doznaje istinu u sezoni 6..."
                value={linkDesc}
                onChange={(e) => setLinkDesc(e.target.value)}
                rows={2}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-indigo-400 focus:bg-white transition-all resize-none"
                id="textarea-relation-desc"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              id="btn-submit-relation"
            >
              <Link2 className="w-5 h-5" /> Stvori ili nadogradi odnos
            </button>
          </form>
        )}

        {/* DELETE TAB */}
        {activeTab === 'delete' && (
          <div className="space-y-4" id="delete-character-section">
            <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-xs text-rose-800 leading-relaxed">
              <strong>Upozorenje:</strong> Brisanje lika iz baze uklonit će taj čvor i SVE pripadajuće mrežne odnose koji su povezani s njim. Ova akcija privremeno preoblikuje cijeli mrežni graf.
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Odaberite lika za uklanjanje *</label>
              <div className="flex gap-2">
                <select
                  value={deleteCharId}
                  onChange={(e) => setDeleteCharId(e.target.value)}
                  className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-rose-400"
                  id="select-delete-character"
                >
                  <option value="">-- Odaberite lika --</option>
                  {characters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.species})
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  onClick={() => {
                    if (!deleteCharId) return;
                    const char = characters.find((c) => c.id === deleteCharId);
                    if (confirm(`Jeste li sigurni da želite u cijelosti obrisati lika "${char?.name}" i sve njegove veze iz mrežnog grafa?`)) {
                      onDeleteCharacter(deleteCharId);
                      setDeleteCharId('');
                      alert('Lik je uspješno uklonjen iz mrežnog grafa.');
                    }
                  }}
                  disabled={!deleteCharId}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:bg-slate-300 text-white font-bold text-xs sm:text-sm rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                  id="btn-delete-char-submit"
                >
                  <Trash className="w-4 h-4" /> Obriši
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
