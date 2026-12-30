import { readFileSync } from 'node:fs';
const r=(p:string)=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const verse=r('src/dalet/components/reader/ReaderVerseList.tsx');
const tela=r('src/dalet/components/reader/TelaDivididaOriginal.tsx');
const prefs=r('src/dalet/services/readerDisplayPrefs.ts');
const aa=r('src/dalet/components/reader/ReaderReadingSettings.tsx');
const mod=r('src/dalet/modules/LeituraBiblicaModule.tsx');
const serv=r('src/dalet/services/strongPreview.ts');
const checks:[string,boolean][]=[
['hover palavra PT mostra prévia',verse.includes("previaInterativa && !strongCode")&&verse.includes('handlers.showStrongPreview(codigoConfirmado!')],
['palavra com ruby mostra prévia (não esconde)',!verse.includes("kind: 'palavra' });\n                            handlers.hideStrongPreview")],
['código confirmado independente do número acima',verse.includes('const codigoConfirmado =')&&verse.includes('const strongCode = strongAboveWord ? codigoConfirmado')],
['mapa de códigos buscado p/ prévia no Estudo',mod.includes('previaStrongEfetiva')],
['prefs nascem desligadas',prefs.includes('previewTransliteration: false')&&prefs.includes('previewPronunciation: false')],
['prefs saneadas',prefs.includes('value.previewTransliteration === true')&&prefs.includes('value.previewPronunciation === true')],
['Aa tem os dois interruptores',aa.includes('Transliteração na prévia da palavra')&&aa.includes('Pronúncia na prévia da palavra')],
['PT balão respeita Aa',verse.includes('previewTransliteration && strongPreview.content?.transliteration')&&verse.includes('previewPronunciation && strongPreview.content?.pronunciation')],
['original balão respeita Aa',tela.includes('previewTransliteration && balao.token.transliteration')&&tela.includes('previewPronunciation && balao.token.pronunciation')],
['original mantém prévia/resumo',tela.includes('balao.token.lexicalMeaning')],
['balão PT um pouco acima da palavra',serv.includes("side: 'acima'")&&verse.includes("-translate-y-full")&&verse.includes('bottom: rect.bottom')],
['balão original acima, abaixo só sem espaço',tela.includes('abaixo')&&tela.includes('-translate-y-full')],
['clique continua abrindo ficha',verse.includes('handlers.openWordStudy(')],
];
let fail=0; for(const [n,ok] of checks){console.log((ok?'✓ ':'✗ ')+n); if(!ok)fail++;}
if(fail)process.exit(1); console.log(`check-previa-palavra: ${checks.length} verificações verdes.`);
