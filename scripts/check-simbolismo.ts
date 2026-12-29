import { readFileSync, readdirSync } from 'node:fs';
let n=0;const check=(nome:string,ok:boolean)=>{n++;if(!ok){console.error('FALHOU:',nome);process.exit(1);}};
// Corte de peso lote 2: o texto mora na casca + categorias
// preguiçosas em symbolism/revista/; o check lê o conjunto.
const mod=readFileSync('src/dalet/modules/SimbolismoTipologiaModule.tsx','utf8')
 +readdirSync('src/dalet/symbolism/revista').filter((f)=>f.endsWith('.tsx')).sort()
  .map((f)=>readFileSync('src/dalet/symbolism/revista/'+f,'utf8')).join('\n');
const menu=readFileSync('src/dalet/core/navigationMenuData.ts','utf8');
const retorno=readFileSync('src/dalet/components/retornoRevista.ts','utf8');
check('revista com título',mod.includes('SIMBOLISMO E TIPOLOGIA BÍBLICA'));
check('sem rede antiga por baixo',!mod.includes('SymbolismWorkspaceView')&&!mod.includes('symbolismProvider'));
check('categorias A-M',mod.includes("letra:'A'")&&mod.includes("letra:'M'")&&mod.includes('Cristologia tipológica'));
check('evidência A-E',mod.includes('Sistema de evidências A–E')&&mod.includes('letra="E"'));
check('cordeiro artigo completo',mod.includes('simb-cordeiro-intro')&&mod.includes('simb-cordeiro-sintese')&&mod.includes('Śeh, kebes, amnós e arníon'));
check('sem duplicar escatologia com link',mod.includes("onNavigateModule('escatologia')")&&mod.includes('sequência dos acontecimentos'));
check('prévia ARC mouse e foco',mod.includes('onMouseEnter={mostrar}')&&mod.includes('onFocus={mostrar}')&&mod.includes("getPassage(livro,capitulo,inicial,final,'ARC')"));
check('clique direto e retorno exato',mod.includes('abrirVersiculo(referencia.bookId,referencia.chapter,referencia.verse)')&&mod.includes("guardarRetornoRevista('simbolismo-tipologia'"));
check('retorno registrado',retorno.includes("'simbolismo-tipologia'"));
check('banner margem a margem fundo claro',mod.includes('aspect-video w-full')&&mod.includes('bg-[var(--dalet-ivory)]')&&mod.includes('text-justify')&&!mod.includes('bg-black')&&!mod.includes('object-contain'));
check('legendas com natureza',mod.includes('Representação artística')&&mod.includes('Ilustração explicativa'));
for(const img of ['simb-capa-cordeiro-v1','simb-cordeiro-servo-v1','simb-cordeiro-joao-v1','simb-mesa-estudo-simbolos-v1','simb-agua-viva-v1','simb-fogo-sarca-v1','simb-vento-luz-v1','simb-rocha-arvore-semente-v1','simb-leao-v1','simb-serpente-bronze-v1','simb-aguia-pomba-v1','simb-peixe-cavalo-bode-v1','simb-cajado-cetro-v1','simb-espada-escudo-v1','simb-coroa-selo-chave-v1','simb-porta-lampada-v1','simb-candelabro-calice-v1','simb-trono-manto-v1','simb-cores-tecidos-v1','simb-materiais-v1','simb-numeros-sete-v1','simb-numeros-doze-v1','simb-numeros-deserto-quarenta-v1','simb-eden-jardim-v1','simb-monte-v1','simb-vale-deserto-v1','simb-jordao-rio-v1','simb-jerusalem-siao-v1','simb-tabernaculo-caminho-v1','simb-mesa-candelabro-v1','simb-arca-querubins-v1','simb-vestes-sacerdotais-v1','simb-pascoa-asmos-v1','simb-primicias-pentecostes-v1','simb-trombetas-expiacao-v1','simb-tabernaculos-dedicacao-v1','simb-sac-holocausto-v1','simb-sac-cereais-pacifica-v1','simb-sac-sangue-hissopo-v1','simb-sac-novilha-v1','simb-inst-alianca-v1','simb-inst-sabado-v1','simb-inst-casamento-v1','simb-inst-cidade-refugio-v1','simb-pers-adao-v1','simb-pers-noe-melquisedeque-v1','simb-pers-abraao-isaque-v1','simb-pers-jose-moises-v1','simb-pers-josue-sansao-v1','simb-pers-rute-davi-v1','simb-pers-elias-jonas-v1','simb-pers-ester-neemias-v1','simb-sonhos-jaco-escada-v1','simb-sonhos-jose-farao-v1','simb-sonhos-estatua-arvore-v1','simb-sonhos-ezequiel-zacarias-v1','simb-sonhos-pedro-paulo-v1','simb-sonhos-joao-patmos-v1','simb-cristo-oficios-v1','simb-cristo-pastor-videira-v1','simb-glossario-balanca-v1','simb-biblioteca-antiga-v1','simb-indice-mapa-v1','simb-fechamento-caminho-v1'])check('imagem '+img,mod.includes(`simbolismo/${img}.webp`));
check('sessenta e quatro figuras distintas',(mod.match(/<Figura src=/g)||[]).length===64);
check('busca interna',mod.includes('Buscar símbolo, categoria ou assunto'));
check('fontes domínio público',mod.includes('Fairbairn')&&mod.includes('Bullinger')&&mod.includes('Jukes')&&mod.includes('Lei 9.610/1998'));
check('menu Pesquisa existente sem duplicar',menu.includes("id: 'nav-simbolismo-tipologia'")&&(menu.match(/nav-simbolismo-tipologia/g)||[]).length===1);
check('referências no componente Ref',(mod.match(/<Ref /g)||[]).length>=700);
for(const id of ['simb-agua','simb-fogo','simb-vento','simb-luz','simb-rocha','simb-arvore','simb-semente','simb-leao','simb-serpente','simb-aguia','simb-pomba','simb-peixe','simb-cavalo','simb-bode'])check('lote2 '+id,mod.includes(`id="${id}"`));
check('lote2 línguas',mod.includes('Mayim')&&mod.includes('Rûaḥ')&&mod.includes('Nāḥāš')&&mod.includes('ʿAzāʾzēl'));
check('lote2 evidência e erros',mod.includes('Transformar cada semente')&&mod.includes('Neustã'));
for(const id of ['simb-cajado','simb-espada','simb-coroa','simb-selo','simb-porta','simb-lampada','simb-calice','simb-trono','simb-manto','simb-vaso','simb-cores','simb-metais','simb-incenso'])check('lote3 '+id,mod.includes(`id="${id}"`));
check('lote3 línguas',mod.includes('Maṭṭeh')&&mod.includes('ḥôtām')&&mod.includes('menôrāh')&&mod.includes('qeṭōret'));
check('lote3 evidência e erros',mod.includes('coroa de espinhos')&&mod.includes('Tabelas de cores'));
for(const id of ['simb-numeros-metodo','simb-numero-um-dois','simb-numero-tres-quatro','simb-numero-cinco-seis','simb-numero-sete','simb-numero-dez-doze','simb-numero-quarenta','simb-numero-666','simb-eden','simb-monte','simb-vale-deserto','simb-rio-jordao','simb-jerusalem','simb-babilonia-egito','simb-vinha'])check('lote4 '+id,mod.includes(`id="${id}"`));
check('lote4 línguas',mod.includes('Ševaʿ')&&mod.includes('ʿĒden')&&mod.includes('midbār')&&mod.includes('Ṣiyyôn'));
check('lote4 numerologia nível E',mod.includes('Numerologia')&&mod.includes('códigos de barras'));
check('lote4 666 hipótese declarada',mod.includes('Nero César')&&mod.includes('hipótese argumentada'));
for(const id of ['simb-tab-caminho','simb-tab-mesa-candelabro','simb-tab-incenso-veu','simb-tab-arca-querubins','simb-tab-vestes','simb-festa-pascoa','simb-festa-primicias','simb-festa-trombetas','simb-festa-expiacao','simb-festa-tabernaculos','simb-festa-dedicacao-purim'])check('lote5 '+id,mod.includes(`id="${id}"`));
check('lote5 línguas',mod.includes('Miškān')&&mod.includes('kappōret')&&mod.includes('ḥōšen')&&mod.includes('šābûʿôt')&&mod.includes('šôpār')&&mod.includes('sukkôt'));
check('lote5 sem duplicar santuário e tempos',mod.includes('A planta e as peças moram no Santuário')&&mod.includes('O calendário das festas mora nos Tempos de Deus'));
check('lote5 tradições declaradas',mod.includes('milagre do azeite')&&mod.includes('tradição posterior'));
check('lote5 disposição leste-oeste',mod.includes('primeira peça que se encontra')&&mod.includes('entre ele e a porta da tenda'));
for(const id of ['simb-sac-holocausto','simb-sac-cereais-pacifica','simb-sac-pecado-culpa','simb-sac-sangue-maos','simb-sac-cinzas-novilha','simb-inst-sacerdocio','simb-inst-rei-profeta','simb-inst-alianca-lei','simb-inst-circuncisao-sabado','simb-inst-casamento-familia','simb-inst-adocao-heranca','simb-inst-cidade-refugio'])check('lote6 '+id,mod.includes(`id="${id}"`));
check('lote6 línguas',mod.includes('ʿōlāh')&&mod.includes('minḥāh')&&mod.includes('ḥaṭṭāʾt')&&mod.includes('ʾāšām')&&mod.includes('Bərît')&&mod.includes('šabbāt')&&mod.includes('hyiothesía'));
check('lote6 evidência e erros',mod.includes('novilha vermelha perfeita')&&mod.includes('ungidos do Senhor'));
check('lote6 sem duplicar tempos',mod.includes('O calendário e as festas moram nos Tempos de Deus'));

