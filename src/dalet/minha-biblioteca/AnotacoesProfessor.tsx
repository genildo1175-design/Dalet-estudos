/**
 * Minha Biblioteca profissional — camada Professor das Anotações
 * (lote 3, 20 dez 2026). Painel dentro da Workspace, sobre o
 * Caderno existente (`dalet_caderno_v1`): projetos, relações
 * entre anotações, referências vinculadas, fontes bibliográficas
 * registradas pelo usuário, modelos do usuário e exportações de
 * conjunto. Sem base nova, sem editor novo, sem função fictícia:
 * cada botão grava na base única ou baixa arquivo real gerado
 * neste aparelho. Lateral verde e barra superior intactas.
 */

import { useMemo, useState } from 'react';
import {
  CADERNO_TIPO_LABELS,
  type CadernoBase,
  type CadernoEntrada,
} from '../core/cadernoBase';
import { DaletButton } from '../ui';
import {
  alternarRelacaoAnotacoes,
  criarDeModelo,
  criarProjetoAnotacoes,
  exportarAnotacoesJSON,
  exportarAnotacoesMarkdown,
  exportarBibliografiaMarkdown,
  exportarProjetoMarkdown,
  fontesBibliograficas,
  modelosDoUsuario,
  projetosResumo,
  referenciasVinculadas,
  registrarFonteBibliografica,
  relacoesAnotacoes,
  salvarComoModelo,
  vincularFonteAnotacao,
} from './anotacoesOrganizacao';

export interface AnotacoesProfessorProps {
  base: CadernoBase;
  projetoFiltro: string;
  onFiltrarProjeto: (projetoId: string) => void;
  onGravar: (nova: CadernoBase, mensagem: string) => boolean;
  onAbrirEntrada: (entrada: CadernoEntrada) => void;
  onNovaEntrada: (entrada: CadernoEntrada) => void;
  onAbrirVersiculo: (
    bookId: string,
    chapter: number,
    verse: number | null,
  ) => void;
}

const classeCampo =
  'min-h-[48px] w-full min-w-0 rounded-lg border border-[var(--dalet-border-strong)] bg-[var(--dalet-ivory)] px-3 text-base text-[var(--dalet-ink)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--dalet-gold-600)]';
const classeSecao =
  'rounded-lg border border-[var(--dalet-border)] bg-[var(--dalet-surface)] p-4 space-y-3';
const classeTitulo =
  'font-dalet-display text-lg font-semibold text-[var(--dalet-olive-950)] cursor-pointer min-h-[48px] flex items-center';
const classeTexto = 'text-sm leading-relaxed text-[var(--dalet-ink-muted)]';

function baixarArquivo(nome: string, conteudo: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const link = document.createElement('a');
  link.href = url;
  link.download = nome;
  link.click();
  URL.revokeObjectURL(url);
}

function nomeArquivo(texto: string): string {
  return (
    texto
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'anotacoes'
  );
}

