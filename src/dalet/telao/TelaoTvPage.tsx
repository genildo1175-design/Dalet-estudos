/**
 * Tela da TV do Telão (Fase 1, 1 jan 2027): endereço próprio
 * /telao/<codigo>, sem login, sem menus e sem botões — só o
 * versículo em letra grande, a tela de espera com a marca Dalet
 * ou a tela preta. Consulta o estado a cada 2 segundos; se a
 * internet cair, mantém o último versículo e continua tentando.
 */
import { useEffect, useRef, useState } from 'react';
import {
  lerTelaoDaTv,
  ESTADO_ESPERA,
  type EstadoTelao,
} from '../core/telaoService';
import { DaletSymbol } from '../ui/DaletSymbol';

export default function TelaoTvPage({ codigo }: { codigo: string }) {
  const [estado, setEstado] = useState<EstadoTelao>(ESTADO_ESPERA);
  const [conhecido, setConhecido] = useState<boolean | null>(null);
  const ultimoRef = useRef<string>('');

  useEffect(() => {
    let vivo = true;
    let temporizador: ReturnType<typeof setTimeout> | undefined;
    const consultar = async () => {
      const controle = new AbortController();
      const limite = setTimeout(() => controle.abort(), 8000);
      try {
        const novo = await lerTelaoDaTv(codigo, controle.signal);
        if (!vivo) return;
        setConhecido(novo !== null);
        const proximo = novo ?? ESTADO_ESPERA;
        const assinatura = JSON.stringify(proximo);
        if (assinatura !== ultimoRef.current) {
          ultimoRef.current = assinatura;
          setEstado(proximo);
        }
      } catch {
        // Queda de internet: mantém o que está na tela e tenta de novo.
      } finally {
        clearTimeout(limite);
        if (vivo) temporizador = setTimeout(consultar, 2000);
      }
    };
    void consultar();
    return () => {
      vivo = false;
      if (temporizador) clearTimeout(temporizador);
    };
  }, [codigo]);

  const escuro = estado.tema === 'escuro' || estado.tipo === 'preto';
  const fundo = estado.tipo === 'preto' ? '#000000' : escuro ? '#14100A' : '#FAF6EC';
  const tinta = escuro ? '#FAF6EC' : '#1E2A1A';
  const dourado = escuro ? '#D9B45B' : '#8A6D1F';

  return (
    <main
      className="dalet-telao-tv"
      style={{
        minHeight: '100dvh',
        background: fundo,
        color: tinta,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '4vmin 6vmin',
        textAlign: 'center',
        boxSizing: 'border-box',
        overflow: 'hidden',
      }}
    >
      {estado.tipo === 'preto' ? null : estado.tipo === 'versiculo' ? (
        <>
          <p
            style={{
              margin: 0,
              color: dourado,
              fontSize: 'clamp(20px, 3.4vmin, 44px)',
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            {estado.referencia}
            {estado.traducao ? ` · ${estado.traducao}` : ''}
          </p>
          <p
            style={{
              margin: '3vmin 0 0',
              maxWidth: '24ch',
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: `clamp(28px, ${(estado.tamanho / 100) * 7.2}vmin, 160px)`,
              lineHeight: 1.25,
              fontWeight: 600,
              textWrap: 'balance',
            }}
          >
            {estado.texto}
          </p>
          <div style={{ marginTop: '4vmin', opacity: 0.85 }}>
            <DaletSymbol size="lg" tone={escuro ? 'ivory' : 'olive'} framed={false} />
          </div>
        </>
      ) : (
        <>
          <DaletSymbol size="xl" tone={escuro ? 'ivory' : 'olive'} framed={false} />
          <p
            style={{
              margin: '3vmin 0 0',
              fontFamily: 'Georgia, "Times New Roman", serif',
              fontSize: 'clamp(24px, 4.5vmin, 56px)',
              fontWeight: 600,
            }}
          >
            {conhecido === false
              ? 'Este link de telão não está ativo'
              : 'Aguardando o próximo versículo'}
          </p>
          <p
            style={{
              margin: '1.5vmin 0 0',
              color: dourado,
              fontSize: 'clamp(16px, 2.4vmin, 30px)',
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
            }}
          >
            Dalet Estudos
          </p>
        </>
      )}
    </main>
  );
}
