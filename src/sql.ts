/**
 * Motor didático do OVA 17.
 * - Dados de exemplo em memória (tabela alunos, 12 registros).
 * - Montagem da string SQL a partir dos blocos.
 * - Interpretador simples (tokenizador + parser + executor) escrito em JS/TS puro,
 *   SEM eval e SEM bibliotecas externas.
 */

export type Aluno = {
  id: number
  nome: string
  curso: string
  nota: number
  cidade: string
}

export const ALUNOS: Aluno[] = [
  { id: 1, nome: 'Ana Beatriz Souza', curso: 'Informática', nota: 9.5, cidade: 'Assis Chateaubriand' },
  { id: 2, nome: 'Bruno Lima', curso: 'Informática', nota: 6.2, cidade: 'Toledo' },
  { id: 3, nome: 'Carla Mendes', curso: 'Edificações', nota: 8.4, cidade: 'Cascavel' },
  { id: 4, nome: 'Diego Ferreira', curso: 'Informática', nota: 7.8, cidade: 'Assis Chateaubriand' },
  { id: 5, nome: 'Elisa Rocha', curso: 'Agropecuária', nota: 5.9, cidade: 'Marechal Cândido Rondon' },
  { id: 6, nome: 'Felipe Andrade', curso: 'Informática', nota: 8.9, cidade: 'Foz do Iguaçu' },
  { id: 7, nome: 'Gabriela Nunes', curso: 'Química', nota: 7.1, cidade: 'Toledo' },
  { id: 8, nome: 'Henrique Alves', curso: 'Edificações', nota: 9.1, cidade: 'Cascavel' },
  { id: 9, nome: 'Isabela Costa', curso: 'Informática', nota: 4.8, cidade: 'Assis Chateaubriand' },
  { id: 10, nome: 'João Pedro Martins', curso: 'Alimentos', nota: 7.5, cidade: 'Palotina' },
  { id: 11, nome: 'Karina Dias', curso: 'Química', nota: 6.7, cidade: 'Foz do Iguaçu' },
  { id: 12, nome: 'Lucas Pereira', curso: 'Informática', nota: 8.0, cidade: 'Marechal Cândido Rondon' },
]

export type TipoColuna = 'numero' | 'texto'

export type ColunaInfo = {
  nome: string
  tipo: TipoColuna
  rotulo: string
}

export const COLUNAS: ColunaInfo[] = [
  { nome: 'id', tipo: 'numero', rotulo: 'número' },
  { nome: 'nome', tipo: 'texto', rotulo: 'texto' },
  { nome: 'curso', tipo: 'texto', rotulo: 'texto' },
  { nome: 'nota', tipo: 'numero', rotulo: 'número' },
  { nome: 'cidade', tipo: 'texto', rotulo: 'texto' },
]

export const TABELA = { nome: 'alunos', registros: ALUNOS.length }

export const CURSOS = Array.from(new Set(ALUNOS.map((a) => a.curso))).sort((a, b) =>
  a.localeCompare(b, 'pt-BR'),
)

export const CIDADES = Array.from(new Set(ALUNOS.map((a) => a.cidade))).sort((a, b) =>
  a.localeCompare(b, 'pt-BR'),
)

export function colunaInfo(nome: string): ColunaInfo | undefined {
  return COLUNAS.find((c) => c.nome === nome)
}

export type Operador = '=' | '>' | '<' | '>=' | 'LIKE'

export const OPERADORES: { valor: Operador; rotulo: string; descricao: string }[] = [
  { valor: '=', rotulo: '=', descricao: 'igual' },
  { valor: '>', rotulo: '>', descricao: 'maior que' },
  { valor: '<', rotulo: '<', descricao: 'menor que' },
  { valor: '>=', rotulo: '>=', descricao: 'maior/igual' },
  { valor: 'LIKE', rotulo: 'LIKE', descricao: 'parecido (%)' },
]

export type Condicao = {
  id: string
  coluna: string
  operador: Operador
  valor: string
}

export type Direcao = 'ASC' | 'DESC'

export type Consulta = {
  colunas: string[]
  tabela: string | null
  condicoes: Condicao[]
  logica: 'AND' | 'OR'
  ordem: { coluna: string; direcao: Direcao } | null
  limite: number | null
}

