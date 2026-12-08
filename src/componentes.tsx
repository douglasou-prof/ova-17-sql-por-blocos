import { useRef, useState, type ReactNode } from 'react'
import { GripVertical, Hash, ListOrdered, Plus, Table2, Type, X } from 'lucide-react'
import {
  COLUNAS,
  OPERADORES,
  TABELA,
  fragmentoCondicao,
  type Aluno,
  type Condicao,
  type Operador,
  type Payload,
} from './sql'

/* ------------------------------------------------------------------ */
/* Destaque de sintaxe da string SQL                                   */
/* ------------------------------------------------------------------ */

const PALAVRAS_SQL = new Set([
  'SELECT',
  'FROM',
  'WHERE',
  'ORDER',
  'BY',
  'LIMIT',
  'ASC',
  'DESC',
  'AND',
  'OR',
  'LIKE',
])

const SEPARADOR =
  /(\s+|,|'(?:[^']|'')*'|\b\d+(?:\.\d+)?\b|>=|<=|<>|!=|=|>|<|\*|\?)/g

export function SqlTexto({ sql }: { sql: string }) {
  const partes = sql.split(SEPARADOR).filter((parte) => parte !== '')
  return (
    <code className="block break-words font-mono text-[12.5px] leading-relaxed sm:text-[13.5px]">
      {partes.map((parte, indice) => {
        let classe = 'text-slate-100'
        if (/^\s+$/.test(parte)) classe = ''
        else if (PALAVRAS_SQL.has(parte.toUpperCase())) classe = 'font-extrabold text-fuchsia-300'
        else if (parte.startsWith("'")) classe = 'text-amber-300'
        else if (/^\d/.test(parte)) classe = 'text-sky-300'
        else if (['=', '>', '<', '>=', '<=', '*'].includes(parte)) classe = 'text-rose-300'
        else if (parte === '?') classe = 'text-slate-500'
        return (
          <span key={`${indice}-${parte}`} className={classe}>
            {parte}
          </span>
        )
      })}
    </code>
  )
}

/* ------------------------------------------------------------------ */
/* Paleta de blocos                                                    */
/* ------------------------------------------------------------------ */

export const TONS = {
  sky: {
    chip: 'border-sky-300 bg-sky-100 text-sky-800',
    caixa: 'border-sky-300 bg-sky-50/60',
    ativo: 'border-sky-500 bg-sky-100',
  },
  violet: {
    chip: 'border-violet-300 bg-violet-100 text-violet-800',
    caixa: 'border-violet-300 bg-violet-50/60',
    ativo: 'border-violet-500 bg-violet-100',
  },
  amber: {
    chip: 'border-amber-300 bg-amber-100 text-amber-900',
    caixa: 'border-amber-300 bg-amber-50/60',
    ativo: 'border-amber-500 bg-amber-100',
  },
  emerald: {
    chip: 'border-emerald-300 bg-emerald-100 text-emerald-900',
    caixa: 'border-emerald-300 bg-emerald-50/60',
    ativo: 'border-emerald-500 bg-emerald-100',
  },
  rose: {
    chip: 'border-rose-300 bg-rose-100 text-rose-900',
    caixa: 'border-rose-300 bg-rose-50/60',
    ativo: 'border-rose-500 bg-rose-100',
  },
} as const

export type Tom = keyof typeof TONS

function BlocoArrastavel({
  payload,
  tom,
  rotulo,
  descricao,
  onAdicionar,
  children,
}: {
  payload: Payload
  tom: Tom
  rotulo: string
  descricao: string
  onAdicionar: (payload: Payload) => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      draggable
      aria-label={`Adicionar bloco ${rotulo}: ${descricao}`}
      onDragStart={(evento) => {
        evento.dataTransfer.setData('text/plain', JSON.stringify(payload))
        evento.dataTransfer.effectAllowed = 'copy'
      }}
      onClick={() => onAdicionar(payload)}
      className={`group flex cursor-grab items-center gap-1.5 rounded-lg border px-2 py-2 text-left text-[11px] font-extrabold transition hover:-translate-y-0.5 hover:shadow active:cursor-grabbing ${TONS[tom].chip}`}
    >
      <GripVertical size={12} className="shrink-0 opacity-50" aria-hidden="true" />
      {children}
    </button>
  )
}

function Grupo({ titulo, sigla, children }: { titulo: string; sigla: string; children: ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-slate-500">
        <span className="text-slate-800">{sigla}</span> · {titulo}
      </p>
      <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-3">{children}</div>
    </div>
  )
}

