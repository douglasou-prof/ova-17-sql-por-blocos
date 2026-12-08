import { consultaVazia, novoIdCondicao, type Consulta } from './sql'

export type Desafio = {
  titulo: string
  enunciado: string
  dica: string
  referencia: Consulta
}

function referencia(parcial: Partial<Consulta>): Consulta {
  return { ...consultaVazia(), tabela: 'alunos', ...parcial }
}

export const DESAFIOS: Desafio[] = [
  {
    titulo: 'Colunas e tabela',
    enunciado: 'Mostre o nome e o curso de todos os alunos da tabela.',
    dica: 'No SELECT, encaixe as colunas nome e curso. No FROM, encaixe a tabela alunos. Não precisa de filtro nem de ordenação.',
    referencia: referencia({ colunas: ['nome', 'curso'] }),
  },
  {
    titulo: 'Filtrando com AND',
    enunciado:
      'Mostre o nome e a nota dos alunos do curso de Informática que têm nota maior que 7.',
    dica: "No WHERE coloque duas condições ligadas pelo conector E (AND): curso = 'Informática' e nota > 7. As duas precisam ser verdadeiras ao mesmo tempo.",
    referencia: referencia({
      colunas: ['nome', 'nota'],
      condicoes: [
        { id: novoIdCondicao(), coluna: 'curso', operador: '=', valor: 'Informática' },
        { id: novoIdCondicao(), coluna: 'nota', operador: '>', valor: '7' },
      ],
      logica: 'AND',
    }),
  },
  {
    titulo: 'Maior ou igual + ordem crescente',
    enunciado:
      'Mostre o nome e a nota dos alunos com nota maior ou igual a 8, em ordem alfabética pelo nome (de A para Z).',
    dica: 'O operador >= inclui o próprio 8 na lista. No ORDER BY escolha a coluna nome com direção ASC (crescente).',
    referencia: referencia({
      colunas: ['nome', 'nota'],
      condicoes: [{ id: novoIdCondicao(), coluna: 'nota', operador: '>=', valor: '8' }],
      ordem: { coluna: 'nome', direcao: 'ASC' },
    }),
  },
  {
    titulo: 'Procurando padrões com LIKE',
    enunciado:
      "Mostre o nome e a cidade dos alunos que moram em uma cidade cujo nome termina com 'Iguaçu'.",
    dica: "Use o operador LIKE com o padrão '%Iguaçu'. O símbolo % representa “qualquer quantidade de caracteres” antes da palavra, então o filtro pega 'Foz do Iguaçu'. Com o operador = seria preciso escrever o nome completo da cidade.",
    referencia: referencia({
      colunas: ['nome', 'cidade'],
      condicoes: [{ id: novoIdCondicao(), coluna: 'cidade', operador: 'LIKE', valor: '%Iguaçu' }],
    }),
  },
  {
    titulo: 'Top 3: ORDER BY + LIMIT',
    enunciado: 'Mostre o nome e a nota dos 3 alunos com as maiores notas.',
    dica: 'Ordene pela coluna nota em ordem decrescente (DESC) e encaixe LIMIT 3 para cortar a lista depois da ordenação.',
    referencia: referencia({
      colunas: ['nome', 'nota'],
      ordem: { coluna: 'nota', direcao: 'DESC' },
      limite: 3,
    }),
  },
]