export function consultaVazia(): Consulta {
  return { colunas: [], tabela: null, condicoes: [], logica: 'AND', ordem: null, limite: null }
}

let sequencia = 0
export function novoIdCondicao(): string {
  sequencia += 1
  return `c${sequencia}`
}

export type Payload =
  | { kind: 'coluna'; coluna: string }
  | { kind: 'tabela'; tabela: string }
  | { kind: 'condicao' }
  | { kind: 'ordem' }
  | { kind: 'limite'; valor: number }

/** Valor formatado como aparece na string SQL. */
export function valorSql(condicao: Condicao): string {
  const info = colunaInfo(condicao.coluna)
  const bruto = condicao.valor.trim()
  if (bruto === '') return '?'
  if (info?.tipo === 'numero') return bruto.replace(',', '.')
  return `'${bruto.replace(/'/g, "''")}'`
}

/** Um fragmento da condição, usado nos cartões da paleta e do encaixe. */
export function fragmentoCondicao(condicao: Condicao): string {
  return `${condicao.coluna} ${condicao.operador} ${valorSql(condicao)}`
}

/** Monta a string SQL exibida na tela (e que será interpretada). */
export function montarSql(q: Consulta): string {
  const partes: string[] = []
  partes.push(`SELECT ${q.colunas.length > 0 ? q.colunas.join(', ') : '?'}`)
  partes.push(`FROM ${q.tabela ?? '?'}`)

  if (q.condicoes.length > 0) {
    const lista = q.condicoes.map((c) => fragmentoCondicao(c)).join(` ${q.logica} `)
    partes.push(`WHERE ${lista}`)
  }
  if (q.ordem) {
    partes.push(`ORDER BY ${q.ordem.coluna} ${q.ordem.direcao}`)
  }
  if (q.limite !== null) {
    partes.push(`LIMIT ${q.limite}`)
  }
  return partes.join(' ')
}

/* ------------------------------------------------------------------ */
/* Interpretador: tokenizador                                          */
/* ------------------------------------------------------------------ */

type Token =
  | { tipo: 'palavra'; valor: string }
  | { tipo: 'texto'; valor: string }
  | { tipo: 'numero'; valor: string }
  | { tipo: 'op'; valor: string }
  | { tipo: 'virgula'; valor: string }
  | { tipo: 'estrela'; valor: string }
  | { tipo: 'interrogacao'; valor: string }

export class ErroSql extends Error {}

function tokenizar(sql: string): Token[] {
  const tokens: Token[] = []
  let i = 0
  while (i < sql.length) {
    const ch = sql[i]

    if (/\s/.test(ch)) {
      i += 1
      continue
    }

    if (ch === "'") {
      let j = i + 1
      let valor = ''
      let fechou = false
      while (j < sql.length) {
        if (sql[j] === "'") {
          if (sql[j + 1] === "'") {
            valor += "'"
            j += 2
            continue
          }
          fechou = true
          break
        }
        valor += sql[j]
        j += 1
      }
      if (!fechou) {
        throw new ErroSql('Há um texto sem a aspa simples de fechamento na condição WHERE.')
      }
      tokens.push({ tipo: 'texto', valor })
      i = j + 1
      continue
    }

    if (ch === ',') {
      tokens.push({ tipo: 'virgula', valor: ',' })
      i += 1
      continue
    }
    if (ch === '*') {
      tokens.push({ tipo: 'estrela', valor: '*' })
      i += 1
      continue
    }
    if (ch === '?') {
      tokens.push({ tipo: 'interrogacao', valor: '?' })
      i += 1
      continue
    }

    if ('=<>!'.includes(ch)) {
      let op = ch
      i += 1
      if ((ch === '>' || ch === '<') && sql[i] === '=') {
        op += '='
        i += 1
      } else if (ch === '<' && sql[i] === '>') {
        op += '>'
        i += 1
      } else if (ch === '!' && sql[i] === '=') {
        op += '='
        i += 1
      }
      tokens.push({ tipo: 'op', valor: op })
      continue
    }

    if (/[0-9]/.test(ch)) {
      let j = i
      while (j < sql.length && /[0-9.]/.test(sql[j])) j += 1
      tokens.push({ tipo: 'numero', valor: sql.slice(i, j) })
      i = j
      continue
    }

    if (/[A-Za-z_]/.test(ch)) {
      let j = i
      while (j < sql.length && /[A-Za-z0-9_]/.test(sql[j])) j += 1
      tokens.push({ tipo: 'palavra', valor: sql.slice(i, j) })
      i = j
      continue
    }

    throw new ErroSql(`Não entendi o caractere "${ch}" na consulta.`)
  }
  return tokens
}

