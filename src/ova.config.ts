export type OvaConfig = {
  numero: number
  slug: string
  titulo: string
  tituloCurto: string
  subtitulo: string
  disciplina: string
  disciplinasVinculadas: string[]
  descricao: string
  objetivos: string[]
  publico: string
  categoria: string
  autor: {
    nome: string
    cargo: string
    instituicao: string
    campus: string
  }
  ano: number
  licencaConteudo: string
  licencaCodigo: string
  repoUrl: string
}

export const ovaConfig: OvaConfig = {
  numero: 17,
  slug: "ova-17-sql-por-blocos",
  titulo: "Construtor de Consultas SQL por Blocos",
  tituloCurto: "SQL por Blocos",
  subtitulo: "Monte SELECT, FROM, WHERE e ORDER BY e veja a tabela filtrar.",
  disciplina: "Banco de Dados",
  disciplinasVinculadas: ["Banco de Dados", "Linguagem SQL"],
  descricao:
    "Ambiente estilo quebra-cabeça em que o estudante monta comandos SQL arrastando blocos e observa uma tabela de exemplo ser filtrada em tempo real.",
  objetivos: [
    "Compreender a estrutura básica de uma consulta SQL.",
    "Selecionar colunas e aplicar filtros condicionais.",
    "Ordenar resultados e limitar a quantidade de linhas.",
    "Interpretar o resultado de uma consulta sobre dados reais.",
  ],
  publico: 'Estudantes de 14 a 17 anos (Ensino Médio Técnico)',
  categoria: 'Produção Didático-Tecnológica / Objeto Virtual de Aprendizagem (OVA)',
  autor: {
    nome: "Douglas Barbosa Sousa",
    cargo: "Docente EBTT",
    instituicao: "Instituto Federal do Paraná (IFPR)",
    campus: "Campus Assis Chateaubriand",
  },
  ano: 2026,
  licencaConteudo: 'Creative Commons CC BY-NC-SA 4.0',
  licencaCodigo: 'MIT',
  repoUrl: "https://github.com/douglasou-prof/ova-17-sql-por-blocos",
}
