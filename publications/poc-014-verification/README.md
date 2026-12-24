# ESS-MAI · Nga kundërshembulli te dija negative

**Bledar Gjata · Gjata Legacy · 24 dhjetor 2026**  
PoC014-2 mbyll pyetjen e ngritur nga PoC014-1 për vazhdimin e klasifikimit. PoC014-3 hap një eksperiment të veçantë mbi përdorimin e dijes negative në ciklin tjetër.

| Dokumenti | Çfarë gjen aty |
| --- | --- |
| [PoC014](../poc-scientific-evidence-separation/README.md) | Ndarja e dështimit të matjes nga prova për objektin |
| [PoC014-1](../poc-014-1-scientific-evidence-separation/README.md) dhe [pyetja e hapur](../poc-014-1-scientific-evidence-separation/HISTORICAL_STATE_CHALLENGE.md) | Gjashtë kundërshembuj dhe kufiri i përmbledhjes |
| [PoC014-2](../poc-014-2-historical-state/README.md) dhe [prova matematikore](../poc-014-2-historical-state/PROOF.md) | Çfarë duhet të mbajmë mend për të vazhduar saktë |
| [PoC014-3](../poc-014-3-negative-knowledge/README.md) dhe [gjurma e dy hetimeve](../poc-014-3-negative-knowledge/TRACE.json) | Si ruhet kundërshembulli dhe kur përdoret në vendimin pasues |
| [Burimet publike të ESS-MAI](../poc-014-3-negative-knowledge/SOURCES.md) | Cilat ide vijnë nga ESS-MAI dhe cilat rregulla u ndërtuan për këtë eksperiment |

## Si punojmë me një rezultat negativ

Pyetja e parë është **çfarë rrëzon saktësisht prova që kemi përpara?**

Marrim një mostër për të kontrolluar nëse përmban rruaza blu. Sensori nuk punon. Dimë që matja dështoi. Pyetja për përmbajtjen e mostrës mbetet e hapur. Mund ta lexojmë përshkrimin e problemit njëqind herë dhe përsëri kemi zero vëzhgime.

Tani propozojmë një rregull që e numëron dështimin e sensorit si një vëzhgim kundër pranisë së rruazave. Këtu kemi diçka të provueshme. Regjistri përmban një tentativë të dështuar dhe zero vëzhgime. Rregulli raporton një vëzhgim kundërshtues. Ky dallim konkret mjafton për ta rrëzuar rregullin në këtë rast. **Mund të kemi K− për metodën dhe njëkohësisht HOLD për mostrën.**

Nëse më vonë vjen një vëzhgim i vlefshëm që kundërshton praninë e rruazave, regjistri ruan edhe dështimin fillestar. Një metodë që raporton saktë kundërprovën merr K+ për atë provë të kufizuar. Shenja e verdiktit për metodën dhe drejtimi i vëzhgimit për mostrën janë dy gjëra të ndryshme.

Në çdo hap ruajmë rezultatin e riprodhueshëm, formulojmë pretendimin që duam të provojmë, kërkojmë rastin më të vogël që mund ta rrëzojë dhe dokumentojmë dallimin mes parashikimit dhe rezultatit. Ndryshojmë metodën, e vëmë përballë të njëjtit kundërshembull dhe provojmë edhe vetë testet duke futur gabime të qëllimshme në kopje të përkohshme. Kur mungon prova, ruajmë boshllëkun dhe pyetjen për hapin tjetër.

## PoC014-2 · Përgjigjja përfundimtare për 014-1

Dy histori raportojnë nga një vëzhgim mbështetës. Në historinë e parë ky është A. Në të dytën është B. Të nëntë fushat e raportit janë të njëjta. Vjen sërish A.

- Te historia e parë A është përsëritje. Numri mbetet **1**.
- Te historia e dytë A është i ri. Numri bëhet **2**.

Edhe një regjistrim kundërshtues për A e nxjerr në pah ndryshimin. Në rastin e parë i njëjti identitet mban dy rezultate të papajtueshme. Në të dytin dy identitete të ndryshme nuk pajtohen. Të dyja raportojnë konflikt. Hetimi i radhës duhet të dallojë se cili prej këtyre dy rasteve ndodhi.

Kur fusha dhe versioni janë të fiksuara dhe historisë vetëm i shtojmë regjistrime, mjafton të ruajmë për çdo identitet nëse është i paparë, vetëm mbështetës, vetëm kundërshtues ose me të dyja rezultatet. Mbajmë veçmas katër numërues për vlerësimet e tekstit, matjet e dështuara, hyrjet e pavlefshme dhe hyrjet jashtë fushës.

Prova tregon edhe pse kjo është e domosdoshme për të rindërtuar **çdo fushë të raportit**. Nëse sot raportet janë të njëjta, por një identitet ka gjendje të ndryshme, një prej dy vazhdimeve të mundshme për atë identitet do ta bëjë ndryshimin të dukshëm. Për një bashkësi të njohur prej n identitetesh ekzistojnë 4ⁿ kombinime të arritshme. Kjo kërkon të paktën 2n bitë për gjendjet e tyre në një kodim me gjatësi fikse, plus informacionin e numëruesve. Madhësia e skedarit JSON varet nga mënyra e kodimit.

