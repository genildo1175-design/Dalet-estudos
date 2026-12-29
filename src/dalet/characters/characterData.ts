import type { BiblicalCharacterEntry, CharacterCategory } from './contracts';

export const CHARACTER_CATEGORY_LABELS: Record<
  Exclude<CharacterCategory, 'todas'>,
  string
> = {
  patriarcas: 'Patriarcas',
  profetas: 'Profetas',
  reis: 'Reis',
  sacerdotes: 'Sacerdotes',
  juizes: 'Juízes',
  apostolos: 'Apóstolos',
  discipulos: 'Discípulos',
  mulheres: 'Mulheres da Bíblia',
  governantes_estrangeiros: 'Governantes estrangeiros',
  personagens_historicos: 'Personagens históricos',
};

import { carregarDadosServidor } from '../core/dadosServidor';

interface DadosPersonagens {
  rotulos: typeof CHARACTER_CATEGORY_LABELS;
  personagens: BiblicalCharacterEntry[];
}

/**
 * Catálogo acadêmico de personagens bíblicos no servidor
 * (29 dez 2026): as 43 fichas moram em
 * public/dados/personagens-v1.json, fora do JS. Só baixa ao
 * abrir Personagens, Biblioteca, busca ou "quem foi"; a cópia
 * fica no aparelho para sem internet depois da primeira abertura.
 * Etimologias incertas ou não documentadas são explicitamente
 * sinalizadas como tal nas fichas.
 */
export async function carregarPersonagens(): Promise<BiblicalCharacterEntry[]> {
  const dados = await carregarDadosServidor<DadosPersonagens>(
    'personagens-v1.json',
    (valor): valor is DadosPersonagens =>
      Boolean(
        valor &&
          typeof valor === 'object' &&
          Array.isArray((valor as DadosPersonagens).personagens) &&
          (valor as DadosPersonagens).personagens.length > 0 &&
          (valor as DadosPersonagens).personagens.every(
            (pessoa) =>
              Boolean(pessoa) &&
              typeof pessoa.id === 'string' &&
              typeof pessoa.name === 'string' &&
              Array.isArray(pessoa.references),
          ),
      ),
  );
  return dados.personagens;
}
