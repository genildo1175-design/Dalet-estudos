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
  imagem,
}: {
  /** Selo curto que a página já mostra (ex.: "Minha Biblioteca"). */
  selo?: string;
  /** Título atual da página, sem texto novo. */
  titulo: string;
  /** Imagem já existente da casa para este assunto (decorativa). */
  imagem: string;
}) {
  return (
    <div className="min-w-0 space-y-3">
      <hr className="mb-filete" aria-hidden="true" />
      {selo ? <p className="mb-kicker">{selo}</p> : null}
      <h2 className="mb-manchete">{titulo}</h2>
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
    </div>
  );
}