## PoC014-3 · Kur negativi bëhet i përdorshëm

Në këtë model të vogël LIGHT lidh pyetjen me kushtet, QUANTUM propozon një llogaritje dhe SHADOW kontrollon dëshminë sipas një rregulli të kufizuar të frymëzuar nga GCL. Një llogaritje përdor tërë historinë e 014-1. Tjetra rikthen gjendjen e 014-2 dhe shton vazhdimin. Përputhja e tyre kontrollon llogaritjen mbi të njëjtat të dhëna.

| Hapi | Rezultati |
| --- | --- |
| Mbledhim raportet për B dhe A | Parashikimi 2 del i saktë. K+ vlen për këtë provë |
| Mbledhim dy raportet për A dhe A | Parashikimi 2 bie poshtë. Rezultati është 1. Ruajmë K− me dëshminë dhe fushat e gabuara |
| Rikthejmë historinë dhe propozojmë pikërisht të njëjtën përpjekje | Propozimi bllokohet me vlerë 0 dhe referencën e provës së parë |
| Ndryshojmë metodën duke grupuar origjinat e deklaruara | Numërimi jep 1. Metoda e korrigjuar merr K+ dhe lidhet me pyetjen që ngriti K− |
| Rikthejmë propozimin e vjetër | K− i parë mbetet aktiv. Korrigjimi nuk e fshin historinë |

Kur historia e detyrueshme mungon ose ka mospërputhje, sistemi e pezullon shqyrtimin dhe nuk jep pikë. Ky rezultat dallohet nga vlera zero që merr një përsëritje e rrëzuar me provë. Çdo ndryshim i kushteve, i versionit, i të dhënave ose i ndarjes së historisë kërkon shqyrtim të ri. PoC006 përdor ngjashmërinë e termave. Këtu zgjodhëm përputhjen e saktë që të kufizojmë përjashtimin te rasti i provuar.

## Verifikimi lokal

| Kontrolli | Rezultati |
| --- | --- |
| Dy paraardhësit | U riprodhuan rezultatet e publikuara. U verifikuan 11 skedarë bazë sipas identifikuesve Git |
| 014-2 | 11 111 histori, 54 321 pika ndarjeje, përputhje e të nëntë fushave |
| 014-2, gjendjet e ndryshme | 65 280 çifte. Për 2 460 çifte me raport të njëjtë mjaftoi një vëzhgim i zgjedhur |
| 014-3 | 85 925 vendime të krahasuara me një specifikim në Python. 12 358 K+, 2 939 K− dhe 70 628 HOLD |
| Rinisja e programit | 6 prova të rikthimit për 014-2 dhe 7 kontrolle për 014-3 në procese të reja |
| [Gabime të qëllimshme](MUTATIONS.txt) | Testet kapën 8 nga 8 ndryshimet e përzgjedhura te 014-2 dhe 12 nga 12 te 014-3 |

Për të përsëritur të gjithë kontrollin, hap një terminal në rrënjën e depos dhe ekzekuto komandën më poshtë me Python 3 dhe Node.js në PATH. U përdorën Python 3.12.14 dhe Node.js 24.22.3 në Windows. Nuk nevojitet instalim paketash ose lidhje me rrjetin.

```sh
python -B publications/poc-014-verification/verify.py
```

[Verifikuesi](verify.py) kontrollon SHA-256, rikrahason paraardhësit, ekzekuton provat dhe krahason rezultatet e ruajtura me daljen e re. Skedarët e punës së testeve janë të përkohshëm. [Origjina e skedarëve](UPSTREAM.json) është fiksuar te [versioni publik 7b9a298](https://github.com/gjatalegacy-create/ESS-MAI/tree/7b9a298c9c1a332279d96b321b06d731db392f3f). Dokumentet teknike të dy eksperimenteve të reja janë në anglisht si pjesët e mëparshme.

## Çfarë mbetet e hapur

Nëse dy etiketa deklarojnë të njëjtën origjinë, ato grupohen. Nëse një kopje merr edhe emër edhe origjinë të re, modeli ende mund ta numërojë dy herë. Prova tjetër duhet të dallojë një kopje të tillë nga dy vëzhgime vërtet të pavarura. Kjo kërkon një burim të verifikueshëm të historisë fizike të matjeve.

Rezultatet vlejnë për të dhëna sintetike. Krahasimi me Python është një kontroll algoritmik brenda kësaj pune. Rinisja është provuar me skedarë dhe procese të reja, duke supozuar që dëftesa e fundit ruhet veçmas. Nuk u provuan rikuperimi pas ndërprerjes së energjisë, autenticiteti i burimeve, zbatimi vendas në Rust apo sjellja e produktit komercial.

[Licenca Apache-2.0](../../LICENSE)
