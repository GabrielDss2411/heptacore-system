/** Junta os nomes de classe que valem, pulando os vazios: juntar('a', falso && 'b', 'c') → 'a c'. */
export function juntar(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}
