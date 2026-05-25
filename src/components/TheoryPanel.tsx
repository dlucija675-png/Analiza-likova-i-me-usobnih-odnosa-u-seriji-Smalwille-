import React, { useState } from 'react';
import { BookOpen, HelpCircle, Code, Award, Layers, Sparkles, ChevronDown, ChevronUp } from 'lucide-react';

interface AccordionItemProps {
  title: string;
  icon: any;
  children: React.ReactNode;
}

function AccordionItem({ title, icon: Icon, children }: AccordionItemProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-slate-100 rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition-shadow">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-slate-50 text-left font-semibold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
      >
        <div className="flex items-center space-x-3 text-sm sm:text-base">
          <Icon className="w-5 h-5 text-indigo-500 flex-shrink-0" />
          <span>{title}</span>
        </div>
        {isOpen ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
      </button>
      {isOpen && (
        <div className="p-5 border-t border-slate-100 text-slate-600 text-sm leading-relaxed space-y-4 max-w-none">
          {children}
        </div>
      )}
    </div>
  );
}

export default function TheoryPanel() {
  return (
    <div className="space-y-6" id="theory-panel-root">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-indigo-500" /> Metodologija i teorijski okvir (Završni rad)
        </h2>
        <p className="text-slate-400 text-xs mt-0.5">
          Teorijska podloga za analizu društvenih mreža (SNA - Social Network Analysis) i izračun homofilije.
        </p>
      </div>

      <div className="space-y-4" id="theory-accordions">
        {/* Intro */}
        <AccordionItem title="1. Analiza društvenih mreža (SNA)" icon={BookOpen}>
          <p>
            <strong>Analiza društvenih mreža (SNA - Social Network Analysis)</strong> je istraživački pristup koji proučava strukturu društvenih skupina kroz odnose i interakcije između aktera (u sociologiji zvanih "čvorovi" ili "nodes", a njihove veze "grane" ili "edges").
          </p>
          <p>
            U ovom radu koristimo SNA kako bismo analizirali likove u ulogama čvorova i njihove međusobne odnose (prijateljstvo, romansa, neprijateljstvo, obitelj, savez, rivalstvo) kao grane. Za razliku od uobičajenog linearnog promatranja likova, mrežna analiza nam omogućuje detektiranje skrivenih slojeva dramaturgije i strukture utjecaja u seriji.
          </p>
          <ul className="list-disc pl-5 space-y-2 mt-2">
            <li><strong>Čvorovi (Nodes):</strong> Likovi u seriji Smallville (npr. Clark Kent, Lex Luthor).</li>
            <li><strong>Grane (Edges / Links):</strong> Interakcije i formalne/neformalne veze s pripadajućom težinom (snagom veze od 1 do 5).</li>
          </ul>
        </AccordionItem>

        {/* Centrality Metrics */}
        <AccordionItem title="2. Mjere centralnosti (Centrality Metrics)" icon={Layers}>
          <p>
            Centralnost označava relativnu važnost ili utjecaj pojedinog aktera unutar mrežnog grafa. Koristimo tri temeljne matematičke mjere:
          </p>
          
          <div className="space-y-4 mt-3 pl-4 border-l-2 border-indigo-200">
            <div>
              <h5 className="font-bold text-slate-800">a) Stupanj centralnosti (Degree Centrality)</h5>
              <p className="text-xs text-slate-500 mt-1">
                Predstavlja broj izravnih veza koje pojedini čvor ima. U neusmjerenoj mreži, stupanj čvora $i$ jednak je sumi njegovih poveznica.
              </p>
              <p className="font-mono text-xs bg-slate-50 p-2 rounded border border-slate-100 my-1 font-semibold">
                C_D(v) = d(v) / (N - 1)  [Normalizirana vrijednost]
              </p>
              <p className="text-xs italic text-slate-500">
                U Smallvilleu: Clark Kent očekivano ima najveći stupanj jer se izravno povezuje sa svim glavnim likovima u većini sezona.
              </p>
            </div>

            <div>
              <h5 className="font-bold text-slate-800">b) Centralnost bliskosti (Closeness Centrality)</h5>
              <p className="text-xs text-slate-500 mt-1">
                Izračunava se kao recipročna vrijednost zbroja najkraćih udaljenosti od promatranog čvora do svih ostalih dostupnih čvorova. Pokazuje koliko brzo pojedini lik može "prenijeti informaciju" ili utjecati na mrežu.
              </p>
              <p className="font-mono text-xs bg-slate-50 p-2 rounded border border-slate-100 my-1 font-semibold">
                C_C(v) = (N - 1) / Σ d(v, u)
              </p>
              <p className="text-xs italic text-slate-500">
                U Smallvilleu: Chloe Sullivan, kao novinarka i liderica "Watchtowera", često ima visoku bliskost jer služi kao ključni repozitorij informacija za sve superheroje.
              </p>
            </div>

            <div>
              <h5 className="font-bold text-slate-800">c) Centralnost posredništva (Betweenness Centrality)</h5>
              <p className="text-xs text-slate-500 mt-1">
                Mjeri koliko često određeni čvor leži na najkraćim putovima između svih ostalih parova čvorova u mreži. Čvorovi s visokim posredništvom djeluju kao "čuvari vrata" (gatekeepers) ili premosnici (bridges) u mreži.
              </p>
              <p className="font-mono text-xs bg-slate-50 p-2 rounded border border-slate-100 my-1 font-semibold">
                C_B(v) = Σ (σ_st(v) / σ_st)
              </p>
              <p className="text-xs italic text-slate-500">
                U Smallvilleu: Lex Luthor ima visoko posredništvo jer povezuje korporativni Metropolis s ruralnim Smallvilleom, kao i herojsko podskupje s podzemljem eksperimenata i LuthorCorpa.
              </p>
            </div>
          </div>
        </AccordionItem>

        {/* Homophily and E-I Index */}
        <AccordionItem title="3. Pojam homofilije i Krackhardtov E-I indeks" icon={Award}>
          <p>
            <strong>Homofilija</strong> ("sličnost rađa povezanost") je sociološki fenomen gdje se pojedinci češće povezuju s drugima koji dijele slična demografska ili socioekonomska obilježja (npr. dob, spol, vrsta, vrijednosni sustavi).
          </p>
          <p>
            U mrežnoj analizi, za ispitivanje homofilije koristi se <strong>Krackhardtov E-I (External-Internal) indeks</strong>. On uspoređuje količinu veza koje se ostvaruju izvan skupine s onima unutar skupine:
          </p>
          
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 my-3 text-center">
            <div className="font-semibold text-slate-800 text-sm">Formulator E-I Indeksa:</div>
            <div className="text-base font-mono font-bold text-indigo-600 mt-1">
              E-I = (E - I) / (E + I)
            </div>
            <div className="text-[10.5px] text-slate-500 mt-2 text-left space-y-1">
              <div>• <strong>E (External):</strong> Broj veza između članova različitih skupina (izvan skupine).</div>
              <div>• <strong>I (Internal):</strong> Broj veza između članova iste skupine (unutar skupine).</div>
            </div>
          </div>

          <p>
            <strong>Interpretacija rezultata:</strong>
          </p>
          <ul className="list-disc pl-5 space-y-1.5 mt-1.5">
            <li><strong>E-I = -1.00:</strong> Potpuna homofilija. Svi odnosi ostvareni su isključivo unutar istih skupina (npr. heroji se druže isključivo s herojima).</li>
            <li><strong>E-I = +1.00:</strong> Potpuna heterofilija. Svi odnosi ostvareni su isključivo izvan vlastite skupine (npr. ljudi traže isključivo Kryptonce za odnose).</li>
            <li><strong>E-I blizu 0.00:</strong> Nasumičan mrežni uzorak, bez jasne društvene sklonosti prema sličnosti ili različitosti.</li>
          </ul>

          <p className="mt-3">
            Ovo izravno nadopunjuje istraživanje iz reference "Mreža sličnosti" koja analizira homofiliju po dobnim skupinama, prenoseći te mrežne zakonitosti na analizu fikcijskih odnosa u znanstvenofantastičnoj seriji.
          </p>
        </AccordionItem>

        {/* Discussion */}
        <AccordionItem title="4. Znanstveni zaključci i uočeni mrežni obrasci" icon={Sparkles}>
          <p>
            Interaktivna simulacija mreže Smallvillea otkriva nekoliko fascinantnih društvenih obrazaca:
          </p>
          <ol className="list-decimal pl-5 space-y-3 mt-2">
            <li>
              <strong>Dva glavna pola:</strong> Mreža je najočitije podijeljena na "Kent klan / Heroje" i "Luthor carstvo / Zlikovce". Ta polarizacija se jasno prepoznaje u algoritmu detekcije zajednica gdje se čvorovi dosljedno grupiraju u te dvije frakcije.
            </li>
            <li>
              <strong>Evolucija kroz sezone:</strong> Sezonski filtar pokazuje dramatičan pomak u mrežnom ustroju. U ranoj fazi (sezone 1-4), Lex i Clark dijele čvrstu "prijateljsku" granu koja služi kao središnji most. U kasnijoj fazi, ta se veza pretvara u kritično "neprijateljstvo", čime se mreža pretvara u visoko polarizirani rascjep od dva izolirana i neprijateljska grozda.
            </li>
            <li>
              <strong>Species Homophily:</strong> Indeks homofilije prema vrsti pokazuje uravnotežen do blago heterofilni trend. Razlog tome je što se Kryptonac Clark Kent u potpunosti integrirao u ljudsku zajednicu na Zemlji te većinu bliskih veza ostvaruje s ljudima (prvo Lana, zatim Chloe i Lois), umjesto traženja vlastite rijetke kryptonske vrste.
            </li>
          </ol>
        </AccordionItem>
      </div>
    </div>
  );
}
