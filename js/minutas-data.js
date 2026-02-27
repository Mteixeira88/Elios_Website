// Minutas template data — embedded from Elios_BE/minutas.json
// This file is used by the marketing website's Minutas Gratuitas tool (no backend needed)

export const MINUTAS_TEMPLATES = {
  "version": "2.1",
  "categories": [
    {
      "id": "travel",
      "name": "Viagens e Deslocações",
      "icon": "airplane",
      "description": "Documentos para viagens nacionais e internacionais com crianças.",
      "templates": [
        {
          "id": "autorizacao_saida_pais",
          "title": "Autorização de Saída do País",
          "description": "Minuta obrigatória para quando a criança viaja para o estrangeiro sem um dos pais.",
          "signatories": ["parent_1_name"],
          "required_fields": [
            { "key": "parent_1_name", "type": "parent_input", "label": "Nome de quem autoriza", "placeholder": "Nome completo" },
            { "key": "parent_1_cc", "type": "text", "label": "N.º CC de quem autoriza", "placeholder": "Ex: 12345678" },
            { "key": "parent_1_cc_expiry", "type": "date", "label": "Validade do CC" },
            { "key": "parent_1_address", "type": "text", "label": "Morada Completa", "placeholder": "Rua, n.º, andar e localidade" },
            { "key": "child_name", "type": "child_input", "label": "Nome da Criança", "placeholder": "Nome completo da criança" },
            { "key": "child_cc", "type": "text", "label": "N.º CC da Criança", "placeholder": "Ex: 87654321" },
            { "key": "escort_name", "type": "text", "label": "Nome do Acompanhante", "placeholder": "Nome de quem viaja com a criança" },
            { "key": "escort_cc", "type": "text", "label": "N.º CC do Acompanhante", "placeholder": "Ex: 11223344" },
            { "key": "dest_country", "type": "text", "label": "País de Destino", "placeholder": "Ex: Espanha" },
            { "key": "dest_accommodation", "type": "text", "label": "Local de Estadia (Hotel/Morada)", "placeholder": "Ex: Hotel Sol, Madrid" },
            { "key": "start_date", "type": "date", "label": "Data de Partida" },
            { "key": "end_date", "type": "date", "label": "Data de Regresso" }
          ],
          "body": "# AUTORIZAÇÃO DE SAÍDA DE MENOR DO TERRITÓRIO NACIONAL\n\nEu, **[parent_1_name]**, portador(a) do Cartão de Cidadão n.º **[parent_1_cc]**, válido até [parent_1_cc_expiry], residente em **[parent_1_address]**, na qualidade de detentor(a) das responsabilidades parentais de:\n\n**[child_name]**, portador(a) do Cartão de Cidadão n.º **[child_cc]**,\n\n**AUTORIZO** que o(a) referido(a) menor saia do território nacional, acompanhado(a) por **[escort_name]**, portador(a) do Cartão de Cidadão n.º **[escort_cc]**, com destino a **[dest_country]** em [dest_accommodation], no período compreendido entre o dia **[start_date]** e o dia **[end_date]**.\n\nEsta autorização é válida apenas para o período e destino acima mencionados.\n\n__________________________________________\n(Assinatura conforme Cartão de Cidadão)\n**[parent_1_name]**"
        },
        {
          "id": "comunicacao_viagem_nacional",
          "title": "Comunicação de Viagem Nacional",
          "description": "Informar o outro pai/mãe sobre o local de estadia e contactos durante as férias.",
          "signatories": [],
          "required_fields": [
            { "key": "parent_2_name", "type": "parent_input", "label": "Destinatário", "placeholder": "Nome do destinatário" },
            { "key": "parent_1_name", "type": "parent_input", "label": "Requerente", "placeholder": "O seu nome completo" },
            { "key": "child_name", "type": "child_input", "label": "Nome da Criança", "placeholder": "Nome completo da criança" },
            { "key": "start_date", "type": "date", "label": "Início da Viagem" },
            { "key": "end_date", "type": "date", "label": "Fim da Viagem" },
            { "key": "dest_accommodation", "type": "text", "label": "Local de Estadia (Hotel/Morada)", "placeholder": "Ex: Apartamento em Quarteira" },
            { "key": "dest_location", "type": "text", "label": "Cidade/Região", "placeholder": "Ex: Algarve" },
            { "key": "emergency_phone", "type": "phone", "label": "Contacto de Emergência", "placeholder": "Ex: 912 345 678" }
          ],
          "body": "# COMUNICAÇÃO DE DESLOCAÇÃO/VIAGEM NACIONAL\n\nCaro(a) [parent_2_name],\n\nVenho por este meio comunicar que irei deslocar-me com o(a) nosso(a) filho(a), **[child_name]**, durante o período de férias compreendido entre **[start_date]** e **[end_date]**.\n\n**Local de Estadia:** [dest_accommodation]\n**Localidade:** [dest_location]\n**Contacto de Emergência:** [emergency_phone]\n\nAtentamente,\n\n[parent_1_name]"
        }
      ]
    },
    {
      "id": "expenses",
      "name": "Despesas Extraordinárias",
      "icon": "euro",
      "description": "Pedidos de reembolso e propostas de despesas extraordinárias.",
      "templates": [
        {
          "id": "comunicacao_despesa",
          "title": "Pedido de Reembolso",
          "description": "Formalizar o envio de fatura para reembolso imediato.",
          "signatories": ["parent_1_name"],
          "required_fields": [
            { "key": "parent_1_name", "type": "parent_input", "label": "Requerente", "placeholder": "O seu nome completo" },
            { "key": "parent_2_name", "type": "parent_input", "label": "Destinatário", "placeholder": "Nome do destinatário" },
            { "key": "child_name", "type": "child_input", "label": "Nome da Criança", "placeholder": "Nome completo da criança" },
            { "key": "expense_desc", "type": "text", "label": "Descrição (Ex: Aparelho Dentário)", "placeholder": "Ex: Consulta Dentista Janeiro" },
            { "key": "expense_total", "type": "number", "label": "Valor Total (€)", "placeholder": "Ex: 50.00" },
            { "key": "expense_reimbursement", "type": "number", "label": "Valor a Reembolsar (€)", "placeholder": "Ex: 25.00" },
            { "key": "parent_1_iban", "type": "iban", "label": "Seu IBAN", "placeholder": "PT50 0000..." },
            { "key": "payment_deadline", "type": "number", "label": "Prazo de Pagamento (Dias)", "placeholder": "Ex: 15" }
          ],
          "body": "# COMUNICAÇÃO DE DESPESA E PEDIDO DE REEMBOLSO\n\nCaro(a) [parent_2_name],\n\nEnvio em anexo a fatura relativa à despesa de [expense_desc] do(a) [child_name], no valor total de [expense_total] €.\n\nSolicito o reembolso da quantia de **[expense_reimbursement] €** no prazo de [payment_deadline] dias para o IBAN: [parent_1_iban].\n\nAtentamente,\n\n[parent_1_name]"
        },
        {
          "id": "pedido_autorizacao_despesa",
          "title": "Proposta de Despesa Extra",
          "description": "Solicitar acordo prévio para despesas não urgentes (ex: atividades, explicações).",
          "signatories": [],
          "required_fields": [
            { "key": "parent_2_name", "type": "parent_input", "label": "Destinatário", "placeholder": "Nome do destinatário" },
            { "key": "parent_1_name", "type": "parent_input", "label": "Requerente", "placeholder": "O seu nome completo" },
            { "key": "child_name", "type": "child_input", "label": "Nome da Criança", "placeholder": "Nome completo da criança" },
            { "key": "expense_desc", "type": "text", "label": "Atividade Proposta", "placeholder": "Ex: Explicações de Inglês" },
            { "key": "estimated_value", "type": "number", "label": "Valor Estimado (€)", "placeholder": "Ex: 60.00" },
            { "key": "response_deadline", "type": "date", "label": "Data Limite para Resposta" }
          ],
          "body": "# PROPOSTA DE DESPESA EXTRAORDINÁRIA\n\nCaro(a) [parent_2_name],\n\nGostaria de propor a inscrição do(a) **[child_name]** em [expense_desc], com um custo estimado de [estimated_value] €.\n\nEntendo que esta atividade é benéfica para a criança e solicito o teu acordo para a respetiva partilha de custos. Agradeço resposta até [response_deadline].\n\nAtentamente,\n\n[parent_1_name]"
        }
      ]
    },
    {
      "id": "school",
      "name": "Escola e Educação",
      "icon": "school",
      "description": "Comunicações com escolas e autorizações educacionais.",
      "templates": [
        {
          "id": "acesso_info_escolar",
          "title": "Requerimento de Acesso Escolar",
          "description": "Exigir à escola o envio de informações para ambos os encarregados de educação.",
          "signatories": ["parent_1_name"],
          "required_fields": [
            { "key": "school_name", "type": "text", "label": "Nome da Escola", "placeholder": "Ex: Escola Secundária de Faro" },
            { "key": "parent_1_name", "type": "parent_input", "label": "Seu Nome Completo", "placeholder": "O seu nome completo" },
            { "key": "parent_1_cc", "type": "text", "label": "Seu N.º CC", "placeholder": "Ex: 12345678" },
            { "key": "child_name", "type": "child_input", "label": "Nome da Criança", "placeholder": "Nome completo da criança" },
            { "key": "parent_1_email", "type": "email", "label": "Seu E-mail", "placeholder": "exemplo@email.com" }
          ],
          "body": "# REQUERIMENTO DE ACESSO A INFORMAÇÃO ESCOLAR\n\nÀ Direção da [school_name],\n\nEu, **[parent_1_name]**, portador(a) do CC n.º [parent_1_cc], na qualidade de pai/mãe do(a) aluno(a) **[child_name]**, venho requerer que me seja facultado o acesso direto a toda a informação escolar (notas, faltas e avisos).\n\nNos termos da Lei n.º 61/2008, a escola deve assegurar a comunicação com ambos os responsáveis.\n\nE-mail para contacto: [parent_1_email].\n\nAtentamente,\n\n[parent_1_name]"
        },
        {
          "id": "autorizacao_recolha",
          "title": "Autorização de Recolha",
          "description": "Autorizar terceiros (avós, babysitters) a levantar a criança na escola.",
          "signatories": ["parent_1_name"],
          "required_fields": [
            { "key": "school_name", "type": "text", "label": "Nome da Escola", "placeholder": "Ex: Colégio dos Plátanos" },
            { "key": "parent_1_name", "type": "parent_input", "label": "Requerente", "placeholder": "O seu nome completo" },
            { "key": "child_name", "type": "child_input", "label": "Nome da Criança", "placeholder": "Nome completo da criança" },
            { "key": "authorized_name", "type": "text", "label": "Pessoa Autorizada", "placeholder": "Nome completo da pessoa" },
            { "key": "authorized_cc", "type": "text", "label": "CC da Pessoa Autorizada", "placeholder": "Ex: 11223344" },
            { "key": "authorized_period", "type": "text", "label": "Período (Ex: Hoje / 2.ªs e 4.ªs)", "placeholder": "Ex: Apenas dia 20/01" }
          ],
          "body": "# AUTORIZAÇÃO DE LEVANTAMENTO DE MENOR\n\nEu, **[parent_1_name]**, na qualidade de Encarregado(a) de Educação de **[child_name]**, autorizo que o(a) Sr(a). **[authorized_name]**, portador(a) do CC n.º [authorized_cc], proceda à recolha do(a) menor na vossa instituição.\n\nEsta autorização é válida para: [authorized_period].\n\nAtentamente,\n\n[parent_1_name]"
        }
      ]
    },
    {
      "id": "health",
      "name": "Saúde e Bem-Estar",
      "icon": "medical_services",
      "description": "Consentimentos médicos e comunicações de saúde.",
      "templates": [
        {
          "id": "consentimento_ato_medico",
          "title": "Consentimento Ato Médico",
          "description": "Declaração conjunta para intervenções cirúrgicas ou terapias.",
          "signatories": ["parent_1_name", "parent_2_name"],
          "required_fields": [
            { "key": "parent_1_name", "type": "parent_input", "label": "Primeiro Membro", "placeholder": "Nome completo" },
            { "key": "parent_2_name", "type": "parent_input", "label": "Segundo Membro", "placeholder": "Nome completo" },
            { "key": "child_name", "type": "child_input", "label": "Nome da Criança", "placeholder": "Nome completo da criança" },
            { "key": "health_entity", "type": "text", "label": "Clínica/Hospital", "placeholder": "Ex: Hospital da Luz" },
            { "key": "medical_specialty", "type": "text", "label": "Tratamento/Cirurgia", "placeholder": "Ex: Cirurgia de Amígdalas" },
            { "key": "location", "type": "text", "label": "Localidade", "placeholder": "Ex: Lisboa" },
            { "key": "issue_date", "type": "date", "label": "Data" }
          ],
          "body": "# CONSENTIMENTO INFORMADO MÚTUO\n\nOs abaixo assinados, na qualidade de pais do(a) menor **[child_name]**, declaram perante a [health_entity] que dão o seu pleno consentimento para a realização de [medical_specialty].\n\n[location], [issue_date]\n\n______________________    ______________________\n[parent_1_name]         [parent_2_name]"
        },
        {
          "id": "comunicacao_diagnostico_alergia",
          "title": "Comunicação de Saúde/Alergia",
          "description": "Informar o outro pai/mãe sobre novo diagnóstico ou plano alimentar.",
          "signatories": [],
          "required_fields": [
            { "key": "parent_2_name", "type": "parent_input", "label": "Destinatário", "placeholder": "Nome do destinatário" },
            { "key": "parent_1_name", "type": "parent_input", "label": "Requerente", "placeholder": "O seu nome completo" },
            { "key": "child_name", "type": "child_input", "label": "Nome da Criança", "placeholder": "Nome completo da criança" },
            { "key": "health_detail", "type": "text", "label": "Diagnóstico/Restrição", "placeholder": "Ex: Alergia a Amendoim" },
            { "key": "instructions", "type": "text", "label": "Instruções/Medicação", "placeholder": "Ex: Não ingerir frutos secos" }
          ],
          "body": "# COMUNICAÇÃO DE ESTADO DE SAÚDE\n\nCaro(a) [parent_2_name],\n\nInformo que foi detetado no(a) nosso(a) filho(a) [child_name] o seguinte: **[health_detail]**.\n\nÉ fundamental seguir estas instruções: [instructions].\n\nAtentamente,\n\n[parent_1_name]"
        }
      ]
    },
    {
      "id": "regime",
      "name": "Alterações e Guarda",
      "icon": "calendar_month",
      "description": "Propostas de alteração de guarda e planos de férias.",
      "templates": [
        {
          "id": "proposta_troca_guarda",
          "title": "Troca Temporária de Dias",
          "description": "Propor troca pontual de dias por motivo de trabalho ou força maior.",
          "signatories": ["parent_1_name", "parent_2_name"],
          "required_fields": [
            { "key": "parent_1_name", "type": "parent_input", "label": "Seu Nome", "placeholder": "O seu nome completo" },
            { "key": "parent_2_name", "type": "parent_input", "label": "Nome do outro Pai/Mãe", "placeholder": "Nome do destinatário" },
            { "key": "original_date", "type": "date", "label": "Dia Original" },
            { "key": "proposed_date", "type": "date", "label": "Dia Proposto" },
            { "key": "reason", "type": "text", "label": "Motivo", "placeholder": "Ex: Alteração de turno laboral" }
          ],
          "body": "# ACORDO DE TROCA TEMPORÁRIA DE GUARDA\n\nOs pais acordam que, por motivo de [reason], a guarda prevista para o dia [original_date] será transferida para o dia [proposed_date].\n\nEste documento serve como adenda temporária ao acordo em vigor.\n\nAtentamente,\n\n[parent_1_name] e [parent_2_name]"
        },
        {
          "id": "acordo_ferias_anual",
          "title": "Plano de Férias Anual",
          "description": "Documento para fixar todas as datas de férias escolares do ano.",
          "signatories": ["parent_1_name", "parent_2_name"],
          "required_fields": [
            { "key": "child_name", "type": "child_input", "label": "Nome da Criança", "placeholder": "Nome completo da criança" },
            { "key": "year", "type": "number", "label": "Ano Civil", "placeholder": "Ex: 2026" },
            { "key": "summer_details", "type": "text", "label": "Datas de Verão", "placeholder": "Ex: 1 a 15 de Julho" },
            { "key": "xmas_details", "type": "text", "label": "Datas de Natal", "placeholder": "Ex: 20 a 26 de Dezembro" },
            { "key": "parent_1_name", "type": "parent_input", "label": "Primeiro Membro", "placeholder": "Nome completo" },
            { "key": "parent_2_name", "type": "parent_input", "label": "Segundo Membro", "placeholder": "Nome completo" }
          ],
          "body": "# PLANO ANUAL DE FÉRIAS - [year]\n\nOs pais de [child_name] fixam os períodos de férias para o ano de [year]:\n\n**Verão:** [summer_details]\n**Natal/Ano Novo:** [xmas_details]\n\n______________________    ______________________\n[parent_1_name]         [parent_2_name]"
        }
      ]
    },
    {
      "id": "compliance",
      "name": "Notificações e Alimentos",
      "icon": "warning",
      "description": "Notificações formais e interpelações de pagamento.",
      "templates": [
        {
          "id": "notificacao_atraso",
          "title": "Incumprimento de Horário",
          "description": "Registar atrasos repetidos para efeitos de prova futura.",
          "signatories": ["parent_1_name"],
          "required_fields": [
            { "key": "parent_1_name", "type": "parent_input", "label": "Seu Nome", "placeholder": "O seu nome completo" },
            { "key": "parent_2_name", "type": "parent_input", "label": "Nome do outro Pai/Mãe", "placeholder": "Nome do destinatário" },
            { "key": "occurrence_date", "type": "date", "label": "Data do Atraso" },
            { "key": "delay_duration", "type": "text", "label": "Duração do Atraso", "placeholder": "Ex: 45 minutos" }
          ],
          "body": "# NOTIFICAÇÃO DE INCUMPRIMENTO DE HORÁRIO\n\nCaro(a) [parent_2_name],\n\nRegisto formalmente que no dia [occurrence_date] ocorreu um atraso de [delay_duration] na entrega/recolha da criança.\n\nA pontualidade é essencial para o bem-estar do menor e para a organização de ambos.\n\nAtentamente,\n\n[parent_1_name]"
        },
        {
          "id": "notificacao_divida_alimentos",
          "title": "Interpelação de Dívida",
          "description": "Carta para cobrar pensão ou despesas em atraso com prazo legal.",
          "signatories": ["parent_1_name"],
          "required_fields": [
            { "key": "parent_1_name", "type": "parent_input", "label": "Seu Nome", "placeholder": "O seu nome completo" },
            { "key": "parent_2_name", "type": "parent_input", "label": "Nome do outro Pai/Mãe", "placeholder": "Nome do destinatário" },
            { "key": "child_name", "type": "child_input", "label": "Nome da Criança", "placeholder": "Nome completo da criança" },
            { "key": "debt_value", "type": "number", "label": "Valor Total em Dívida (€)", "placeholder": "Ex: 150.00" },
            { "key": "days_deadline", "type": "number", "label": "Prazo para regularizar (Dias)", "placeholder": "Ex: 10" }
          ],
          "body": "# INTERPELAÇÃO PARA PAGAMENTO\n\nCaro(a) [parent_2_name],\n\nVerifica-se um valor em dívida de **[debt_value] €** relativo a pensão/despesas do(a) nosso(a) filho(a) **[child_name]**.\n\nSolicito a regularização no prazo de [days_deadline] dias para o IBAN habitual, sob pena de recurso aos meios legais.\n\nAtentamente,\n\n[parent_1_name]"
        },
        {
          "id": "notificacao_mudanca_morada",
          "title": "Notificação de Mudança de Morada",
          "description": "Obrigação legal de informar o outro pai/mãe sobre novo domicílio.",
          "signatories": ["parent_1_name"],
          "required_fields": [
            { "key": "parent_1_name", "type": "parent_input", "label": "Seu Nome", "placeholder": "O seu nome completo" },
            { "key": "parent_2_name", "type": "parent_input", "label": "Nome do outro Pai/Mãe", "placeholder": "Nome do destinatário" },
            { "key": "new_address", "type": "text", "label": "Nova Morada Completa", "placeholder": "Rua, n.º, andar e código postal" },
            { "key": "change_date", "type": "date", "label": "Data da Mudança" }
          ],
          "body": "# NOTIFICAÇÃO DE ALTERAÇÃO DE RESIDÊNCIA\n\nCaro(a) [parent_2_name],\n\nEm conformidade com a lei, comunico que a partir do dia [change_date], a minha residência oficial passará a ser:\n\n**[new_address]**\n\nAtentamente,\n\n[parent_1_name]"
        }
      ]
    },
    {
      "id": "misc",
      "name": "Outros e Autorizações",
      "icon": "more_horiz",
      "description": "Autorizações diversas e acordos específicos.",
      "templates": [
        {
          "id": "autorizacao_imagem",
          "title": "Autorização de Imagem",
          "description": "Acordo sobre a partilha de fotografias da criança em meios públicos.",
          "signatories": ["parent_1_name", "parent_2_name"],
          "required_fields": [
            { "key": "child_name", "type": "child_input", "label": "Nome da Criança", "placeholder": "Nome completo da criança" },
            { "key": "sharing_rule", "type": "text", "label": "Regra (Ex: Proibido / Apenas Privado)", "placeholder": "Ex: Apenas fotos de costas" },
            { "key": "parent_1_name", "type": "parent_input", "label": "Primeiro Membro", "placeholder": "Nome completo" },
            { "key": "parent_2_name", "type": "parent_input", "label": "Segundo Membro", "placeholder": "Nome completo" }
          ],
          "body": "# ACORDO DE UTILIZAÇÃO DE IMAGEM DE MENOR\n\nOs pais do(a) menor **[child_name]** acordam que a exposição da imagem do(a) mesmo(a) em redes sociais ou meios públicos deve seguir a seguinte regra: **[sharing_rule]**.\n\nQualquer exceção requer consentimento expresso de ambas as partes.\n\nAtentamente,\n\n[parent_1_name] e [parent_2_name]"
        }
      ]
    }
  ]
}
