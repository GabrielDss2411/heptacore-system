/** Uma promessa que já respondeu e chama o `then` na mesma hora, sem esperar a fila do JavaScript: com ela, o servidor
 *  falso entrega os dados no mesmo instante em que a tela abre, e o teste vê a tela pronta logo depois do abrir(), como
 *  antes de os dados virem do banco. Os provedores usam só o `then` dela (nunca o await). */
export function naHora<T>(valor: T): Promise<T> {
  const p = {
    then(ok?: (v: T) => unknown) { return naHora(ok ? ok(valor) : valor); },
    catch() { return p; },
    finally(f?: () => void) { f?.(); return p; },
  };
  return p as unknown as Promise<T>;
}
