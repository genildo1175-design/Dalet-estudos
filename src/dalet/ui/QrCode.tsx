import { useMemo } from 'react';
import { matrizQr } from '../telao/qrTelao';

/**
 * QR code desenhado no próprio aparelho, reusando o gerador do
 * Telão (sem biblioteca nova, sem serviço externo: o código de
 * entrada nunca sai para site de QR de terceiros).
 * Só carrega com o módulo que o mostra (Conta ou ADM).
 */
export function QrCode({
  texto,
  rotulo,
  classe = 'h-56 w-56 max-w-[72vw]',
}: {
  texto: string;
  rotulo: string;
  classe?: string;
}) {
  const matriz = useMemo(() => {
    try {
      return matrizQr(texto);
    } catch {
      return null;
    }
  }, [texto]);
  if (!matriz) return null;
  const margem = 4;
  const tamanho = matriz.length + margem * 2;
  const caminho = matriz
    .flatMap((linha, y) =>
      linha.flatMap((escuro, x) =>
        escuro ? [`M${x + margem} ${y + margem}h1v1h-1z`] : [],
      ),
    )
    .join('');
  return (
    <svg
      viewBox={`0 0 ${tamanho} ${tamanho}`}
      className={`${classe} shrink-0 rounded-2xl border border-[var(--dalet-border)] bg-white p-1`}
      role="img"
      aria-label={rotulo}
    >
      <rect width={tamanho} height={tamanho} fill="#ffffff" />
      <path d={caminho} fill="#16280d" />
    </svg>
  );
}