for(const id of ['simb-pers-adao','simb-pers-abel-noe','simb-pers-melquisedeque-abraao','simb-pers-isaque-jose','simb-pers-moises','simb-pers-josue-sansao','simb-pers-rute','simb-pers-davi-salomao','simb-pers-elias-eliseu','simb-pers-jonas','simb-pers-daniel','simb-pers-ester-neemias'])check('lote7 '+id,mod.includes(`id="${id}"`));
check('lote7 línguas',mod.includes('ʾĀdām')&&mod.includes('Hevel')&&mod.includes('Malkî-ṣedeq')&&mod.includes('Yiṣḥāq')&&mod.includes('Yəhôšûaʿ')&&mod.includes('gōʾēl')&&mod.includes('ʾĒliyyāhû')&&mod.includes('bar ʾĕnāš')&&mod.includes('Nəḥemyāh'));
check('lote7 evidência e debates',mod.includes('último Adão')&&mod.includes('pão e o vinho')&&mod.includes('níveis C e D declarados')&&mod.includes('tipologia forçada'));
check('lote7 tipo padrão exemplo',mod.includes('exemplo moral')&&mod.includes('biografia mora em Personagens'));
check('lote7 sem duplicar escatologia',mod.includes('Cronologias, reinos e sequências proféticas moram na Escatologia'));