export function Paleta({ onAdicionar }: { onAdicionar: (payload: Payload) => void }) {
  return (
    <div className="space-y-3">
      <Grupo titulo="colunas da consulta" sigla="SELECT">
        {COLUNAS.map((coluna) => (
          <BlocoArrastavel
            key={coluna.nome}
            payload={{ kind: 'coluna', coluna: coluna.nome }}
            tom="sky"
            rotulo={coluna.nome}
            descricao={`coluna ${coluna.nome} do tipo ${coluna.rotulo}`}
            onAdicionar={onAdicionar}
          >
            {coluna.tipo === 'numero' ? (
              <Hash size={12} aria-hidden="true" />
            ) : (
              <Type size={12} aria-hidden="true" />
            )}
            <span className="font-mono">{coluna.nome}</span>
          </BlocoArrastavel>
        ))}
        <BlocoArrastavel
          payload={{ kind: 'coluna', coluna: '*' }}
          tom="sky"
          rotulo="todas as colunas"
          descricao="SELECT * (todas as colunas)"
          onAdicionar={onAdicionar}
        >
          <span className="font-mono">*</span> todas
        </BlocoArrastavel>
      </Grupo>

      <Grupo titulo="de onde vêm os dados" sigla="FROM">
        <BlocoArrastavel
          payload={{ kind: 'tabela', tabela: TABELA.nome }}
          tom="violet"
          rotulo={TABELA.nome}
          descricao="tabela alunos"
          onAdicionar={onAdicionar}
        >
          <Table2 size={12} aria-hidden="true" />
          <span className="font-mono">{TABELA.nome}</span>
        </BlocoArrastavel>
      </Grupo>

      <Grupo titulo="condições de filtro" sigla="WHERE">
        <BlocoArrastavel
          payload={{ kind: 'condicao' }}
          tom="amber"
          rotulo="condição"
          descricao="nova condição com coluna, operador e valor"
          onAdicionar={onAdicionar}
        >
          <Plus size={12} aria-hidden="true" /> Condição
        </BlocoArrastavel>
      </Grupo>

      <Grupo titulo="ordenação e limite" sigla="ORDER / LIMIT">
        <BlocoArrastavel
          payload={{ kind: 'ordem' }}
          tom="emerald"
          rotulo="ordenação"
          descricao="ORDER BY com coluna e direção"
          onAdicionar={onAdicionar}
        >
          <ListOrdered size={12} aria-hidden="true" /> Ordenar
        </BlocoArrastavel>
        <BlocoArrastavel
          payload={{ kind: 'limite', valor: 3 }}
          tom="rose"
          rotulo="limite"
          descricao="LIMIT 3 linhas"
          onAdicionar={onAdicionar}
        >
          <Hash size={12} aria-hidden="true" /> Limite 3
        </BlocoArrastavel>
      </Grupo>

      <p className="text-[11px] font-semibold text-slate-500">
        Clique para encaixar o bloco ou arraste-o até a área tracejada correspondente.
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Área de encaixe                                                     */
/* ------------------------------------------------------------------ */

export function Encaixe({
  sigla,
  titulo,
  tom,
  aceitos,
  onSoltar,
  children,
}: {
  sigla: string
  titulo: string
  tom: Tom
  aceitos: Payload['kind'][]
  onSoltar: (payload: Payload) => void
  children: ReactNode
}) {
  const [ativo, setAtivo] = useState(false)
  const contador = useRef(0)

  const soltar = (evento: React.DragEvent<HTMLDivElement>) => {
    evento.preventDefault()
    contador.current = 0
    setAtivo(false)
    const bruto = evento.dataTransfer.getData('text/plain')
    if (!bruto) return
    try {
      const payload = JSON.parse(bruto) as Payload
      if (aceitos.includes(payload.kind)) onSoltar(payload)
    } catch {
      /* conteúdo inválido: ignora */
    }
  }

  return (
    <div className="flex items-stretch gap-2">
      <div
        className={`grid w-14 shrink-0 place-items-center rounded-lg border px-1 text-center text-[9.5px] font-black leading-tight ${TONS[tom].chip}`}
      >
        {sigla}
      </div>
      <div
        onDragEnter={(evento) => {
          evento.preventDefault()
          contador.current += 1
          setAtivo(true)
        }}
        onDragOver={(evento) => {
          evento.preventDefault()
          evento.dataTransfer.dropEffect = 'copy'
        }}
        onDragLeave={() => {
          contador.current -= 1
          if (contador.current <= 0) {
            contador.current = 0
            setAtivo(false)
          }
        }}
        onDrop={soltar}
        aria-label={`Área de encaixe ${sigla} — ${titulo}`}
        className={`flex-1 rounded-xl border-2 border-dashed p-2 transition ${TONS[tom].caixa} ${
          ativo ? `${TONS[tom].ativo} scale-[1.01]` : ''
        }`}
      >
        <p className="mb-1 text-[9.5px] font-bold uppercase tracking-wide text-slate-500">{titulo}</p>
        {children}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Editor de condição do WHERE                                         */
/* ------------------------------------------------------------------ */

export function EditorCondicao({
  condicao,
  indice,
  onAlterar,
  onRemover,
}: {
  condicao: Condicao
  indice: number
  onAlterar: (id: string, alteracao: Partial<Condicao>) => void
  onRemover: (id: string) => void
}) {
  const info = COLUNAS.find((c) => c.nome === condicao.coluna)
  const placeholder =
    condicao.operador === 'LIKE'
      ? 'ex.: %a'
      : info?.tipo === 'numero'
        ? 'ex.: 7'
        : 'ex.: Informática'

  return (
    <div className="rounded-lg border border-amber-200 bg-white/80 p-1.5">
      <div className="flex items-center gap-1.5">
        <select
          value={condicao.coluna}
          onChange={(evento) => onAlterar(condicao.id, { coluna: evento.target.value })}
          aria-label={`Coluna da condição ${indice + 1}`}
          className="min-w-0 flex-1 shrink-0 rounded-md border border-amber-300 bg-white px-1 py-1 font-mono text-[11px] font-bold text-slate-800"
        >
          {COLUNAS.map((coluna) => (
            <option key={coluna.nome} value={coluna.nome}>
              {coluna.nome}
            </option>
          ))}
        </select>

        <select
          value={condicao.operador}
          onChange={(evento) =>
            onAlterar(condicao.id, { operador: evento.target.value as Operador })
          }
          aria-label={`Operador da condição ${indice + 1}`}
          className="shrink-0 rounded-md border border-amber-300 bg-white px-1 py-1 font-mono text-[11px] font-bold text-slate-800"
        >
          {OPERADORES.map((operador) => (
            <option key={operador.valor} value={operador.valor}>
              {operador.rotulo} {operador.descricao}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => onRemover(condicao.id)}
          aria-label={`Remover condição ${indice + 1}`}
          className="shrink-0 rounded p-1 text-amber-800 transition hover:bg-amber-100"
        >
          <X size={13} aria-hidden="true" />
        </button>
      </div>

      <input
        value={condicao.valor}
        onChange={(evento) => onAlterar(condicao.id, { valor: evento.target.value })}
        placeholder={placeholder}
        aria-label={`Valor da condição ${indice + 1}`}
        className="mt-1 w-full rounded-md border border-amber-300 bg-white px-2 py-1 text-[11px] font-semibold text-slate-800"
      />
      <p className="mt-1 font-mono text-[10px] font-semibold text-amber-800/80">
        {fragmentoCondicao(condicao)}
      </p>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Tabela de resultados                                                */
/* ------------------------------------------------------------------ */

export function TabelaResultado({
  colunas,
  linhas,
  mensagemVazia = 'A consulta não retornou nenhuma linha.',
}: {
  colunas: string[]
  linhas: Aluno[]
  mensagemVazia?: string
}) {
  if (colunas.length === 0) {
    return (
      <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-center text-xs font-semibold text-slate-500">
        Escolha as colunas no bloco SELECT para ver os dados.
      </p>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full min-w-[260px] border-collapse text-left text-[11.5px] sm:text-xs">
        <caption className="sr-only">Resultado da consulta SQL</caption>
        <thead className="bg-slate-100 text-[10px] uppercase tracking-wide text-slate-600">
          <tr>
            {colunas.map((coluna) => (
              <th key={coluna} scope="col" className="whitespace-nowrap px-2.5 py-2 font-black">
                {coluna}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {linhas.length === 0 ? (
            <tr>
              <td
                colSpan={colunas.length}
                className="px-3 py-4 text-center text-xs font-semibold text-slate-500"
              >
                {mensagemVazia}
              </td>
            </tr>
          ) : (
            linhas.map((linha) => (
              <tr key={linha.id} className="border-t border-slate-100 odd:bg-white even:bg-slate-50/70">
                {colunas.map((coluna) => (
                  <td key={coluna} className="px-2.5 py-1.5 font-medium text-slate-700">
                    {String(linha[coluna as keyof Aluno])}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
