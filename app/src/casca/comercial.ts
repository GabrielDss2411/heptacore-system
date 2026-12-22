// Os documentos do repositório comercial (o modelo do contrato, a proposta, os e-mails), que o protótipo abria por um caminho
// relativo (../../../../../comercial/...). No app, o caminho vira o endereço que o Vite serve no computador (__COMERCIAL__,
// no vite.config.ts). Na stack, os documentos vêm do armazenamento, e esta função passa a montar o endereço dele.
declare const __COMERCIAL__: string;

export function documentoDoComercial(caminho: string) {
  const i = caminho.indexOf('comercial/');
  return i < 0 ? caminho : `${__COMERCIAL__}/${caminho.slice(i + 'comercial/'.length)}`;
}
