/**
 * Tipos comuns dos lotes 4 e 5 da Enciclopédia de Idiomas.
 * Um renderizador só (EnciclopediaIdiomasSection) serve às duas abas,
 * para não duplicar a estrutura das seções acadêmicas anteriores.
 */
import type { SeloAcademico } from './hebraicoAcademico';

export interface PalavraOuvir {
  texto: string;
  transliteracao: string;
  significado: string;
}

export interface BlocoEnciclopedia {
  titulo: string;
  texto: string;
  selo?: SeloAcademico;
  tabela?: { cabecalho: string[]; linhas: string[][] };
  ouvir?: PalavraOuvir[];
}

export interface SecaoEnciclopedia {
  id: string;
  titulo: string;
  chamada: string;
  blocos: BlocoEnciclopedia[];
}

export interface PalavraLeitura {
  texto: string;
  transliteracao: string;
  analise: string;
  significado: string;
  strong: string;
}

export interface LeituraGuiada {
  referencia: string;
  palavras: PalavraLeitura[];
}

export interface ExercicioEnciclopedia {
  pergunta: string;
  opcoes: string[];
  resposta: number;
  explicacao: string;
}
