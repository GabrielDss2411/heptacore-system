// As datas do banco (instantes em UTC) na hora de Brasília, como as telas mostram.
const BRASILIA = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

/** A data (AAAA-MM-DD) e a hora (HH:MM) de um instante, em Brasília. */
export function emBrasilia(instante: string | Date) {
  const p = Object.fromEntries(BRASILIA.formatToParts(new Date(instante)).map((x) => [x.type, x.value]));
  return { data: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}` };
}