/* ------------------------------------------------------------------ */
/* Interpretador: parser                                               */
/* ------------------------------------------------------------------ */

type CondicaoAst = { coluna: string; operador: string; valor: string | number }

type Ast = {
  colunas: string[]
  tabela: string
  condicoes: CondicaoAst[]
  logica: 'AND' | 'OR'
  ordem: { coluna: string; direcao: Direcao } | null
  limite: number | null
}

function analisar(sql: string): Ast {
  const tokens = tokenizar(sql)
  let pos = 0

  const olhar = (): Token | undefined => tokens[pos]
  const avancar = (): Token => {
    const token = tokens[pos]
    pos += 1
    return token
  }
  const ehPalavra = (token: Token | undefined, palavra: string): boolean =>
    token !== undefined && token.tipo === 'palavra' && token.valor.toUpperCase() === palavra
  const esperarPalavra = (palavra: string, mensagem: string) => {
    if (!ehPalavra(olhar(), palavra)) throw new ErroSql(mensagem)
    avancar()
  }
  const lerColuna = (mensagemVazio: string): string => {
    const token = olhar()
    if (!token || token.tipo === 'interrogacao') throw new ErroSql(mensagemVazio)
    if (token.tipo !== 'palavra') {
      throw new ErroSql(`Esperava o nome de uma coluna, mas encontrei "${token.valor}".`)
    }
    const info = colunaInfo(token.valor.toLowerCase())
    if (!info) {
      throw new ErroSql(
        `A coluna "${token.valor}" não existe na tabela alunos. Colunas disponíveis: ${COLUNAS.map((c) => c.nome).join(', ')}.`,
      )
    }
    avancar()
    return info.nome
  }

  esperarPalavra('SELECT', 'Toda consulta começa com a palavra SELECT.')

  const colunas: string[] = []
  if (olhar()?.tipo === 'estrela') {
    avancar()
    colunas.push(...COLUNAS.map((c) => c.nome))
  } else {
    if (!olhar() || olhar()?.tipo === 'interrogacao') {
      throw new ErroSql('Escolha pelo menos uma coluna no bloco SELECT.')
    }
    for (;;) {
      colunas.push(lerColuna('Escolha pelo menos uma coluna no bloco SELECT.'))
      if (olhar()?.tipo === 'virgula') {
        avancar()
        continue
      }
      break
    }
  }

  esperarPalavra('FROM', 'Falta a cláusula FROM: escolha de qual tabela vêm os dados.')

  const tokenTabela = olhar()
  if (!tokenTabela || tokenTabela.tipo === 'interrogacao') {
    throw new ErroSql('Escolha a tabela no bloco FROM (neste banco só existe a tabela alunos).')
  }
  if (tokenTabela.tipo !== 'palavra') {
    throw new ErroSql(`Esperava o nome de uma tabela, mas encontrei "${tokenTabela.valor}".`)
  }
  if (tokenTabela.valor.toLowerCase() !== TABELA.nome) {
    throw new ErroSql(
      `A tabela "${tokenTabela.valor}" não existe neste banco. A única tabela disponível é ${TABELA.nome}.`,
    )
  }
  avancar()

  const condicoes: CondicaoAst[] = []
  let logica: 'AND' | 'OR' = 'AND'

  if (ehPalavra(olhar(), 'WHERE')) {
    avancar()
    for (;;) {
      const coluna = lerColuna('Escolha a coluna da condição WHERE.')
      const tokenOp = olhar()
      const operadorEhPalavra = ehPalavra(tokenOp, 'LIKE')
      if (!tokenOp || (tokenOp.tipo !== 'op' && !operadorEhPalavra)) {
        throw new ErroSql('Depois da coluna, no WHERE, vem um operador: =, >, <, >= ou LIKE.')
      }
      const operador = operadorEhPalavra ? 'LIKE' : tokenOp.valor
      avancar()
      if (!['=', '>', '<', '>=', 'LIKE'].includes(operador)) {
        throw new ErroSql(
          `O operador "${operador}" não está disponível nesta paleta. Use =, >, <, >= ou LIKE.`,
        )
      }
      const tokenValor = olhar()
      if (!tokenValor || tokenValor.tipo === 'interrogacao') {
        throw new ErroSql('Preencha o valor da condição no bloco WHERE.')
      }
      let valor: string | number
      if (tokenValor.tipo === 'numero') {
        valor = Number(tokenValor.valor)
        if (Number.isNaN(valor)) {
          throw new ErroSql(`O valor "${tokenValor.valor}" não é um número válido.`)
        }
      } else if (tokenValor.tipo === 'texto') {
        valor = tokenValor.valor
      } else {
        throw new ErroSql(
          "O valor da condição deve ser um número (como 7) ou um texto entre aspas simples (como 'Informática').",
        )
      }
      avancar()
      condicoes.push({ coluna, operador, valor })

      if (ehPalavra(olhar(), 'AND') || ehPalavra(olhar(), 'OR')) {
        logica = olhar()!.valor.toUpperCase() === 'OR' ? 'OR' : 'AND'
        avancar()
        continue
      }
      break
    }
  }

  let ordem: { coluna: string; direcao: Direcao } | null = null
  if (ehPalavra(olhar(), 'ORDER')) {
    avancar()
    esperarPalavra('BY', 'Depois de ORDER vem a palavra BY (ORDER BY).')
    const coluna = lerColuna('Escolha a coluna da ordenação (ORDER BY).')
    let direcao: Direcao = 'ASC'
    if (ehPalavra(olhar(), 'ASC') || ehPalavra(olhar(), 'DESC')) {
      direcao = olhar()!.valor.toUpperCase() as Direcao
      avancar()
    }
    ordem = { coluna, direcao }
  }

  let limite: number | null = null
  if (ehPalavra(olhar(), 'LIMIT')) {
    avancar()
    const tokenLimite = olhar()
    if (!tokenLimite || tokenLimite.tipo !== 'numero') {
      throw new ErroSql('Depois de LIMIT vem um número inteiro (por exemplo, LIMIT 3).')
    }
    limite = Number(tokenLimite.valor)
    avancar()
    if (!Number.isFinite(limite) || limite < 1) {
      throw new ErroSql('O LIMIT precisa ser um número maior que zero.')
    }
    limite = Math.floor(limite)
  }

  if (pos < tokens.length) {
    throw new ErroSql(`Sobrou um trecho na consulta: "${tokens[pos].valor}". Revise a ordem das cláusulas.`)
  }

  return { colunas, tabela: TABELA.nome, condicoes, logica, ordem, limite }
}

