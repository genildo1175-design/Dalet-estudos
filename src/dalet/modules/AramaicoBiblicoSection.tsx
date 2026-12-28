import { EnciclopediaIdiomasSection } from './EnciclopediaIdiomasSection';
import {
  BIBLIOGRAFIA_ARAMAICO,
  EXERCICIOS_ARAMAICO,
  LEITURA_DANIEL_7,
  SECOES_ARAMAICO,
} from '../data/aramaicoBiblico';

/**
 * Enciclopédia de Idiomas — Lote 4: Aramaico Bíblico.
 * Sem duplicar os cartões do alfabeto quadrado (área Hebraico
 * Bíblico) nem o Strong/interlinear: liga para eles. Pronúncia pela
 * voz hebraica do aparelho, aproximação declarada na tela — não há
 * voz aramaica nos aparelhos comuns. Nenhuma imagem neste lote.
 */
export function AramaicoBiblicoSection({
  onAbrirStrong,
}: {
  onAbrirStrong: () => void;
}) {
  return (
    <EnciclopediaIdiomasSection
      prefixo="ara"
      titulo="Aramaico bíblico: formação completa"
      introducao="Esta área é o curso do aramaico bíblico: história e dialetos, escrita e fonologia, substantivo e estado enfático, sistema verbal, sintaxe, as palavras de Jesus e leitura guiada de Daniel 7.13–14. Os cartões das 22 letras quadradas ficam na área Hebraico Bíblico deste Laboratório — a escrita é a mesma; o significado e as ocorrências de cada palavra ficam no"
      secoes={SECOES_ARAMAICO}
      leituraTitulo="Leitura guiada: Daniel 7.13–14"
      leituraChamada="Palavra por palavra, com análise morfológica e o número Strong onde conferido, para ver significado e ocorrências no Dicionário Strong — sem duplicar o verbete aqui. Para o texto inteiro com interlinear, abra Daniel 7 no Leitor. A pronúncia usa a voz hebraica do aparelho, aproximação declarada: não há voz aramaica nos aparelhos comuns."
      leitura={LEITURA_DANIEL_7}
      exercicios={EXERCICIOS_ARAMAICO}
      bibliografia={BIBLIOGRAFIA_ARAMAICO}
      idiomaVoz="he-IL"
      langTexto="arc"
      rtl
      onAbrirStrong={onAbrirStrong}
    />
  );
}
