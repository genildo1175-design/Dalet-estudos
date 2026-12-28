/**
 * Pronúncia pela voz do aparelho (speechSynthesis), sem arquivo de
 * áudio. A voz e a qualidade variam por aparelho e sistema — isso é
 * declarado na tela onde o botão aparece.
 */
export function falarPronuncia(
  texto: string,
  idioma: 'he-IL' | 'el-GR' | 'pt-BR' | 'it-IT',
) {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const fala = new SpeechSynthesisUtterance(texto);
    fala.lang = idioma;
    fala.rate = 0.85;
    const voz = synth
      .getVoices()
      .find((v) => v.lang.toLowerCase().startsWith(idioma.slice(0, 2)));
    if (voz) fala.voice = voz;
    synth.speak(fala);
  } catch {
    /* aparelho sem voz: silêncio honesto, sem erro na tela */
  }
}