/* ------------------------------------------------------------------ */
/* Interpretador: executor                                             */
/* ------------------------------------------------------------------ */

function padraoLike(padrao: string): RegExp {
  let regex = ''
  for (const caractere of padrao) {
    if (caractere === '%') regex += '.*'
    else if (caractere === '_') regex += '.'
    else regex += caractere.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  }
  return new RegExp(`^${regex}$`, 'i')
}

function comparar(aluno: Aluno, condicao: CondicaoAst): boolean {
  const info = colunaInfo(condicao.coluna)
  if (!info) throw new ErroSql(`A coluna "${condicao.coluna}" não existe.`)
  const bruto = aluno[condicao.coluna as keyof Aluno]

  if (info.tipo === 'numero') {
    const alvo = typeof condicao.valor === 'number' ? condicao.valor : Number(condicao.valor)
    if (Number.isNaN(alvo)) {
      throw new ErroSql(
        `A coluna ${condicao.coluna} guarda números, então o valor "${condicao.valor}" não pode ser comparado.`,
      )
    }
    if (condicao.operador === 'LIKE') {
      throw new ErroSql(`LIKE serve para textos. Para números use =, >, < ou >= na coluna ${condicao.coluna}.`)
    }
    const valor = Number(bruto)
    switch (condicao.operador) {
      case '=':
        return valor === alvo
      case '>':
        return valor > alvo
      case '<':
        return valor < alvo
      case '>=':
        return valor >= alvo
      default:
        return false
    }
  }

  const texto = String(bruto)
  const alvoTexto = String(condicao.valor)
  switch (condicao.operador) {
    case '=':
      return texto.localeCompare(alvoTexto, 'pt-BR', { sensitivity: 'accent' }) === 0
    case 'LIKE':
      return padraoLike(alvoTexto).test(texto)
    default:
      throw new ErroSql(
        `Os operadores >, < e >= comparam números (como nota ou id). Para textos, use = ou LIKE na coluna ${condicao.coluna}.`,
      )
  }
}

