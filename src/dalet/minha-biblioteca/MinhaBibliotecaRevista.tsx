/**
 * Peças visuais compartilhadas da revista digital da Minha Biblioteca
 * (20 dez 2026, modelo da imagem de referência de Genildo): filete,
 * selo, manchete serifada e faixa de imagem da casa. Só apresentação —
 * os textos vêm das páginas que já existem (título e selo atuais) e a
 * imagem é a que a tela inicial já usa para o mesmo assunto, uma por
 * página, sem motivo duplicado entre as quatro. Nenhuma função,
 * destino, dado, nível ou persistência passa por aqui.
 */

export function CabecalhoRevistaMinhaBiblioteca({
  selo,
  titulo,
  subtitulo,
  imagem,
}: {
  /** Selo curto que a página já mostra (ex.: "Minha Biblioteca"). */
  selo?: string;
  /** Título atual da página, sem texto novo. */
  titulo: string;
  /** Linha de apresentação sob a manchete, quando a página tem uma. */
  subtitulo?: string;
  /**
   * Imagem já existente da casa para este assunto (decorativa).
   * Ausente quando a própria página já abre com a imagem do assunto
   * (aba Ler da Biblioteca: a estante), para não duplicar o motivo.
   */
  imagem?: string;
}) {
  return (
    <div className="min-w-0 space-y-3">
      <hr className="mb-filete" aria-hidden="true" />
      {selo ? <p className="mb-kicker">{selo}</p> : null}
      <h2 className="mb-manchete">{titulo}</h2>
      {subtitulo ? <p className="mb-subtitulo">{subtitulo}</p> : null}
      {imagem ? (
        <img
          src={imagem}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          className="mb-imagem"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
      ) : null}
    </div>
  );
}
