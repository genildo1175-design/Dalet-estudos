/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense } from 'react';
import { DaletShell } from './dalet/components/DaletShell';
import { codigoDoCaminho } from './dalet/core/telaoService';

// Tela da TV do Telão (Fase 1, 1 jan 2027): o endereço
// /telao/<codigo> abre só a apresentação, sem casca, sem menu e
// sem login — a TV não entra no aplicativo. Preguiçosa: quem usa
// o Dalet normalmente nunca baixa esta tela.
const TelaoTvPage = lazy(() => import('./dalet/telao/TelaoTvPage'));

export default function App() {
  const codigoTelao =
    typeof window !== 'undefined'
      ? codigoDoCaminho(window.location.pathname)
      : null;
  if (codigoTelao) {
    return (
      <Suspense fallback={null}>
        <TelaoTvPage codigo={codigoTelao} />
      </Suspense>
    );
  }
  return <DaletShell />;
}
