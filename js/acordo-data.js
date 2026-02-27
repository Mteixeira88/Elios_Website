// Acordo Parental template data — embedded from Elios_BE/acordo_parental.json
// This file is used by the marketing website's Acordo Digital tool (no backend needed)

export const ACORDO_TEMPLATE = {
  "version": "3.0",
  "template_id": "aerp_colaborativo_v1_elios",
  "title": "Acordo sobre o Exercício das Responsabilidades Parentais",
  "category": "legal",
  "description": "Instrumento jurídico baseado nos artigos 1905.º e 1906.º do Código Civil e do artigo 34.º, n.º 1, do RGPTC para regular o exercício das Responsabilidades Parentais.",
  "signatories": ["parent_name:1", "parent_name:2"],
  "sections": [
    {
      "section_title": "Identificação do Primeiro Progenitor",
      "fields": [
        { "key": "parent_name", "parent": 1, "editable_by": "parent_1", "type": "parent_input", "label": "Nome Completo" },
        { "key": "parent_gender", "parent": 1, "editable_by": "parent_1", "type": "select", "label": "Designação", "options": [
          { "value": "progenitor", "label": "O Progenitor" },
          { "value": "progenitora", "label": "A Progenitora" }
        ]},
        { "key": "parent_civil_state", "parent": 1, "editable_by": "parent_1", "type": "select", "label": "Estado Civil", "options": [
          { "value": "solteiro", "label": "Solteiro(a)" },
          { "value": "casado", "label": "Casado(a)" },
          { "value": "divorciado", "label": "Divorciado(a)" },
          { "value": "viuvo", "label": "Viúvo(a)" },
          { "value": "uniao_facto", "label": "União de Facto" }
        ]},
        { "key": "parent_naturalidade", "parent": 1, "editable_by": "parent_1", "type": "text", "label": "Naturalidade", "placeholder": "Ex: Porto" },
        { "key": "parent_cc", "parent": 1, "editable_by": "parent_1", "type": "text", "label": "N.º Cartão de Cidadão" },
        { "key": "parent_cc_validade", "parent": 1, "editable_by": "parent_1", "type": "date", "label": "Validade do CC" },
        { "key": "parent_nif", "parent": 1, "editable_by": "parent_1", "type": "text", "label": "N.º Contribuinte (NIF)" },
        { "key": "parent_address", "parent": 1, "editable_by": "parent_1", "type": "text", "label": "Morada Completa", "placeholder": "Rua, N.º, Andar, Código Postal, Freguesia, Concelho" },
        { "key": "parent_phone", "parent": 1, "editable_by": "parent_1", "type": "phone", "label": "Telemóvel" },
        { "key": "parent_email", "parent": 1, "editable_by": "parent_1", "type": "email", "label": "Email" }
      ]
    },
    {
      "section_title": "Identificação do Segundo Progenitor",
      "fields": [
        { "key": "parent_name", "parent": 2, "editable_by": "parent_2", "type": "parent_input", "label": "Nome Completo" },
        { "key": "parent_gender", "parent": 2, "editable_by": "parent_2", "type": "select", "label": "Designação", "options": [
          { "value": "progenitor", "label": "O Progenitor" },
          { "value": "progenitora", "label": "A Progenitora" }
        ]},
        { "key": "parent_civil_state", "parent": 2, "editable_by": "parent_2", "type": "select", "label": "Estado Civil", "options": [
          { "value": "solteiro", "label": "Solteiro(a)" },
          { "value": "casado", "label": "Casado(a)" },
          { "value": "divorciado", "label": "Divorciado(a)" },
          { "value": "viuvo", "label": "Viúvo(a)" },
          { "value": "uniao_facto", "label": "União de Facto" }
        ]},
        { "key": "parent_naturalidade", "parent": 2, "editable_by": "parent_2", "type": "text", "label": "Naturalidade", "placeholder": "Ex: Lisboa" },
        { "key": "parent_cc", "parent": 2, "editable_by": "parent_2", "type": "text", "label": "N.º Cartão de Cidadão" },
        { "key": "parent_cc_validade", "parent": 2, "editable_by": "parent_2", "type": "date", "label": "Validade do CC" },
        { "key": "parent_nif", "parent": 2, "editable_by": "parent_2", "type": "text", "label": "N.º Contribuinte (NIF)" },
        { "key": "parent_address", "parent": 2, "editable_by": "parent_2", "type": "text", "label": "Morada Completa", "placeholder": "Rua, N.º, Andar, Código Postal, Freguesia, Concelho" },
        { "key": "parent_phone", "parent": 2, "editable_by": "parent_2", "type": "phone", "label": "Telemóvel" },
        { "key": "parent_email", "parent": 2, "editable_by": "parent_2", "type": "email", "label": "Email" }
      ]
    },
    {
      "section_title": "Identificação dos Menores",
      "fields": [
        {
          "key": "children_list",
          "type": "repeater_input",
          "editable_by": "parent_1",
          "label": "Filhos Menores",
          "info": "Identifique os menores abrangidos por este acordo.",
          "add_label": "Adicionar Outro Menor",
          "sub_fields": [
            { "key": "name", "type": "text", "label": "Nome Completo" },
            { "key": "naturalidade", "type": "text", "label": "Naturalidade", "placeholder": "Ex: Leiria" },
            { "key": "cc", "type": "text", "label": "N.º Cartão de Cidadão" },
            { "key": "cc_validade", "type": "date", "label": "Validade do CC" },
            { "key": "nif", "type": "text", "label": "N.º Contribuinte (NIF)" },
            { "key": "data_nascimento", "type": "date", "label": "Data de Nascimento" }
          ]
        }
      ]
    },
    {
      "section_title": "Cláusula 1.ª - Exercício das Responsabilidades Parentais",
      "info": "Defina como serão exercidas as responsabilidades parentais relativas às questões de particular importância para a vida dos menores.",
      "fields": [
        {
          "key": "responsabilidades_exercicio",
          "type": "select",
          "editable_by": "joint",
          "label": "Exercício das Responsabilidades",
          "info": "Como serão tomadas as decisões sobre questões de particular importância?",
          "options": [
            { "value": "comum", "label": "Em comum por ambos os progenitores" },
            { "value": "progenitor_1", "label": "Pelo primeiro progenitor (com dever de informação)" },
            { "value": "progenitor_2", "label": "Pelo segundo progenitor (com dever de informação)" }
          ]
        },
        {
          "key": "urgencia_texto",
          "type": "info_text",
          "label": "Nota sobre urgências",
          "default": "Em casos de manifesta urgência, qualquer dos progenitores pode agir sozinho, devendo prestar informações ao outro logo que possível."
        }
      ]
    },
    {
      "section_title": "Cláusula 2.ª - Residência",
      "info": "Defina o regime de residência dos menores.",
      "fields": [
        {
          "key": "residency_regime",
          "type": "select",
          "editable_by": "joint",
          "label": "Regime de Residência",
          "options": [
            { "value": "alternada", "label": "Residência Alternada" },
            { "value": "fixa_prog1", "label": "Residência fixa com o primeiro progenitor" },
            { "value": "fixa_prog2", "label": "Residência fixa com o segundo progenitor" }
          ]
        },
        {
          "key": "residency_alternada_tipo",
          "type": "select",
          "editable_by": "joint",
          "label": "Tipo de Alternância",
          "condition": "residency_regime == 'alternada'",
          "options": [
            { "value": "semanas", "label": "Semanas completas alternadas" },
            { "value": "223", "label": "Regime 2-2-3 (2 dias, 2 dias, 3 dias)" },
            { "value": "quinzenal", "label": "Quinzenal" }
          ]
        },
        {
          "key": "contacto_remoto",
          "type": "select",
          "editable_by": "joint",
          "label": "Contacto por Telefone/Videochamada",
          "info": "O progenitor residente deve apoiar e fomentar o contacto dos menores com o progenitor não residente.",
          "options": [
            { "value": "sempre_solicitado", "label": "Sempre que os menores solicitem" },
            { "value": "horarios_acordados", "label": "Em horários previamente acordados" },
            { "value": "diario", "label": "Diariamente em horário fixo" }
          ]
        }
      ]
    },
    {
      "section_title": "Cláusula 3.ª - Férias",
      "info": "Defina como serão organizados os períodos de férias.",
      "fields": [
        {
          "key": "ferias_max_dias",
          "type": "number",
          "editable_by": "joint",
          "label": "Período máximo de férias consecutivas (dias)",
          "default": "7",
          "info": "Período máximo que os menores podem estar de férias consecutivas com cada progenitor."
        },
        {
          "key": "ferias_desacordo",
          "type": "select",
          "editable_by": "joint",
          "label": "Em caso de coincidência de períodos de férias",
          "info": "Quem decide os períodos em caso de desacordo ou coincidência?",
          "options": [
            { "value": "prog1_pares_prog2_impares", "label": "Progenitor 1 nos anos pares, Progenitor 2 nos ímpares" },
            { "value": "prog2_pares_prog1_impares", "label": "Progenitor 2 nos anos pares, Progenitor 1 nos ímpares" },
            { "value": "acordo_previo", "label": "Por acordo prévio obrigatório" }
          ]
        },
        {
          "key": "ferias_comunicacao",
          "type": "select",
          "editable_by": "joint",
          "label": "Comunicação do local de férias",
          "options": [
            { "value": "obrigatoria", "label": "Obrigatória (indicar local e meio de contacto)" },
            { "value": "apenas_estrangeiro", "label": "Apenas para viagens ao estrangeiro" }
          ]
        }
      ]
    },
    {
      "section_title": "Cláusula 4.ª - Viagens ao Estrangeiro",
      "info": "Defina as regras para viagens ao estrangeiro.",
      "fields": [
        {
          "key": "viagens_estrangeiro",
          "type": "select",
          "editable_by": "joint",
          "label": "Autorização para viagens ao estrangeiro",
          "options": [
            { "value": "consentimento_escrito", "label": "Mediante consentimento escrito do outro progenitor" },
            { "value": "fora_periodo_escolar", "label": "Fora do período escolar, mediante consentimento escrito" },
            { "value": "livre", "label": "Livremente, com comunicação prévia de 15 dias" }
          ]
        }
      ]
    },
    {
      "section_title": "Cláusula 5.ª - Festividades",
      "info": "Defina como serão passadas as festividades com os menores.",
      "fields": [
        {
          "key": "natal_regime",
          "type": "select",
          "editable_by": "joint",
          "label": "Festividades de Natal",
          "options": [
            { "value": "alternado_24_25", "label": "Alternado (24 Dez com um, 25 Dez com outro)" },
            { "value": "prog1_pares", "label": "Progenitor 1 nos anos pares, Progenitor 2 nos ímpares" },
            { "value": "prog2_pares", "label": "Progenitor 2 nos anos pares, Progenitor 1 nos ímpares" },
            { "value": "metade_cada", "label": "Metade das férias com cada progenitor" }
          ]
        },
        {
          "key": "ano_novo_regime",
          "type": "select",
          "editable_by": "joint",
          "label": "Festividades de Ano Novo",
          "options": [
            { "value": "calendario_semanal", "label": "Segue o calendário semanal predefinido" },
            { "value": "prog1_pares", "label": "Progenitor 1 nos anos pares, Progenitor 2 nos ímpares" },
            { "value": "prog2_pares", "label": "Progenitor 2 nos anos pares, Progenitor 1 nos ímpares" }
          ]
        },
        {
          "key": "pascoa_regime",
          "type": "select",
          "editable_by": "joint",
          "label": "Páscoa",
          "options": [
            { "value": "prog1_pares", "label": "Progenitor 1 nos anos pares, Progenitor 2 nos ímpares" },
            { "value": "prog2_pares", "label": "Progenitor 2 nos anos pares, Progenitor 1 nos ímpares" },
            { "value": "metade_cada", "label": "Metade das férias com cada progenitor" }
          ]
        },
        {
          "key": "aniversario_menores",
          "type": "select",
          "editable_by": "joint",
          "label": "Aniversário dos Menores",
          "options": [
            { "value": "partilhado", "label": "Partilhado (refeição com cada progenitor)" },
            { "value": "alternado", "label": "Alternado entre os progenitores" },
            { "value": "calendario_semanal", "label": "Segue o calendário semanal" }
          ]
        },
        {
          "key": "dia_pai_mae",
          "type": "select",
          "editable_by": "joint",
          "label": "Dia do Pai / Dia da Mãe",
          "options": [
            { "value": "respetivo", "label": "Cada menor passa com o respetivo progenitor" },
            { "value": "calendario_semanal", "label": "Segue o calendário semanal" }
          ]
        },
        {
          "key": "aniversario_progenitores",
          "type": "select",
          "editable_by": "joint",
          "label": "Aniversário dos Progenitores",
          "options": [
            { "value": "respetivo", "label": "Os menores passam com o progenitor aniversariante" },
            { "value": "calendario_semanal", "label": "Segue o calendário semanal" }
          ]
        }
      ]
    },
    {
      "section_title": "Cláusula 6.ª - Despesas",
      "info": "Defina como serão divididas as despesas relativas aos menores.",
      "fields": [
        {
          "key": "despesas_correntes",
          "type": "info_text",
          "label": "Despesas Correntes",
          "default": "Cada progenitor paga as despesas de alimentação, alojamento, transporte e gastos da vida corrente nos períodos em que os menores se encontrem na sua companhia."
        },
        {
          "key": "despesas_escolares_perc",
          "type": "number",
          "editable_by": "joint",
          "label": "% Despesas Escolares (Progenitor 1)",
          "default": "50",
          "info": "Inclui creche, livros, material escolar, inscrição, seguro escolar, passeios e excursões, e extracurriculares."
        },
        {
          "key": "despesas_medicas_perc",
          "type": "number",
          "editable_by": "joint",
          "label": "% Despesas Médicas (Progenitor 1)",
          "default": "50",
          "info": "Despesas médicas e medicamentosas."
        },
        {
          "key": "seguro_saude",
          "type": "select",
          "editable_by": "joint",
          "label": "Seguro de Saúde",
          "options": [
            { "value": "ambos", "label": "Ambos os progenitores garantem o pagamento" },
            { "value": "prog1", "label": "Progenitor 1 garante o pagamento" },
            { "value": "prog2", "label": "Progenitor 2 garante o pagamento" },
            { "value": "metade", "label": "Dividido a metade" }
          ]
        },
        {
          "key": "vestuario_calcado",
          "type": "select",
          "editable_by": "joint",
          "label": "Vestuário e Calçado",
          "options": [
            { "value": "cada_sua", "label": "Cada progenitor garante quando os menores estão à sua responsabilidade" },
            { "value": "metade_extra", "label": "Dividido a metade para atividades extracurriculares/eventos" }
          ]
        },
        {
          "key": "prazo_comunicacao_despesas",
          "type": "number",
          "editable_by": "joint",
          "label": "Prazo para comunicar despesas (dias)",
          "default": "5",
          "info": "O progenitor que suporte a totalidade de uma despesa deve remeter ao outro o comprovativo neste prazo."
        },
        {
          "key": "prazo_reembolso",
          "type": "number",
          "editable_by": "joint",
          "label": "Prazo para reembolso (dias)",
          "default": "8",
          "info": "Prazo máximo para efetuar o reembolso após receber a comunicação da despesa."
        },
        {
          "key": "metodo_pagamento",
          "type": "select",
          "editable_by": "joint",
          "label": "Método de Pagamento",
          "options": [
            { "value": "transferencia", "label": "Transferência bancária" },
            { "value": "mbway", "label": "MB Way" },
            { "value": "qualquer", "label": "Qualquer meio acordado" }
          ]
        },
        {
          "key": "evidencias_despesas",
          "type": "select",
          "editable_by": "joint",
          "label": "Evidências das Despesas",
          "options": [
            { "value": "obrigatorio", "label": "Obrigatório apresentar recibos/fotografias" },
            { "value": "apenas_valor_alto", "label": "Apenas para valores superiores a 50€" },
            { "value": "opcional", "label": "Opcional" }
          ]
        }
      ]
    },
    {
      "section_title": "Cláusula 7.ª - Encarregado de Educação",
      "info": "Defina quem será o encarregado de educação dos menores.",
      "per_child": true,
      "fields": [
        {
          "key": "encarregado_educacao",
          "type": "select",
          "editable_by": "joint",
          "label": "Encarregado de Educação",
          "options": [
            { "value": "prog1", "label": "Primeiro progenitor" },
            { "value": "prog2", "label": "Segundo progenitor" },
            { "value": "ambos", "label": "Ambos os progenitores" }
          ]
        },
        {
          "key": "informacao_escolar",
          "type": "select",
          "editable_by": "joint",
          "label": "Direito a Informações Escolares",
          "info": "O progenitor não encarregado tem direito a obter informações sobre o percurso escolar.",
          "options": [
            { "value": "direto", "label": "Diretamente junto da escola" },
            { "value": "via_encarregado", "label": "Através do encarregado de educação" },
            { "value": "ambos", "label": "Ambas as formas" }
          ]
        },
        {
          "key": "reunioes_escolares",
          "type": "select",
          "editable_by": "joint",
          "label": "Participação em Reuniões Escolares",
          "options": [
            { "value": "ambos", "label": "Ambos os progenitores podem participar" },
            { "value": "encarregado_informa", "label": "O encarregado informa o outro das reuniões para poder participar" },
            { "value": "apenas_encarregado", "label": "Apenas o encarregado de educação" }
          ]
        }
      ]
    },
    {
      "section_title": "Cláusula 8.ª - Comunicações",
      "info": "Defina as regras de comunicação entre os menores e os progenitores.",
      "fields": [
        {
          "key": "comunicacao_filhos",
          "type": "select",
          "editable_by": "joint",
          "label": "Comunicação dos progenitores com os filhos",
          "options": [
            { "value": "livre_rotinas", "label": "Livre, respeitando as rotinas dos menores" },
            { "value": "horarios_acordados", "label": "Em horários previamente acordados" },
            { "value": "qualquer_momento", "label": "A qualquer momento, se os menores estiverem disponíveis" }
          ]
        },
        {
          "key": "contactos_alternativos",
          "type": "select",
          "editable_by": "joint",
          "label": "Contactos Alternativos",
          "info": "Os progenitores devem fornecer contactos alternativos da rede de suporte caso estejam incontactáveis.",
          "options": [
            { "value": "obrigatorio", "label": "Obrigatório fornecer" },
            { "value": "opcional", "label": "Opcional" }
          ]
        },
        {
          "key": "menores_conflito",
          "type": "info_text",
          "label": "Envolvimento dos menores em conflitos",
          "default": "Os progenitores não devem envolver as menores no conflito, fomentando sempre uma boa convivência e imagem do outro progenitor e pessoas de referência do mesmo."
        }
      ]
    },
    {
      "section_title": "Cláusula 9.ª - Contacto entre os Progenitores",
      "info": "Defina os meios de comunicação entre os progenitores.",
      "fields": [
        {
          "key": "meios_comunicacao",
          "type": "select",
          "editable_by": "joint",
          "label": "Meios de Comunicação",
          "options": [
            { "value": "todos", "label": "Telefone, SMS, WhatsApp e email" },
            { "value": "apenas_escrito", "label": "Apenas comunicações escritas (SMS, WhatsApp, email)" },
            { "value": "apenas_app", "label": "Preferencialmente através da App Elios" }
          ]
        },
        {
          "key": "mudanca_contactos",
          "type": "select",
          "editable_by": "joint",
          "label": "Comunicação de mudança de contactos",
          "options": [
            { "value": "imediata", "label": "Imediata e obrigatória" },
            { "value": "48h", "label": "No prazo de 48 horas" }
          ]
        }
      ]
    },
    {
      "section_title": "Cláusula 10.ª - Pensão de Alimentos",
      "info": "Defina se existe pensão de alimentos mensal.",
      "optional_section": true,
      "fields": [
        {
          "key": "has_alimony",
          "type": "select",
          "editable_by": "joint",
          "label": "Existe Pensão Mensal?",
          "optional": true,
          "options": [
            { "value": "no", "label": "Não (Cada um suporta as despesas no seu tempo)" },
            { "value": "yes", "label": "Sim (Pagamento de valor fixo mensal)" }
          ]
        },
        { "key": "alimony_value", "type": "number", "editable_by": "joint", "label": "Valor TOTAL da Pensão (€)", "condition": "has_alimony == 'yes'", "placeholder": "Soma para todos os filhos" },
        { "key": "alimony_payer", "type": "select", "editable_by": "joint", "label": "Progenitor que paga", "condition": "has_alimony == 'yes'", "options": [
          { "value": "prog1", "label": "Primeiro progenitor" },
          { "value": "prog2", "label": "Segundo progenitor" }
        ]},
        { "key": "payment_day", "type": "number", "editable_by": "joint", "label": "Dia do Pagamento (do mês)", "condition": "has_alimony == 'yes'" },
        { "key": "alimony_iban", "type": "iban", "editable_by": "joint", "label": "IBAN para Recebimento", "info": "O progenitor que recebe deve indicar o IBAN.", "condition": "has_alimony == 'yes'" },
        { "key": "alimony_update", "type": "select", "editable_by": "joint", "label": "Atualização Anual", "condition": "has_alimony == 'yes'", "options": [
          { "value": "inflacao", "label": "Conforme taxa de inflação" },
          { "value": "acordo", "label": "Por acordo entre os progenitores" },
          { "value": "sem_atualizacao", "label": "Sem atualização automática" }
        ]}
      ]
    },
    {
      "section_title": "Cláusula 11.ª - Comunicação de Novos Parceiros",
      "info": "Defina como será comunicada uma nova relação amorosa significativa.",
      "optional_section": true,
      "fields": [
        {
          "key": "new_partner_notification",
          "type": "select",
          "editable_by": "joint",
          "label": "Comunicação de Novo Parceiro",
          "info": "Quando um dos progenitores iniciar uma nova relação amorosa significativa, como deve ser comunicado ao outro progenitor antes de apresentar o novo parceiro aos menores?",
          "optional": true,
          "options": [
            { "value": "48h_before", "label": "Informar pelo menos 48 horas antes" },
            { "value": "1_week_before", "label": "Informar pelo menos 1 semana antes" },
            { "value": "2_weeks_before", "label": "Informar pelo menos 2 semanas antes" },
            { "value": "mutual_meeting_first", "label": "Reunião prévia entre os três adultos" },
            { "value": "no_requirement", "label": "Sem obrigação de comunicação prévia" }
          ]
        },
        {
          "key": "new_partner_notification_notes",
          "type": "textarea",
          "editable_by": "joint",
          "label": "Detalhes Adicionais",
          "placeholder": "Ex: Período mínimo de namoro antes de apresentar, regras sobre pernoitas, etc.",
          "optional": true
        }
      ]
    },
    {
      "section_title": "Cláusula 12.ª - Protocolo de Emergência",
      "info": "Defina procedimentos em caso de emergência ou catástrofe.",
      "optional_section": true,
      "fields": [
        {
          "key": "disaster_protocol",
          "type": "select",
          "editable_by": "joint",
          "label": "Protocolo de Emergência/Catástrofe",
          "info": "Em caso de catástrofe natural, falha de comunicações ou emergência que impeça o contacto por mais de 12 horas, qual o procedimento?",
          "optional": true,
          "options": [
            { "value": "children_stay_current", "label": "Menores permanecem com o progenitor atual" },
            { "value": "designated_meeting_point", "label": "Dirigir-se a ponto de encontro previamente definido" },
            { "value": "emergency_contact_decides", "label": "Contacto de emergência toma decisões temporárias" },
            { "value": "nearest_parent_assumes", "label": "Progenitor mais próximo assume a guarda temporária" }
          ]
        },
        { "key": "disaster_meeting_point", "type": "text", "editable_by": "joint", "label": "Ponto de Encontro de Emergência", "placeholder": "Ex: Casa dos avós maternos, Escola dos menores", "condition": "disaster_protocol == 'designated_meeting_point'" },
        { "key": "disaster_emergency_contact_name", "type": "text", "editable_by": "joint", "label": "Nome do Contacto de Emergência", "placeholder": "Ex: Maria Silva (Avó Materna)", "condition": "disaster_protocol == 'emergency_contact_decides'" },
        { "key": "disaster_emergency_contact_phone", "type": "text", "editable_by": "joint", "label": "Telefone do Contacto de Emergência", "placeholder": "Ex: +351 912 345 678", "condition": "disaster_protocol == 'emergency_contact_decides'" },
        { "key": "disaster_protocol_notes", "type": "textarea", "editable_by": "joint", "label": "Procedimentos Adicionais", "placeholder": "Ex: Contactos alternativos, hospitais de referência...", "optional": true }
      ]
    },
    {
      "section_title": "Cláusula 13.ª - Consenso e Revisão",
      "info": "Defina as regras de alteração e revisão do acordo.",
      "fields": [
        { "key": "alteracoes_acordo", "type": "info_text", "label": "Alterações ao Acordo", "default": "Qualquer alteração dos períodos, datas e horários previstos neste acordo será decidido por consenso entre os progenitores." },
        {
          "key": "questoes_omissas",
          "type": "select",
          "editable_by": "joint",
          "label": "Questões não previstas no acordo",
          "options": [
            { "value": "mutuo_consentimento", "label": "Resolvidas por mútuo consentimento" },
            { "value": "mediacao", "label": "Recorrer a mediação familiar" }
          ]
        },
        {
          "key": "revisao_periodica",
          "type": "select",
          "editable_by": "joint",
          "label": "Revisão periódica do acordo",
          "info": "As Responsabilidades Parentais devem ser revistas periodicamente, tendo em conta as necessidades dos menores ao longo do seu desenvolvimento.",
          "options": [
            { "value": "anual_letivo", "label": "Anualmente, no final do ano letivo" },
            { "value": "anual", "label": "Anualmente" },
            { "value": "sempre_necessario", "label": "Sempre que necessário" },
            { "value": "2_anos", "label": "A cada 2 anos" }
          ]
        },
        { "key": "acordo_data_inicio", "type": "date", "editable_by": "joint", "label": "Data de Início do Regime", "info": "Data em que este regime entra em vigor." },
        { "key": "acordo_local", "type": "text", "editable_by": "joint", "label": "Local de Assinatura", "placeholder": "Ex: Leiria" },
        { "key": "acordo_data_assinatura", "type": "date", "editable_by": "joint", "label": "Data de Assinatura" }
      ]
    },
    {
      "section_title": "Disposições Adicionais",
      "optional_section": true,
      "fields": [
        { "key": "additional_notes", "type": "textarea", "editable_by": "joint", "label": "Cláusulas Adicionais", "placeholder": "Indique aqui quaisquer disposições adicionais que pretendam incluir no acordo...", "optional": true }
      ]
    }
  ],
  "body_template": "# ACORDO SOBRE O EXERCÍCIO DAS RESPONSABILIDADES PARENTAIS\n\n**[parent_name:1]**, [parent_civil_state:1.label], natural de [parent_naturalidade:1], portador do cartão de cidadão [parent_cc:1] válido até [parent_cc_validade:1], emitido pela República Portuguesa, contribuinte fiscal n.º [parent_nif:1], residente em [parent_address:1];\n\nE\n\n**[parent_name:2]**, [parent_civil_state:2.label], natural de [parent_naturalidade:2], portador do cartão de cidadão [parent_cc:2] válido até [parent_cc_validade:2], emitido pela República Portuguesa, contribuinte fiscal n.º [parent_nif:2], residente em [parent_address:2];\n\nna qualidade de Requerentes, progenitores dos menores:\n\n[LIST_START:children_list]\n**[name]**, natural de [naturalidade], portador do cartão de cidadão [cc] válido até [cc_validade], emitido pela República Portuguesa, contribuinte fiscal n.º [nif], nascido no dia [data_nascimento];\n[LIST_END]\n\nacordam, no respeito pelo princípio da boa-fé e nos termos conjuntos dos artigos 1905.º e 1906.º do Código Civil e do artigo 34.º, n.º 1, do RGPTC, regular o exercício das Responsabilidades Parentais nos termos das Cláusulas seguintes:\n\n## Cláusula 1.ª\n### (Exercício das Responsabilidades Parentais)\n\n1. As responsabilidades parentais relativas às questões de particular importância para a vida dos menores são exercidas **[responsabilidades_exercicio.label]**, salvo nos casos de manifesta urgência, em que qualquer dos progenitores pode agir sozinho, devendo prestar informações ao outro logo que possível.\n\n2. Para efeitos do disposto no número anterior, são consideradas questões de particular importância, nomeadamente, as seguintes:\n\na) A fixação de residência dos menores;\nb) As decisões sobre o credo religioso até as menores completarem os dezoito anos;\nc) A administração de bens que implique a sua oneração;\nd) Autorização para casamento;\ne) Autorização para obter licença de condução de ciclomotores, prática de desportos motorizados ou atividades desportivas radicais;\nf) Intervenções cirúrgicas, que não sejam absolutamente necessárias;\ng) Acompanhamento médico de especialidade e/ou psicológico dos menores;\nh) Representação em juízo;\ni) Autorização para a divulgação pública da imagem, nomeadamente nas redes sociais, com informação atual do local onde se encontram;\nj) Participação em programas de televisão ou outros de exposição que possam ter consequências negativas para os menores;\nk) Prática de atividades desportivas que representem um risco para a saúde dos menores;\nl) Frequência de escola pública ou privada, bem como a mudança de estabelecimento de ensino;\nm) Orientação profissional dos menores;\nn) Mudança de residência que implique um grande afastamento do local onde se encontravam;\no) Mudança de residência que implique viagens de carro superiores a 30 minutos entre a residência e a escola que os menores frequentam, de modo a estas não passarem muito tempo em viagens;\np) Viagens para países estrangeiros, não em turismo como do disposto na cláusula 4.ª, mas em mudança de residência;\nq) Requisição de passaporte;\nr) Respeitar as orientações educativas e rotinas dos menores que permitem garantir o seu bem-estar e desenvolvimento;\n\n3. O exercício das responsabilidades parentais relativas aos atos da vida corrente dos menores cabe ao progenitor com quem os mesmos se encontrem em cada momento.\n\n4. Os progenitores comprometem-se a assegurar as rotinas dos filhos nos períodos em que os mesmos lhes estejam confiados, nomeadamente, a frequência de qualquer atividade extracurricular ou de apoio escolar e ainda qualquer ato médico.\n\n5. Os progenitores comprometem-se a comunicar reciprocamente, pelo meio mais expedito, qualquer ocorrência relativa à saúde e bem-estar dos menores quando estes estejam com cada um deles.\n\n6. Os progenitores devem comunicar ao outro progenitor quando inicie uma nova relação afetiva que poderá ter impacto nos menores. Caso haja novos elementos no agregado dos menores, o outro progenitor deve ter conhecimento e ter como contactar o novo elemento de referência, caso não consiga contactar o outro progenitor, sem prejuízo na relação.\n\n7. Os progenitores concordam que ambos são fundamentais na vida dos menores, proporcionando-lhes a tranquilidade e segurança indispensáveis ao seu desenvolvimento, permitindo que os laços entre o progenitor/a progenitora continuem fortes, e comprometendo-se numa coparentalidade baseada no respeito mútuo, responsabilidade pessoal e dignidade, garantindo que os menores cresçam com vínculo afetivo com ambos.\n\n## Cláusula 2.ª\n### (Residência)\n\n1. Os menores ficarão a residir, no regime de **[residency_regime.label]**, com ambos os progenitores.[IF residency_regime == 'alternada'][IF residency_alternada_tipo == 'semanas']\n\n2. Os menores residirão alternadamente uma semana completa com cada progenitor.[ENDIF][IF residency_alternada_tipo == '223']\n\n2. Tendo em conta a tenra idade dos menores, os menores ficam com cada progenitor por períodos alternados, geralmente 2 dias com um progenitor, 2 dias com o outro e, em seguida, 3 dias com o terceiro, e assim sucessivamente.[ENDIF][IF residency_alternada_tipo == 'quinzenal']\n\n2. Os menores residirão alternadamente quinze dias com cada progenitor.[ENDIF][ENDIF][IF residency_regime == 'fixa_prog1']\n\n2. Os menores terão residência fixa com o primeiro progenitor, cabendo ao segundo progenitor o direito de convívio.[ENDIF][IF residency_regime == 'fixa_prog2']\n\n2. Os menores terão residência fixa com o segundo progenitor, cabendo ao primeiro progenitor o direito de convívio.[ENDIF]\n\n3. O progenitor residente deve apoiar e fomentar o contacto, por telefone ou videochamada, **[contacto_remoto.label]**, com o progenitor não residente.\n\n## Cláusula 3.ª\n### (Férias)\n\n1. Os progenitores poderão estar com os menores, por períodos não superiores a **[ferias_max_dias]** dias, de acordo com a sua disponibilidade e com a prévia concertação entre ambos.\n\n2. Em caso de desacordo ou de coincidência de períodos de férias dos progenitores, os mesmos são decididos **[ferias_desacordo.label]**.\n\n3. Ambos os progenitores se comprometem a indicar ao outro o local de férias para onde se irão deslocar com os menores, bem como um meio de contacto com os mesmos.\n\n## Cláusula 4.ª\n### (Viagens ao Estrangeiro)\n\nAs menores poderão acompanhar qualquer um dos progenitores em viagens ao estrangeiro, fora do período escolar, **[viagens_estrangeiro.label]**.\n\n## Cláusula 5.ª\n### (Festividades)\n\n1. As festividades de Natal serão passadas: **[natal_regime.label]**.\n\n2. As festividades de Ano Novo: **[ano_novo_regime.label]**.\n\n3. Os menores passarão com o progenitor o dia de aniversário deste e o \"Dia do Pai\"/\"Dia da Mãe\": **[dia_pai_mae.label]**.\n\n4. A Páscoa, os menores passarão: **[pascoa_regime.label]**.\n\n5. O dia de aniversário dos menores será: **[aniversario_menores.label]**.\n\n## Cláusula 6.ª\n### (Despesas)\n\n1. Cada um dos progenitores paga as despesas de alimentação, alojamento, transporte e gastos da vida corrente dos menores nos períodos em que os mesmos se encontrem na respetiva companhia.\n\n2. Ambos os progenitores pagam, na proporção de **[despesas_escolares_perc]%** / **[100 - despesas_escolares_perc]%**, todas as despesas da creche e, futuramente, as escolares (compreendendo livros e material escolar, inscrição, seguro escolar, passeios e excursões escolares, etc.), e extracurriculares que os menores frequentem mediante acordo de ambos.\n\n3. As despesas médicas e medicamentosas são pagas por ambos os progenitores na proporção de **[despesas_medicas_perc]%** / **[100 - despesas_medicas_perc]%**.\n\n4. O seguro de saúde dos menores: **[seguro_saude.label]**.\n\n5. Vestuário e calçado: **[vestuario_calcado.label]**.\n\n6. O progenitor que, antecipadamente, suporte a totalidade de alguma das despesas previstas nos números anteriores, deve remeter ao outro progenitor, no prazo máximo de **[prazo_comunicacao_despesas]** dias, o comprovativo da mesma.\n\n7. O reembolso das despesas deve ser feito ao outro progenitor no prazo máximo de **[prazo_reembolso]** dias a contar da data da receção da comunicação prevista no número anterior.\n\n8. Os pagamentos e reembolsos são efetuados por **[metodo_pagamento.label]**.\n\n9. Os progenitores devem apresentar evidências das despesas efetuadas: **[evidencias_despesas.label]**, facilitando a transparência e a prestação de contas.\n\n## Cláusula 7.ª\n### (Encarregado de Educação)\n\n[LIST_START:children_list]\n**Para o menor [name]:**\n1. O encarregado de educação será: **[encarregado_educacao:child:[id].label]**.\n2. O progenitor não encarregado tem direito a obter informações sobre o percurso escolar e avaliações: **[informacao_escolar:child:[id].label]**.\n3. Participação em reuniões escolares: **[reunioes_escolares:child:[id].label]**.\n[LIST_END]\n\n## Cláusula 8.ª\n### (Comunicações)\n\n1. Os progenitores poderão falar com os seus filhos, respeitando as rotinas dos menores e a disponibilidade do outro progenitor: **[comunicacao_filhos.label]**.\n\n2. Os progenitores devem fornecer contactos alternativos, da rede de suporte, caso esteja incontactável: **[contactos_alternativos.label]**.\n\n3. Os progenitores não devem envolver os menores no conflito, fomentando sempre uma boa convivência e imagem do outro progenitor e pessoas de referência do mesmo.\n\n## Cláusula 9.ª\n### (Contacto entre os Progenitores)\n\n1. As comunicações a serem efetuadas entre os progenitores, para os fins do presente acordo, poderão ser feitas por **[meios_comunicacao.label]** para os seguintes endereços eletrónicos e números de telemóvel:\n\na) Do progenitor: +[parent_phone:1]; email: [parent_email:1]\nb) Da progenitora: +[parent_phone:2]; email: [parent_email:2]\n\n2. Os progenitores comprometem-se a informar o outro da mudança de correio eletrónico e de número de telemóvel: **[mudanca_contactos.label]**.\n\n[IF has_alimony == 'yes']\n## Cláusula 10.ª\n### (Pensão de Alimentos)\n\n1. A título de pensão de alimentos para os menores, será paga a quantia global de **[alimony_value]€** mensais, pelo progenitor **[alimony_payer.label]**.\n\n2. O pagamento deve ser efetuado até ao dia **[payment_day]** de cada mês, por transferência bancária para o IBAN **[alimony_iban]**.\n\n3. Este valor será atualizado anualmente: **[alimony_update.label]**.\n[ENDIF]\n\n[IF new_partner_notification != '']\n## Cláusula 11.ª\n### (Comunicação de Novos Parceiros)\n\n1. Quando qualquer dos progenitores iniciar uma nova relação amorosa significativa e pretender apresentar o novo parceiro aos menores, compromete-se a: **[new_partner_notification.label]**.\n\n2. Esta comunicação visa assegurar que ambos os progenitores possam preparar os menores emocionalmente para a nova situação familiar.[IF new_partner_notification_notes != '']\n\n3. Disposições adicionais: [new_partner_notification_notes][ENDIF]\n[ENDIF]\n\n[IF disaster_protocol != '']\n## Cláusula 12.ª\n### (Protocolo de Emergência e Catástrofe)\n\n1. Em situação de emergência, catástrofe natural ou falha prolongada de comunicações (superior a 12 horas), será aplicado o seguinte protocolo: **[disaster_protocol.label]**.[IF disaster_protocol == 'designated_meeting_point']\n\n2. O ponto de encontro designado é: **[disaster_meeting_point]**.[IF disaster_protocol_notes != '']\n\n3. Procedimentos adicionais: [disaster_protocol_notes]\n\n4. Ambos os progenitores comprometem-se a manter os contactos de emergência atualizados e a informar os menores (de forma adequada à sua idade) sobre os procedimentos básicos a seguir em caso de emergência.[ELSE]\n\n3. Ambos os progenitores comprometem-se a manter os contactos de emergência atualizados e a informar os menores (de forma adequada à sua idade) sobre os procedimentos básicos a seguir em caso de emergência.[ENDIF][ENDIF][IF disaster_protocol == 'emergency_contact_decides']\n\n2. O contacto de emergência designado é: **[disaster_emergency_contact_name]**, contactável através do número **[disaster_emergency_contact_phone]**.[IF disaster_protocol_notes != '']\n\n3. Procedimentos adicionais: [disaster_protocol_notes]\n\n4. Ambos os progenitores comprometem-se a manter os contactos de emergência atualizados e a informar os menores (de forma adequada à sua idade) sobre os procedimentos básicos a seguir em caso de emergência.[ELSE]\n\n3. Ambos os progenitores comprometem-se a manter os contactos de emergência atualizados e a informar os menores (de forma adequada à sua idade) sobre os procedimentos básicos a seguir em caso de emergência.[ENDIF][ENDIF][IF disaster_protocol == 'children_stay_current'][IF disaster_protocol_notes != '']\n\n2. Procedimentos adicionais: [disaster_protocol_notes]\n\n3. Ambos os progenitores comprometem-se a manter os contactos de emergência atualizados e a informar os menores (de forma adequada à sua idade) sobre os procedimentos básicos a seguir em caso de emergência.[ELSE]\n\n2. Ambos os progenitores comprometem-se a manter os contactos de emergência atualizados e a informar os menores (de forma adequada à sua idade) sobre os procedimentos básicos a seguir em caso de emergência.[ENDIF][ENDIF][IF disaster_protocol == 'nearest_parent_assumes'][IF disaster_protocol_notes != '']\n\n2. Procedimentos adicionais: [disaster_protocol_notes]\n\n3. Ambos os progenitores comprometem-se a manter os contactos de emergência atualizados e a informar os menores (de forma adequada à sua idade) sobre os procedimentos básicos a seguir em caso de emergência.[ELSE]\n\n2. Ambos os progenitores comprometem-se a manter os contactos de emergência atualizados e a informar os menores (de forma adequada à sua idade) sobre os procedimentos básicos a seguir em caso de emergência.[ENDIF][ENDIF]\n[ENDIF]\n\n## Cláusula 13.ª\n### (Consenso)\n\n1. Qualquer alteração dos períodos, datas e horários previstos neste acordo será decidido por consenso entre os progenitores.\n\n2. Os progenitores comprometem-se a resolver, por mútuo consentimento, todas as questões pontuais e as demais não presentes no presente acordo: **[questoes_omissas.label]**.\n\n3. As RRP devem ser revistas **[revisao_periodica.label]**, e sempre que necessário, tendo em conta as necessidades dos menores ao longo do seu desenvolvimento, ficando em vigor o último acordo assinado.\n\n[IF additional_notes != '']\n## Cláusula 14.ª\n### (Disposições Adicionais)\n\n[additional_notes]\n[ENDIF]\n\n---\n\nEste regime tem início no dia **[acordo_data_inicio]**.\n\n[acordo_local], [acordo_data_assinatura].\n\n\n**[parent_gender:1.label]**\n\n_______________________________________\n\nCartão de Cidadão n.º [parent_cc:1]          Válido até [parent_cc_validade:1]\n\n\n**[parent_gender:2.label]**\n\n_______________________________________\n\nCartão de Cidadão n.º [parent_cc:2]          Válido até [parent_cc_validade:2]"
}
