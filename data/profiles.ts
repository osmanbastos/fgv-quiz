export type ProfileId =
  | "analise_negocios_ti"
  | "arquitetura_engenharia"
  | "desenvolvimento_software"
  | "inteligencia_informacao"
  | "seguranca_cibernetica"
  | "gestao_servicos_tic"
  | "advocacia"
  | "contabilidade"
  | "comunicacao_social"
  | "gestao_economico_financeira"
  | "administracao_governanca"
  | "engenharia"
  | "analista_processamento";

export type ProfileInfo = {
  id: ProfileId;
  number: number;
  label: string;
  cargo: "Analista de Tecnologia da Informação" | "Analista de Processamento";
  /** Se falso, o Módulo II deste perfil ainda não tem banco de questões próprio. */
  available: boolean;
};

/**
 * Perfis do Cargo de Nível Superior do Edital 001/2026 (Concurso Dataprev), item 3.1 / Anexo I.
 * Todos compartilham o mesmo Módulo I (Conhecimentos Gerais). O Módulo II (Conhecimentos
 * Específicos) varia por perfil, conforme o conteúdo programático do Anexo I.
 */
export const PROFILES: ProfileInfo[] = [
  { id: "analise_negocios_ti", number: 1, label: "Análise de Negócios de TI", cargo: "Analista de Tecnologia da Informação", available: false },
  { id: "arquitetura_engenharia", number: 2, label: "Arquitetura, Engenharia e Sustentação Tecnológica", cargo: "Analista de Tecnologia da Informação", available: false },
  { id: "desenvolvimento_software", number: 3, label: "Desenvolvimento de Software", cargo: "Analista de Tecnologia da Informação", available: true },
  { id: "inteligencia_informacao", number: 4, label: "Inteligência da Informação", cargo: "Analista de Tecnologia da Informação", available: false },
  { id: "seguranca_cibernetica", number: 5, label: "Segurança Cibernética e Proteção de Dados", cargo: "Analista de Tecnologia da Informação", available: false },
  { id: "gestao_servicos_tic", number: 6, label: "Gestão de Serviços de TIC", cargo: "Analista de Tecnologia da Informação", available: false },
  { id: "advocacia", number: 7, label: "Advocacia", cargo: "Analista de Tecnologia da Informação", available: false },
  { id: "contabilidade", number: 8, label: "Contabilidade", cargo: "Analista de Tecnologia da Informação", available: false },
  { id: "comunicacao_social", number: 9, label: "Comunicação Social", cargo: "Analista de Tecnologia da Informação", available: false },
  { id: "gestao_economico_financeira", number: 10, label: "Gestão Econômico-Financeira", cargo: "Analista de Tecnologia da Informação", available: false },
  { id: "administracao_governanca", number: 11, label: "Administração e Governança", cargo: "Analista de Tecnologia da Informação", available: false },
  { id: "engenharia", number: 12, label: "Engenharia", cargo: "Analista de Tecnologia da Informação", available: false },
  { id: "analista_processamento", number: 13, label: "Analista de Processamento", cargo: "Analista de Processamento", available: false }
];

export const DEFAULT_PROFILE_ID: ProfileId = "desenvolvimento_software";

export function getProfileById(id: string): ProfileInfo | undefined {
  return PROFILES.find((p) => p.id === id);
}

export function isProfileAvailable(id: string): boolean {
  const p = getProfileById(id);
  return !!p && p.available;
}