for(const id of ['simb-sonhos-metodo','simb-sonhos-jaco','simb-sonhos-jose-farao','simb-sonhos-nabucodonosor','simb-sonhos-daniel','simb-sonhos-ezequiel','simb-sonhos-zacarias','simb-sonhos-pedro','simb-sonhos-paulo','simb-sonhos-joao','simb-cristo-oficios','simb-cristo-cordeiro-pao-luz','simb-cristo-pastor-porta-videira','simb-cristo-pedra-noivo-cabeca'])check('lote8 '+id,mod.includes(`id="${id}"`));
check('lote8 línguas',mod.includes('ḥălôm')&&mod.includes('sullām')&&mod.includes('Bêt-ʾĒl')&&mod.includes('Māšîaḥ')&&mod.includes('Christós'));
check('lote8 método e erros',mod.includes('palha com o trigo')&&mod.includes('Manual moderno')&&mod.includes('tipologia forçada'));
check('lote8 sem duplicar escatologia',mod.includes('a sequência profética e os acontecimentos finais moram na')&&mod.includes('cronologias, reinos e sequências moram na'));
check('lote8 cristologia declarada',mod.includes('eu sou o pão da vida')&&mod.includes('bom pastor')&&mod.includes('pedra viva')&&mod.includes('três ofícios'));
for(const id of ['simb-glossario-figuras','simb-glossario-tipologia','simb-glossario-evidencia','simb-biblioteca-classicos','simb-biblioteca-dicionarios','simb-curiosidades','simb-indice-categorias','simb-fechamento'])check('lote9 '+id,mod.includes(`id="${id}"`));
check('lote9 glossário amplo',mod.includes('antítypos')&&mod.includes('anakephalaíōsis')&&mod.includes('Eisegese')&&mod.includes('Campo semântico')&&mod.includes('do silêncio'));
check('lote9 biblioteca links reais',mod.includes('archive.org/details/thetypologyofscr01fairuoft')&&mod.includes('archive.org/details/cu31924029277047')&&mod.includes('archive.org/details/eastonsbibledict00east')&&mod.includes('archive.org/details/adictionarybibl00unkngoog')&&mod.includes('archive.org/details/biblicalhermeneu00terr_0')&&mod.includes('archive.org/details/lawofofferings00jukeiala'));
check('lote9 direitos Brasil',mod.includes('artigo 41 da Lei 9.610/1998')&&mod.includes('Tradução moderna protegida não vira livre'));
check('lote9 índice e busca',mod.includes('Índice das categorias A–M')&&mod.includes('secoesNaBusca')&&mod.includes('href="#simb-cristo-oficios"'));
check('lote9 fechamento sem duplicar',mod.includes('do Cordeiro da capa à cidade')&&mod.includes('cada revista no seu lugar, sem duplicar a outra'));
check('lote9 curiosidades com texto',mod.includes('Neustã')&&mod.includes('Ebenézer')&&mod.includes('os sete castiçais são as sete igrejas'));
console.log('check-simbolismo:',n,'verificações verdes');
