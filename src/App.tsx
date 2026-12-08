import { useMemo, useState, type ReactNode } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  Database,
  Lightbulb,
  ListChecks,
  Play,
  Sparkles,
  Table2,
  Target,
  Terminal,
  Trophy,
  X,
} from 'lucide-react'
import { Layout } from './components/Layout'
import {
  Card,
  Feedback,
  GhostButton,
  Hint,
  PrimaryButton,
  Progress,
  RestartButton,
  ScorePill,
  SectionTitle,
  StatBox,
} from './components/ui'
import { DESAFIOS } from './desafios'
import { EditorCondicao, Encaixe, Paleta, SqlTexto, TabelaResultado } from './componentes'
import { ovaConfig } from './ova.config'
import {
  ALUNOS,
  COLUNAS,
  avaliarResultado,
  colunaInfo,
  consultaVazia,
  executar,
  novoIdCondicao,
  type Condicao,
  type Consulta,
  type Payload,
} from './sql'

type Mensagem = {
  status: 'correct' | 'wrong' | 'info'
  titulo: string
  texto: ReactNode
}

const TOTAL_PONTOS = 100

export default function App() {
  const [indice, setIndice] = useState(0)
  const [consulta, setConsulta] = useState<Consulta>(consultaVazia)
  const [mensagem, setMensagem] = useState<Mensagem | null>(null)
  const [tentativas, setTentativas] = useState<Record<number, number>>({})
  const [pontos, setPontos] = useState<Record<number, number>>({})
  const [mostrarDica, setMostrarDica] = useState(false)

  const desafio = DESAFIOS[indice]
  const execucao = useMemo(() => executar(consulta), [consulta])
  const resolvidos = Object.keys(pontos).length
  const score = Object.values(pontos).reduce((total, valor) => total + valor, 0)
  const resolvido = indice in pontos
  const erros = tentativas[indice] ?? 0

  const alterar = (transformar: (atual: Consulta) => Consulta) => {
    setConsulta((atual) => transformar(atual))
    setMensagem(null)
  }

  const adicionar = (payload: Payload) => {
    alterar((atual) => {
      if (payload.kind === 'coluna') {
        if (payload.coluna === '*') return { ...atual, colunas: COLUNAS.map((c) => c.nome) }
        if (atual.colunas.includes(payload.coluna)) return atual
        return { ...atual, colunas: [...atual.colunas, payload.coluna] }
      }
      if (payload.kind === 'tabela') return { ...atual, tabela: payload.tabela }
      if (payload.kind === 'condicao') {
        const nova: Condicao = {
          id: novoIdCondicao(),
          coluna: 'curso',
          operador: '=',
          valor: '',
        }
        return { ...atual, condicoes: [...atual.condicoes, nova] }
      }
      if (payload.kind === 'ordem') {
        return { ...atual, ordem: atual.ordem ?? { coluna: 'nota', direcao: 'DESC' } }
      }
      return { ...atual, limite: atual.limite ?? payload.valor }
    })
  }

  const removerColuna = (coluna: string) => {
    alterar((atual) => ({ ...atual, colunas: atual.colunas.filter((c) => c !== coluna) }))
  }

  const alterarCondicao = (id: string, alteracao: Partial<Condicao>) => {
    alterar((atual) => ({
      ...atual,
      condicoes: atual.condicoes.map((condicao) =>
        condicao.id === id ? { ...condicao, ...alteracao } : condicao,
      ),
    }))
  }

  const removerCondicao = (id: string) => {
    alterar((atual) => ({ ...atual, condicoes: atual.condicoes.filter((c) => c.id !== id) }))
  }

  const registrarErro = () => {
    setTentativas((atual) => ({ ...atual, [indice]: (atual[indice] ?? 0) + 1 }))
  }

  const reiniciar = () => {
    setConsulta(consultaVazia())
    setMensagem(null)
    setTentativas((atual) => ({ ...atual, [indice]: 0 }))
    setMostrarDica(false)
  }

  const abrirDesafio = (novoIndice: number) => {
    setIndice(novoIndice)
    setConsulta(consultaVazia())
    setMensagem(null)
    setMostrarDica(false)
  }

  const verificar = () => {
    const esperado = executar(desafio.referencia)
    if (!esperado.ok) return

    if (!execucao.ok) {
      setMensagem({
        status: 'info',
        titulo: 'Sua consulta ainda está incompleta',
        texto: execucao.erro,
      })
      return
    }

    const avaliacao = avaliarResultado(execucao, esperado)

    if (avaliacao.ok) {
      if (!resolvido) {
        const ganho = Math.max(8, 20 - 4 * erros)
        setPontos((atual) => ({ ...atual, [indice]: ganho }))
        setMensagem({
          status: 'correct',
          titulo: `Resultado correto! +${ganho} pontos`,
          texto: (
            <>
              Sua consulta devolveu exatamente {esperado.linhas.length} linha(s), com as colunas
              pedidas. A consulta de referência para este desafio é:
              <code className="mt-1.5 block rounded-lg bg-white/70 px-2 py-1 font-mono text-[11px] text-emerald-900">
                {esperado.sql}
              </code>
            </>
          ),
        })
      } else {
        setMensagem({
          status: 'correct',
          titulo: 'Continua correto!',
          texto: 'A consulta continua devolvendo o resultado esperado.',
        })
      }
      return
    }

    registrarErro()
    setMensagem({
      status: 'wrong',
      titulo: 'O resultado ainda não é o esperado',
      texto: (
        <ul className="mt-1 list-disc space-y-1 pl-4">
          {avaliacao.problemas.map((problema) => (
            <li key={problema}>{problema}</li>
          ))}
        </ul>
      ),
    })
  }

  return (
    <Layout>
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <span className="chip bg-brand-100 text-brand-700">
            <Database size={13} aria-hidden="true" /> Banco de Dados · Linguagem SQL
          </span>
          <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">{ovaConfig.tituloCurto}</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">{ovaConfig.subtitulo}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ScorePill score={score} total={TOTAL_PONTOS} />
          <span className="chip bg-slate-100 text-slate-700">
            <Trophy size={13} aria-hidden="true" /> {resolvidos}/{DESAFIOS.length} desafios
          </span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.05fr_1fr]">
        <div className="space-y-4">
          <Card>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <SectionTitle
                icon={<Target size={18} />}
                title={`Desafio ${indice + 1} · ${desafio.titulo}`}
                hint="A correção compara o resultado, não o texto da consulta"
              />
              {resolvido ? (
                <span className="chip bg-emerald-100 text-emerald-800">
                  <CheckCircle2 size={13} aria-hidden="true" /> resolvido
                </span>
              ) : null}
            </div>

            <div className="mb-3 flex flex-wrap gap-1.5" role="tablist" aria-label="Escolha o desafio">
              {DESAFIOS.map((item, posicao) => {
                const ativo = posicao === indice
                const concluido = posicao in pontos
                return (
                  <button
                    key={item.titulo}
                    type="button"
                    role="tab"
                    aria-selected={ativo}
                    aria-label={`Desafio ${posicao + 1}: ${item.titulo}${concluido ? ' (resolvido)' : ''}`}
                    onClick={() => abrirDesafio(posicao)}
                    className={`grid h-8 w-8 place-items-center rounded-lg text-xs font-black transition ${
                      ativo
                        ? 'bg-brand-600 text-white shadow-lift'
                        : concluido
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {concluido && !ativo ? <CheckCircle2 size={14} aria-hidden="true" /> : posicao + 1}
                  </button>
                )
              })}
            </div>

            <p className="rounded-xl bg-brand-50 px-3 py-2.5 text-sm font-semibold leading-relaxed text-brand-900">
              {desafio.enunciado}
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <GhostButton onClick={() => setMostrarDica((valor) => !valor)} aria-expanded={mostrarDica}>
                <Lightbulb size={16} aria-hidden="true" />
                {mostrarDica ? 'Ocultar dica' : 'Ver dica'}
              </GhostButton>
              <RestartButton onClick={reiniciar} />
              <span className="chip bg-slate-100 text-slate-600">
                {resolvido
                  ? `Resolvido · ${pontos[indice]} pontos`
                  : erros === 0
                    ? 'Vale 20 pontos'
                    : `${erros} tentativa(s) errada(s) · vale ${Math.max(8, 20 - 4 * erros)}`}
              </span>
            </div>

            {mostrarDica ? (
              <div className="mt-3">
                <Hint>{desafio.dica}</Hint>
              </div>
            ) : null}

            <div className="mt-4">
              <Progress value={resolvidos} max={DESAFIOS.length} label="Desafios resolvidos" />
            </div>
          </Card>

          <Card>
            <SectionTitle
              icon={<Sparkles size={18} />}
              title="Paleta de blocos"
              hint="Clique ou arraste os blocos para as áreas tracejadas"
            />
            <Paleta onAdicionar={adicionar} />
          </Card>

          <Card>
            <SectionTitle
              icon={<ListChecks size={18} />}
              title="Sua consulta em blocos"
              hint="A ordem das cláusulas é a do SQL: SELECT → FROM → WHERE → ORDER BY → LIMIT"
            />

            <div className="space-y-2.5">
              <Encaixe
                sigla="SELECT"
                titulo="Colunas que vão aparecer"
                tom="sky"
                aceitos={['coluna']}
                onSoltar={adicionar}
              >
                {consulta.colunas.length === 0 ? (
                  <p className="px-1 py-1 text-xs font-semibold text-slate-400">
                    Arraste colunas aqui (ou clique nos blocos azuis).
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {consulta.colunas.map((coluna) => (
                      <span
                        key={coluna}
                        className="inline-flex items-center gap-1 rounded-md border border-sky-300 bg-white px-1.5 py-1 font-mono text-[11px] font-bold text-sky-800"
                      >
                        {coluna}
                        <button
                          type="button"
                          onClick={() => removerColuna(coluna)}
                          aria-label={`Remover a coluna ${coluna} do SELECT`}
                          className="rounded p-0.5 text-sky-700 transition hover:bg-sky-100"
                        >
                          <X size={11} aria-hidden="true" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </Encaixe>

              <Encaixe
                sigla="FROM"
                titulo="Tabela de origem"
                tom="violet"
                aceitos={['tabela']}
                onSoltar={adicionar}
              >
                {consulta.tabela ? (
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-violet-300 bg-white px-2 py-1 font-mono text-[11px] font-bold text-violet-800">
                    <Table2 size={12} aria-hidden="true" /> {consulta.tabela}
                    <button
                      type="button"
                      onClick={() => alterar((atual) => ({ ...atual, tabela: null }))}
                      aria-label="Remover a tabela do FROM"
                      className="rounded p-0.5 text-violet-700 transition hover:bg-violet-100"
                    >
                      <X size={11} aria-hidden="true" />
                    </button>
                  </span>
                ) : (
                  <p className="px-1 py-1 text-xs font-semibold text-slate-400">
                    Arraste a tabela alunos aqui.
                  </p>
                )}
              </Encaixe>

              <Encaixe
                sigla="WHERE"
                titulo="Condições de filtro"
                tom="amber"
                aceitos={['condicao']}
                onSoltar={adicionar}
              >
                {consulta.condicoes.length === 0 ? (
                  <p className="px-1 py-1 text-xs font-semibold text-slate-400">
                    Sem filtro: todos os registros aparecem. Arraste uma condição para filtrar.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {consulta.condicoes.length > 1 ? (
                      <div className="flex items-center gap-1.5" role="group" aria-label="Conector lógico">
                        <span className="text-[10px] font-bold uppercase text-amber-800">Conector:</span>
                        {(['AND', 'OR'] as const).map((logica) => (
                          <button
                            key={logica}
                            type="button"
                            aria-pressed={consulta.logica === logica}
                            onClick={() => alterar((atual) => ({ ...atual, logica }))}
                            className={`rounded-md border px-2 py-0.5 text-[10px] font-black transition ${
                              consulta.logica === logica
                                ? 'border-amber-500 bg-amber-500 text-white'
                                : 'border-amber-300 bg-white text-amber-800 hover:bg-amber-100'
                            }`}
                          >
                            {logica === 'AND' ? 'E (AND)' : 'OU (OR)'}
                          </button>
                        ))}
                      </div>
                    ) : null}
                    {consulta.condicoes.map((condicao, posicao) => (
                      <EditorCondicao
                        key={condicao.id}
                        condicao={condicao}
                        indice={posicao}
                        onAlterar={alterarCondicao}
                        onRemover={removerCondicao}
                      />
                    ))}
                  </div>
                )}
              </Encaixe>

              <Encaixe
                sigla="ORDER BY"
                titulo="Ordenação das linhas"
                tom="emerald"
                aceitos={['ordem']}
                onSoltar={adicionar}
              >
                {consulta.ordem ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <select
                      value={consulta.ordem.coluna}
                      onChange={(evento) =>
                        alterar((atual) => ({
                          ...atual,
                          ordem: atual.ordem
                            ? { ...atual.ordem, coluna: evento.target.value }
                            : { coluna: evento.target.value, direcao: 'ASC' },
                        }))
                      }
                      aria-label="Coluna da ordenação"
                      className="rounded-md border border-emerald-300 bg-white px-1.5 py-1 font-mono text-[11px] font-bold text-emerald-900"
                    >
                      {COLUNAS.map((coluna) => (
                        <option key={coluna.nome} value={coluna.nome}>
                          {coluna.nome}
                        </option>
                      ))}
                    </select>
                    <div className="flex overflow-hidden rounded-md border border-emerald-300" role="group" aria-label="Direção da ordenação">
                      {(['ASC', 'DESC'] as const).map((direcao) => (
                        <button
                          key={direcao}
                          type="button"
                          aria-pressed={consulta.ordem?.direcao === direcao}
                          onClick={() =>
                            alterar((atual) => ({
                              ...atual,
                              ordem: atual.ordem ? { ...atual.ordem, direcao } : null,
                            }))
                          }
                          className={`px-2 py-1 text-[10px] font-black transition ${
                            consulta.ordem?.direcao === direcao
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white text-emerald-800 hover:bg-emerald-50'
                          }`}
                        >
                          {direcao === 'ASC' ? '↑ ASC' : '↓ DESC'}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => alterar((atual) => ({ ...atual, ordem: null }))}
                      aria-label="Remover a ordenação"
                      className="rounded p-1 text-emerald-800 transition hover:bg-emerald-100"
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <p className="px-1 py-1 text-xs font-semibold text-slate-400">
                    Opcional: arraste o bloco Ordenar para colocar as linhas em ordem.
                  </p>
                )}
              </Encaixe>

              <Encaixe
                sigla="LIMIT"
                titulo="Quantidade de linhas"
                tom="rose"
                aceitos={['limite']}
                onSoltar={adicionar}
              >
                {consulta.limite !== null ? (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <label className="flex items-center gap-1 text-[11px] font-bold text-rose-900">
                      Mostrar
                      <input
                        type="number"
                        min={1}
                        max={12}
                        value={consulta.limite}
                        onChange={(evento) => {
                          const valor = Number(evento.target.value)
                          alterar((atual) => ({
                            ...atual,
                            limite: Number.isFinite(valor)
                              ? Math.max(1, Math.min(12, Math.floor(valor)))
                              : 1,
                          }))
                        }}
                        aria-label="Quantidade máxima de linhas (LIMIT)"
                        className="w-14 rounded-md border border-rose-300 bg-white px-1.5 py-1 text-center text-[11px] font-bold text-rose-900"
                      />
                      linha(s)
                    </label>
                    <button
                      type="button"
                      onClick={() => alterar((atual) => ({ ...atual, limite: null }))}
                      aria-label="Remover o limite de linhas"
                      className="rounded p-1 text-rose-800 transition hover:bg-rose-100"
                    >
                      <X size={13} aria-hidden="true" />
                    </button>
                  </div>
                ) : (
                  <p className="px-1 py-1 text-xs font-semibold text-slate-400">
                    Opcional: arraste o bloco Limite para cortar a lista de resultados.
                  </p>
                )}
              </Encaixe>
            </div>
          </Card>
        </div>

        <div className="space-y-4 lg:sticky lg:top-20 lg:self-start">
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <SectionTitle
                icon={<Terminal size={18} />}
                title="Consulta SQL"
                hint="Montada automaticamente com os seus blocos"
              />
              <span
                className={`chip ${
                  execucao.ok ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}
                aria-live="polite"
              >
                {execucao.ok ? `${execucao.linhas.length} linha(s)` : 'incompleta'}
              </span>
            </div>

            <div className="overflow-x-auto rounded-xl bg-slate-900 p-3 shadow-inner">
              <SqlTexto sql={execucao.sql} />
            </div>

            {!execucao.ok ? (
              <p className="mt-2 rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-semibold text-amber-900">
                {execucao.erro}
              </p>
            ) : null}

            <div className="mt-4">
              <SectionTitle
                icon={<Table2 size={18} />}
                title="Resultado em tempo real"
                hint="Atualiza a cada bloco encaixado"
              />
              <TabelaResultado
                colunas={execucao.ok ? execucao.colunas : consulta.colunas}
                linhas={execucao.ok ? execucao.linhas : []}
                mensagemVazia={
                  execucao.ok
                    ? 'Nenhum aluno atende a essas condições.'
                    : 'Monte a consulta para ver os dados.'
                }
              />
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <StatBox label="Linhas" value={execucao.ok ? execucao.linhas.length : '—'} />
              <StatBox label="Tentativas" value={erros} tone={erros > 0 ? 'warn' : 'default'} />
              <StatBox label="Pontos" value={score} tone="good" />
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <PrimaryButton onClick={verificar}>
                <Play size={16} aria-hidden="true" /> Verificar consulta
              </PrimaryButton>
              <RestartButton onClick={reiniciar} />
            </div>

            {mensagem ? (
              <div className="mt-3">
                <Feedback status={mensagem.status} title={mensagem.titulo}>
                  {mensagem.texto}
                </Feedback>
              </div>
            ) : (
              <div className="mt-3">
                <Hint>
                  Monte os blocos e clique em <strong>Verificar consulta</strong>. Se o resultado não
                  bater, o feedback diz exatamente o que sobrou ou faltou.
                </Hint>
              </div>
            )}
          </Card>

          <Card>
            <details className="group">
              <summary className="flex cursor-pointer list-none items-center gap-2 rounded-lg text-sm font-extrabold text-slate-900">
                <Table2 size={16} className="text-brand-600" aria-hidden="true" />
                Ver a tabela alunos ({ALUNOS.length} registros)
                <ChevronDown
                  size={16}
                  className="ml-auto text-slate-400 transition group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="mb-2 mt-1 text-xs text-slate-500">
                Os dados disponíveis para montar suas condições. Colunas:{' '}
                {COLUNAS.map((c) => `${c.nome} (${colunaInfo(c.nome)?.tipo === 'numero' ? 'número' : 'texto'})`).join(', ')}.
              </p>
              <TabelaResultado colunas={COLUNAS.map((c) => c.nome)} linhas={ALUNOS} />
            </details>
          </Card>
        </div>
      </div>
    </Layout>
  )
}