function ordenar(linhas: Aluno[], ordem: { coluna: string; direcao: Direcao }): Aluno[] {
  const info = colunaInfo(ordem.coluna)
  const fator = ordem.direcao === 'DESC' ? -1 : 1
  return [...linhas].sort((a, b) => {
    const va = a[ordem.coluna as keyof Aluno]
    const vb = b[ordem.coluna as keyof Aluno]
    if (info?.tipo === 'numero') return (Number(va) - Number(vb)) * fator
    return String(va).localeCompare(String(vb), 'pt-BR') * fator
  })
}

export type Execucao =
  | { ok: true; sql: string; colunas: string[]; linhas: Aluno[] }
  | { ok: false; sql: string; erro: string }

/** Executa a consulta a partir da string SQL montada (sem eval). */
export function executar(q: Consulta): Execucao {
  const sql = montarSql(q)
  try {
    const ast = analisar(sql)
    let linhas = ALUNOS.slice()
    if (ast.condicoes.length > 0) {
      linhas = linhas.filter((aluno) => {
        const resultados = ast.condicoes.map((condicao) => comparar(aluno, condicao))
        return ast.logica === 'AND' ? resultados.every(Boolean) : resultados.some(Boolean)
      })
    }
    if (ast.ordem) linhas = ordenar(linhas, ast.ordem)
    if (ast.limite !== null) linhas = linhas.slice(0, ast.limite)
    return { ok: true, sql, colunas: ast.colunas, linhas }
  } catch (erro) {
    return {
      ok: false,
      sql,
      erro: erro instanceof Error ? erro.message : 'Não foi possível executar a consulta.',
    }
  }
}

export type Avaliacao = { ok: boolean; problemas: string[] }

function primeirosNomes(ids: number[]): string {
  return ids
    .map((id) => ALUNOS.find((a) => a.id === id)?.nome.split(' ')[0] ?? `#${id}`)
    .join(', ')
}

/** Compara o resultado obtido com o resultado esperado (não compara a string SQL). */
export function avaliarResultado(
  obtido: { colunas: string[]; linhas: Aluno[] },
  esperado: { colunas: string[]; linhas: Aluno[] },
): Avaliacao {
  const problemas: string[] = []

  const colunasFaltando = esperado.colunas.filter((c) => !obtido.colunas.includes(c))
  const colunasSobrando = obtido.colunas.filter((c) => !esperado.colunas.includes(c))
  if (colunasFaltando.length > 0) {
    problemas.push(`Faltou mostrar a coluna ${colunasFaltando.join(', ')}.`)
  }
  if (colunasSobrando.length > 0) {
    problemas.push(`A coluna ${colunasSobrando.join(', ')} não é pedida neste desafio.`)
  }

  const idsObtidos = obtido.linhas.map((l) => l.id)
  const idsEsperados = esperado.linhas.map((l) => l.id)
  const faltando = idsEsperados.filter((id) => !idsObtidos.includes(id))
  const sobrando = idsObtidos.filter((id) => !idsEsperados.includes(id))

  if (faltando.length > 0) {
    problemas.push(
      `Ficaram de fora ${faltando.length} aluno(s) que deveriam aparecer: ${primeirosNomes(faltando)}.`,
    )
  }
  if (sobrando.length > 0) {
    problemas.push(
      `${sobrando.length} aluno(s) apareceram sem dever: ${primeirosNomes(sobrando)}. Aperte o filtro do WHERE.`,
    )
  }

  if (problemas.length === 0 && idsObtidos.join(',') !== idsEsperados.join(',')) {
    problemas.push(
      'Os alunos e as colunas estão certos, mas a ordem das linhas não é a pedida. Revise o bloco ORDER BY (ASC = crescente, DESC = decrescente).',
    )
  }

  return { ok: problemas.length === 0, problemas }
}