export function AnotacoesProfessor({
  base,
  projetoFiltro,
  onFiltrarProjeto,
  onGravar,
  onAbrirEntrada,
  onNovaEntrada,
  onAbrirVersiculo,
}: AnotacoesProfessorProps) {
  const [novoProjeto, setNovoProjeto] = useState('');
  const [relacaoOrigem, setRelacaoOrigem] = useState('');
  const [relacaoDestino, setRelacaoDestino] = useState('');
  const [fonteAutor, setFonteAutor] = useState('');
  const [fonteObra, setFonteObra] = useState('');
  const [fontePagina, setFontePagina] = useState('');
  const [fonteAlvo, setFonteAlvo] = useState('');
  const [fonteEscolhida, setFonteEscolhida] = useState('');
  const [modeloOrigem, setModeloOrigem] = useState('');

  const vivas = useMemo(
    () => base.entradas.filter((e) => !e.excluidoEm),
    [base],
  );
  const projetos = useMemo(() => projetosResumo(base), [base]);
  const relacoes = useMemo(() => relacoesAnotacoes(base), [base]);
  const referencias = useMemo(() => referenciasVinculadas(base), [base]);
  const fontes = useMemo(() => fontesBibliograficas(base), [base]);
  const modelos = useMemo(() => modelosDoUsuario(base), [base]);
  const comVersoes = vivas.filter((e) => e.versoes.length > 0).length;

  const opcoesEntrada = [...vivas].sort((a, b) =>
    a.titulo.localeCompare(b.titulo, 'pt-BR'),
  );

  function criarProjeto() {
    const resultado = criarProjetoAnotacoes(base, novoProjeto);
    if (!resultado) return;
    if (
      onGravar(
        resultado.base,
        `Projeto "${resultado.projeto.titulo}" criado neste aparelho. Ligue anotações a ele no editor ou pela seleção múltipla.`,
      )
    ) {
      setNovoProjeto('');
      onFiltrarProjeto(resultado.projeto.id);
    }
  }

  function alternarRelacao() {
    if (!relacaoOrigem || !relacaoDestino || relacaoOrigem === relacaoDestino) {
      return;
    }
    const origem = vivas.find((e) => e.id === relacaoOrigem);
    const ligada = origem?.ligacoes.includes(relacaoDestino);
    onGravar(
      alternarRelacaoAnotacoes(base, relacaoOrigem, relacaoDestino),
      ligada
        ? 'Relação desfeita. As anotações continuam intactas.'
        : 'Relação criada. Ela aparece nos dois lados: ida e volta.',
    );
  }

  function registrarFonte() {
    const resultado = registrarFonteBibliografica(base, {
      autor: fonteAutor,
      obra: fonteObra,
      pagina: fontePagina,
    });
    if (!resultado) return;
    if (
      onGravar(
        resultado.base,
        `Fonte registrada: ${resultado.entrada.extra.fonte}. Fica neste aparelho, como você escreveu.`,
      )
    ) {
      setFonteAutor('');
      setFonteObra('');
      setFontePagina('');
    }
  }

  function vincularFonte() {
    const fonte = fontes.find((f) => f.fonte === fonteEscolhida);
    if (!fonte || !fonteAlvo) return;
    onGravar(
      vincularFonteAnotacao(base, fonteAlvo, fonte),
      'Fonte vinculada à anotação.',
    );
  }

  function guardarModelo() {
    if (!modeloOrigem) return;
    const resultado = salvarComoModelo(base, modeloOrigem);
    if (!resultado) return;
    onGravar(
      resultado.base,
      `Modelo "${resultado.modelo.titulo}" guardado. A anotação original não mudou.`,
    );
  }

  return (
    <section
      aria-label="Camada Professor das Anotações"
      className="space-y-4"
    >
      <div className={classeSecao}>
        <h3 className={classeTitulo}>Professor — visão do conjunto</h3>
        <p className={classeTexto}>
          {projetos.length} projeto(s) · {relacoes.length} anotação(ões) com
          relações · {referencias.length} referência(s) vinculada(s) ·{' '}
          {fontes.length} fonte(s) registrada(s) por você · {modelos.length}{' '}
          modelo(s) seu(s) · {comVersoes} anotação(ões) com histórico de
          versões real da base. Tudo na mesma base do Caderno, neste
          aparelho, sem conta e sem sincronização.
        </p>
      </div>

      <details className={classeSecao} open>
        <summary className={classeTitulo}>Projetos</summary>
        <p className={classeTexto}>
          Projeto agrupa anotações de um estudo, aula ou sermão. Toque num
          projeto para ver só os membros dele na lista; exporte o conjunto
          em texto quando quiser.
        </p>
        <div className="flex flex-wrap gap-2">
          <input
            value={novoProjeto}
            onChange={(e) => setNovoProjeto(e.target.value)}
            placeholder="Nome do novo projeto"
            aria-label="Nome do novo projeto"
            className={`${classeCampo} flex-1 basis-56`}
          />
          <DaletButton variant="subtle" size="sm" onClick={criarProjeto}>
            Criar projeto
          </DaletButton>
        </div>
        {projetos.length === 0 ? (
          <p className={classeTexto}>
            Nenhum projeto ainda. Crie o primeiro acima e ligue anotações a
            ele no editor ou selecionando várias na lista.
          </p>
        ) : (
          <ul className="space-y-3">
            {projetos.map((resumo) => (
              <li
                key={resumo.projeto.id}
                className="rounded-lg border border-[var(--dalet-border)] p-3 space-y-2"
              >
                <p className="font-semibold text-[var(--dalet-olive-950)]">
                  {resumo.projeto.titulo}
                </p>
                <p className={classeTexto}>
                  {resumo.membros.length} anotação(ões)
                  {resumo.referencias.length
                    ? ` · Referências: ${resumo.referencias.join('; ')}`
                    : ''}
                  {resumo.fontes.length
                    ? ` · Fontes: ${resumo.fontes.join('; ')}`
                    : ''}
                </p>
                <div className="flex flex-wrap gap-2">
                  <DaletButton
                    variant="subtle"
                    size="sm"
                    onClick={() =>
                      onFiltrarProjeto(
                        projetoFiltro === resumo.projeto.id
                          ? ''
                          : resumo.projeto.id,
                      )
                    }
                  >
                    {projetoFiltro === resumo.projeto.id
                      ? 'Mostrar tudo'
                      : 'Ver membros na lista'}
                  </DaletButton>
                  <DaletButton
                    variant="ghost"
                    size="sm"
                    onClick={() => onAbrirEntrada(resumo.projeto)}
                  >
                    Abrir projeto
                  </DaletButton>
                  <DaletButton
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      baixarArquivo(
                        `projeto-${nomeArquivo(resumo.projeto.titulo)}.md`,
                        exportarProjetoMarkdown(resumo),
                        'text/markdown',
                      )
                    }
                  >
                    Exportar projeto (.md)
                  </DaletButton>
                  <DaletButton
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      baixarArquivo(
                        `projeto-${nomeArquivo(resumo.projeto.titulo)}.json`,
                        exportarAnotacoesJSON([
                          resumo.projeto,
                          ...resumo.membros,
                        ]),
                        'application/json',
                      )
                    }
                  >
                    Exportar projeto (.json)
                  </DaletButton>
                </div>
              </li>
            ))}
          </ul>
        )}
      </details>

      <details className={classeSecao}>
        <summary className={classeTitulo}>Relações entre anotações</summary>
        <p className={classeTexto}>
          Ligue uma anotação a outra (ex.: esboço → ficha de palavra). A
          relação aparece nos dois lados e também dentro do editor.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          <select
            aria-label="Anotação de origem da relação"
            value={relacaoOrigem}
            onChange={(e) => setRelacaoOrigem(e.target.value)}
            className={classeCampo}
          >
            <option value="">De qual anotação…</option>
            {opcoesEntrada.map((e) => (
              <option key={e.id} value={e.id}>
                {e.titulo} ({CADERNO_TIPO_LABELS[e.tipo]})
              </option>
            ))}
          </select>
          <select
            aria-label="Anotação de destino da relação"
            value={relacaoDestino}
            onChange={(e) => setRelacaoDestino(e.target.value)}
            className={classeCampo}
          >
            <option value="">Para qual anotação…</option>
            {opcoesEntrada
              .filter((e) => e.id !== relacaoOrigem)
              .map((e) => (
                <option key={e.id} value={e.id}>
                  {e.titulo} ({CADERNO_TIPO_LABELS[e.tipo]})
                </option>
              ))}
          </select>
        </div>
        <DaletButton variant="subtle" size="sm" onClick={alternarRelacao}>
          Ligar / desligar relação
        </DaletButton>
        {relacoes.length === 0 ? (
          <p className={classeTexto}>Nenhuma relação ainda.</p>
        ) : (
          <ul className="space-y-2">
            {relacoes.map((r) => (
              <li key={r.entrada.id} className="text-sm">
                <button
                  type="button"
                  className="min-h-[48px] font-semibold underline cursor-pointer text-left"
                  onClick={() => onAbrirEntrada(r.entrada)}
                >
                  {r.entrada.titulo}
                </button>
                {r.ligadas.length > 0 && (
                  <span className="text-[var(--dalet-ink-muted)]">
                    {' '}
                    → {r.ligadas.map((l) => l.titulo).join('; ')}
                  </span>
                )}
                {r.ligadasDeVolta.length > 0 && (
                  <span className="text-[var(--dalet-ink-muted)]">
                    {' '}
                    · ligado de volta por:{' '}
                    {r.ligadasDeVolta.map((l) => l.titulo).join('; ')}
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </details>

      <details className={classeSecao}>
        <summary className={classeTitulo}>Referências vinculadas</summary>
        <p className={classeTexto}>
          Passagens ligadas às suas anotações, agrupadas. Toque na
          referência para abrir no Leitor; toque no título para abrir a
          anotação.
        </p>
        {referencias.length === 0 ? (
          <p className={classeTexto}>
            Nenhuma referência vinculada ainda. Anote a partir de um
            versículo no Leitor ou preencha a referência no editor.
          </p>
        ) : (
          <ul className="space-y-3">
            {referencias.map((grupo) => (
              <li key={grupo.referencia} className="space-y-1">
                {grupo.bookId && grupo.chapter ? (
                  <button
                    type="button"
                    className="min-h-[48px] font-semibold text-[var(--dalet-gold-700)] underline cursor-pointer text-left"
                    onClick={() =>
                      onAbrirVersiculo(
                        grupo.bookId!,
                        grupo.chapter!,
                        grupo.verse,
                      )
                    }
                  >
                    {grupo.referencia}
                  </button>
                ) : (
                  <p className="font-semibold">{grupo.referencia}</p>
                )}
                <p className={classeTexto}>
                  {grupo.entradas.map((e, i) => (
                    <span key={e.id}>
                      {i > 0 ? '; ' : ''}
                      <button
                        type="button"
                        className="underline cursor-pointer"
                        onClick={() => onAbrirEntrada(e)}
                      >
                        {e.titulo}
                      </button>
                    </span>
                  ))}
                </p>
              </li>
            ))}
          </ul>
        )}
      </details>

      <details className={classeSecao}>
        <summary className={classeTitulo}>Fontes bibliográficas</summary>
        <p className={classeTexto}>
          Fontes que você mesmo registrou (autor, obra, página). O Dalet
          não inventa nem busca fonte fora: fica como você escreveu, neste
          aparelho.
        </p>
        <div className="grid gap-2 sm:grid-cols-3">
          <input
            value={fonteAutor}
            onChange={(e) => setFonteAutor(e.target.value)}
            placeholder="Autor"
            aria-label="Autor da fonte"
            className={classeCampo}
          />
          <input
            value={fonteObra}
            onChange={(e) => setFonteObra(e.target.value)}
            placeholder="Obra"
            aria-label="Obra da fonte"
            className={classeCampo}
          />
          <input
            value={fontePagina}
            onChange={(e) => setFontePagina(e.target.value)}
            placeholder="Página (opcional)"
            aria-label="Página da fonte"
            className={classeCampo}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <DaletButton variant="subtle" size="sm" onClick={registrarFonte}>
            Registrar fonte
          </DaletButton>
          <DaletButton
            variant="ghost"
            size="sm"
            onClick={() =>
              baixarArquivo(
                'bibliografia-dalet.md',
                exportarBibliografiaMarkdown(fontes),
                'text/markdown',
              )
            }
          >
            Exportar bibliografia (.md)
          </DaletButton>
        </div>
        {fontes.length === 0 ? (
          <p className={classeTexto}>Nenhuma fonte registrada ainda.</p>
        ) : (
          <>
            <ul className="space-y-2">
              {fontes.map((f) => (
                <li key={f.fonte} className="text-sm">
                  <span className="font-semibold">{f.fonte}</span>
                  {f.citantes.length > 0 && (
                    <span className="text-[var(--dalet-ink-muted)]">
                      {' '}
                      · citada em:{' '}
                      {f.citantes.map((c) => c.titulo).join('; ')}
                    </span>
                  )}
                  {f.entrada && (
                    <button
                      type="button"
                      className="ml-2 underline cursor-pointer"
                      onClick={() => onAbrirEntrada(f.entrada!)}
                    >
                      Abrir
                    </button>
                  )}
                </li>
              ))}
            </ul>
            <div className="grid gap-2 sm:grid-cols-2">
              <select
                aria-label="Fonte para vincular"
                value={fonteEscolhida}
                onChange={(e) => setFonteEscolhida(e.target.value)}
                className={classeCampo}
              >
                <option value="">Escolha a fonte…</option>
                {fontes.map((f) => (
                  <option key={f.fonte} value={f.fonte}>
                    {f.fonte}
                  </option>
                ))}
              </select>
              <select
                aria-label="Anotação que cita a fonte"
                value={fonteAlvo}
                onChange={(e) => setFonteAlvo(e.target.value)}
                className={classeCampo}
              >
                <option value="">Vincular a qual anotação…</option>
                {opcoesEntrada.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.titulo}
                  </option>
                ))}
              </select>
            </div>
            <DaletButton variant="subtle" size="sm" onClick={vincularFonte}>
              Vincular fonte à anotação
            </DaletButton>
          </>
        )}
      </details>

      <details className={classeSecao}>
        <summary className={classeTitulo}>Modelos de anotação</summary>
        <p className={classeTexto}>
          Guarde uma anotação sua como modelo e crie cópias editáveis a
          partir dela. Os modelos do sistema (sermão, aula, célula, artigo)
          continuam nos botões acima da lista.
        </p>
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Anotação para guardar como modelo"
            value={modeloOrigem}
            onChange={(e) => setModeloOrigem(e.target.value)}
            className={`${classeCampo} flex-1 basis-56`}
          >
            <option value="">Escolha uma anotação…</option>
            {opcoesEntrada
              .filter((e) => e.tipo !== 'modelo')
              .map((e) => (
                <option key={e.id} value={e.id}>
                  {e.titulo}
                </option>
              ))}
          </select>
          <DaletButton variant="subtle" size="sm" onClick={guardarModelo}>
            Guardar como modelo
          </DaletButton>
        </div>
        {modelos.length === 0 ? (
          <p className={classeTexto}>Nenhum modelo seu ainda.</p>
        ) : (
          <ul className="space-y-2">
            {modelos.map((modelo) => (
              <li
                key={modelo.id}
                className="flex flex-wrap items-center gap-2 text-sm"
              >
                <span className="font-semibold">{modelo.titulo}</span>
                <DaletButton
                  variant="subtle"
                  size="sm"
                  onClick={() => onNovaEntrada(criarDeModelo(modelo))}
                >
                  Nova anotação deste modelo
                </DaletButton>
                <DaletButton
                  variant="ghost"
                  size="sm"
                  onClick={() => onAbrirEntrada(modelo)}
                >
                  Abrir modelo
                </DaletButton>
              </li>
            ))}
          </ul>
        )}
      </details>

      <details className={classeSecao}>
        <summary className={classeTitulo}>Exportações do conjunto</summary>
        <p className={classeTexto}>
          Baixa arquivo real gerado neste aparelho. Word, PDF, imagem e
          slides de uma anotação continuam no editor completo, ao abrir a
          anotação.
        </p>
        <div className="flex flex-wrap gap-2">
          <DaletButton
            variant="subtle"
            size="sm"
            onClick={() =>
              baixarArquivo(
                'anotacoes-dalet.md',
                exportarAnotacoesMarkdown(vivas),
                'text/markdown',
              )
            }
          >
            Todas as anotações (.md)
          </DaletButton>
          <DaletButton
            variant="ghost"
            size="sm"
            onClick={() =>
              baixarArquivo(
                'anotacoes-dalet.json',
                exportarAnotacoesJSON(vivas),
                'application/json',
              )
            }
          >
            Todas as anotações (.json)
          </DaletButton>
        </div>
      </details>
    </section>
  );
}
