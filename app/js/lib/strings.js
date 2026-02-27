/**
 * Centralized strings file - All user-facing Portuguese text
 * Edit this file to change any text shown in the app
 */
console.log('strings.js loaded - change 13')

export const S = {
  // ============================================
  // Common / Shared
  // ============================================
  common: {
    save: 'Guardar',
    cancel: 'Cancelar',
    close: 'Fechar',
    back: 'Voltar',
    delete: 'Eliminar',
    edit: 'Editar',
    add: 'Adicionar',
    confirm: 'Confirmar',
    send: 'Enviar',
    report: 'Relatório',
    processing: 'A processar...',
    saving: 'A guardar...',
    verifying: 'A verificar...',
    loading: 'A carregar...',
    opening: 'A abrir...',
    errorSave: 'Erro ao guardar',
    errorDelete: 'Erro ao eliminar',
    errorLoad: 'Erro ao carregar',
    errorGeneric: 'Erro',
    goToFamily: 'Ir para Família',
    connectPartner: 'Conectar outro membro',
    connectPartnerDesc: 'Para usar esta funcionalidade, primeiro precisa de conectar outro membro na página Família.',
    connectPartnerShort: 'Para usar esta funcionalidade, primeiro precisa de conectar outro mebro na página Família.',
    important: 'Importante:',
    note: 'Nota:',
    premium: 'Premium',
    allDay: 'Dia Todo',
    me: 'Eu',
    familiar: 'Familiar',
    viewAll: 'Ver todos',
    copied: 'Copiado!',
    copy: 'Copiar',
    select: 'Selecione',
    selectOption: 'Selecione...',
    allChildren: 'Todas as crianças',
    child: 'Criança',
    event: 'Evento',
    document: 'Documento',
    noRepeat: 'Sem repetição',
    daily: 'Diariamente',
    weekly: 'Semanalmente',
    biweekly: 'Quinzenalmente',
    monthly: 'Mensalmente',
  },

  // ============================================
  // Navigation
  // ============================================
  nav: {
    home: 'Início',
    family: 'Família',
    agenda: 'Agenda',
    finances: 'Finanças',
    sharing: 'Tópicos',
    minutas: 'Minutas',
    expand: 'Expandir',
    compact: 'Compactar',
  },

  // ============================================
  // Calendar
  // ============================================
  calendar: {
    days: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab'],
    months: ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'],
  },

  // ============================================
  // Encryption Info
  // ============================================
  encryption: {
    compactText: 'Dados protegidos com encriptação end-to-end',
    title: 'Dados Protegidos',
    description: 'Encriptação end-to-end. Só a sua família pode aceder a estes dados.',
    learnMore: 'Saber mais',
  },

  // ============================================
  // API Errors
  // ============================================
  api: {
    sessionExpired: 'Sessão expirada',
    serverError: 'Erro no servidor. Tente novamente.',
    emptyResponse: 'Sem resposta do servidor. Tente novamente.',
    parseError: 'Erro ao processar resposta.',
    networkError: 'Erro de ligação. Verifique a sua internet.',
    networkErrorShort: 'Erro de ligação.',
    errorLoadNotes: 'Erro ao carregar notas',
    errorDownloadFile: 'Erro ao descarregar ficheiro',
  },

  // ============================================
  // App (coming soon)
  // ============================================
  app: {
    comingSoon: 'Esta funcionalidade está em desenvolvimento.',
  },

  // ============================================
  // Login
  // ============================================
  login: {
    tagline: 'Co-parentalidade simplificada',
    iosAndroid: 'Apps iOS e Android',
    comingSoon: '(em breve)',
    welcome: 'Bem-vindo',
    enterOrCreate: 'Entre ou crie a sua conta',
    email: 'Email',
    emailPlaceholder: 'o.seu@email.com',
    continue: 'Continuar',
    verifyEmail: 'Verificar email',
    otpSent: 'Enviamos um código de 6 digitos para',
    useOtherEmail: 'Usar outro email',
    errorSendCode: 'Erro ao enviar código',
    invalidCode: 'Código invalido',

    // Family choice
    howToStart: 'Como pretende comecar?',
    chooseOption: 'Escolha uma opção para continuar',
    createFamily: 'Criar uma nova família',
    createFamilyDesc: 'Vou convidar outro membro para se juntar à família depois',
    joinFamily: 'Juntar-me a uma familia',
    joinFamilyDesc: 'Tenho o código e PIN do outro membro da família',
    enterPartnerCode: 'Introduza o código que o outro membro lhe forneceu:',
    codePlaceholder: 'Código',
    joinNote: 'Depois de ligar, vai precisar de introduzir o PIN de 6 dígitos da família. Peça-o ao seu parceiro.',
    choiceFooter: 'Esta escolha pode ser alterada mais tarde nas definições.',
    emptyCode: 'Introduza o código do outro membro',
    invalidPartnerCode: 'Código invalido',

    // PIN screens
    createPin: 'Criar PIN da Familia',
    createPinDesc: 'Escolha um PIN de 6 dígitos. Este PIN será partilhado com outros membros da família.',
    createPinTip: 'O PIN é usado para proteger os dados da família. Partilhe-o apenas com outros membros desta família.',
    confirmPin: 'Confirmar PIN',
    confirmPinDesc: 'Introduza o PIN novamente para confirmar',
    confirmPinTip: 'Guarde este PIN em seguranca. Será necessário para aceder aos dados da familia.',
    enterPin: 'PIN da Familia',
    enterPinDesc: 'Introduza o PIN da sua familia',
    enterPinTip: 'Se não sabe o PIN, pergunte ao outro membro da família.',
    pinMismatch: 'Os PINs não coincidem. Tente novamente.',
    pinIncorrect: 'PIN incorreto',
    errorSavePin: 'Erro ao guardar PIN. Tente novamente.',
    errorVerifyPin: 'Erro ao verificar PIN. Tente novamente.',
  },

  // ============================================
  // PIN Unlock
  // ============================================
  pinUnlock: {
    title: 'PIN da Familia',
    subtitle: 'Introduza o PIN de 6 dígitos para desbloquear',
    joinedFamily: 'Juntou-se a uma familia?',
    joinedFamilyDesc: 'Peça o PIN ao seu parceiro. O PIN é usado para desencriptar os dados partilhados da família.',
    useOtherAccount: 'Usar outra conta',
    unlocked: 'Desbloqueado',
    pinIncorrect: 'PIN incorreto',
    accountLocked: 'Conta bloqueada temporariamente.',
    tooManyAttempts: 'Demasiadas tentativas. Por favor, inicie sessão novamente.',
    syncError: 'Erro de sincronização. Por favor, inicie sessão novamente.',
    verifyError: 'Erro ao verificar PIN',
    whyPin: 'Porque é necessário o PIN?',
    whyPinDesc: 'Os dados da família estão protegidos com encriptação end-to-end. O PIN é usado para gerar a chave de encriptação - sem ele, os dados não podem ser lidos.',
  },

  // ============================================
  // Dashboard
  // ============================================
  dashboard: {
    greeting: (period, name) => `${period}, ${name}`,
    goodMorning: 'Bom dia',
    goodAfternoon: 'Boa tarde',
    goodEvening: 'Boa noite',
    welcomeTo: 'Bem-vindo/a ao Elios',

    // Custody
    custodyToday: 'Guarda Hoje',
    noCustody: 'Sem guarda definida',
    endsToday: (time) => `Termina hoje às ${time}`,
    endsTomorrow: (time) => `Termina amanha às ${time}`,
    endsOn: (date, time) => `Termina ${date} às ${time}`,

    // Balance
    balance: 'Balanço',

    // Quick actions
    quickAgenda: 'Agenda',
    quickFinances: 'Finanças',
    quickSharing: 'Partilha',
    quickMinutas: 'Minutas',

    // Sections
    nextEvent: 'Próximo Evento',
    noNextEvent: 'Sem próximo evento',
    noEvents: 'Sem eventos agendados',
    emergencyContacts: 'Contactos de Emergência',
    children: 'Crianças',
    minutasGenerated: 'Minutas Geradas',
    addEmergencyContacts: 'Adicione contactos importantes',
    contactCount: (count) => `${count} contacto${count !== 1 ? 's' : ''} guardado${count !== 1 ? 's' : ''}`,

    // Pending shares
    pendingShares: (count) => `${count} documento${count !== 1 ? 's' : ''} por rever`,
    tapToView: 'Toque para ver na Partilha',

    // Premium
    premiumTitle: 'Elios Premium Familia',
    premiumSubtitle: 'Uma subscrição para toda a família',

    // Family connection
    connectFamily: 'Ligar Familia',
    connectFamilyDesc: 'Insira o codigo do outro Membro.',
    yourCode: 'O seu codigo',
    sharePinTip: 'Partilhe também o PIN de 6 digitos com o seu parceiro.',
    howItWorks: 'Como funciona?',
    shareCode: 'Partilhar o código',
    linkPartner: 'Ligar-se ao outro membro da família',
    step1Title: 'Partilhe o código',
    step1Desc: 'Envie o seu código ao outro membro de forma segura',
    step2Title: 'Insira o código recebido',
    step2Desc: 'Ou peça ao outro membro da família para inserir o seu.',
    step3Title: 'Partilhem o PIN',
    step3Desc: 'Ambos usam o mesmo PIN de 6 digitos para encriptar os dados',
    allEncrypted: 'Todos os dados ficam encriptados end-to-end.',
    emptyPartnerCode: 'Introduza o código do parceiro',
    invalidPartnerCode: 'Código inválido',
    errorLinkPartner: 'Erro ao ligar parceiro',

    // Child detail
    identification: 'Identificação',
    health: 'Saúde',
    familyDoctor: 'Médico de Familia',
    healthNotes: 'Notas de Saúde',
    citizenCard: 'Cartão Cidadão',
    nif: 'NIF',
    snsNumber: 'N Utente SNS',
    niss: 'NISS',
    birthDate: 'Data de Nascimento',
    bloodType: 'Tipo Sanguíneo',
    weight: 'Peso',
    height: 'Altura',
    doctorName: 'Nome',
    healthCenter: 'Centro de Saúde',
    phone: 'Telefone',
    notes: 'Notas',

    // Child edit/add
    editChild: 'Editar Criança',
    addChild: 'Adicionar Criança',
    requiredData: 'Dados Obrigatórios',
    additionalId: 'Identificação Adicional',
    healthBiometrics: 'Saúde & Biometria',

    // Field labels & placeholders
    fullName: 'Nome completo',
    fullNameExample: 'Ex: Martim Silva Teixeira',
    birthDateLabel: 'Data de nascimento',
    ccLabel: 'Cartão de Cidadão',
    ccExample: 'Ex: 12345678',
    nifLabel: 'NIF',
    nifExample: 'Ex: 254123456',
    snsLabel: 'N Utente SNS',
    snsExample: 'Ex: 123456789',
    nissLabel: 'NISS (Seg. Social)',
    nissExample: 'Ex: 12345678901',
    doctorNameLabel: 'Nome do Médico',
    doctorNameExample: 'Ex: Dr. João Silva',
    healthCenterLabel: 'Centro de Saúde',
    healthCenterExample: 'Ex: USF Cascais',
    phoneLabel: 'Telefone',
    phoneExample: 'Ex: 214123456',
    doctorNotesLabel: 'Notas do médico',
    doctorNotesPlaceholder: 'Informações adicionais...',
    healthNotesPlaceholder: 'Alergias, medicação, informações importantes...',
    selectBloodType: 'Selecione',

    // Profile setup
    setupProfile: 'Configure o seu Perfil',
    welcomeFamily: 'Bem-vindo a Família!',
    setupSubtitleNew: 'Introduza os seus dados para a nova família',
    setupSubtitle: 'Dados obrigatórios para utilizar a app',
    setupExplanation: 'Estes dados serão utilizados para preencher automaticamente as Minutas e documentos legais, garantindo precisão e poupando-lhe tempo.',
    setupExplanationJoin: 'Ao juntar-se a uma nova familia, os seus dados pessoais precisam de ser introduzidos novamente. Isto garante que ficam protegidos com a encriptação da nova familia.',
    fullNameProfile: 'Nome Completo',
    fullNameProfilePlaceholder: 'O seu nome completo',
    ccProfile: 'Cartão de Cidadão',
    ccProfilePlaceholder: 'Numero do CC',
    addressLabel: 'Morada',
    addressPlaceholder: 'A sua morada',
    nifProfilePlaceholder: 'Número de contribuinte',
    ibanLabel: 'IBAN',
    ibanPlaceholder: 'PT50 0000 0000 0000 0000 0000 0',
    grauParentesco: 'Grau de Parentesco',
    grauParentescoRequired: 'Por favor, selecione o Grau de Parentesco.',
    saveAndContinue: 'Guardar e Continuar',

    // Minuta status
    minutaSignatureNeeded: 'Assinatura Necessária',
    minutaAwaiting2nd: 'Aguarda 2a Assinatura',
    minutaPendingSignature: 'Pendente Assinatura',
    minutaVerified: 'Verificado',

    // Validations
    ccLength: 'O Cartão de Cidadão deve ter exatamente 8 digitos.',
    nifLength: 'O NIF deve ter exatamente 9 digitos.',
    snsLength: 'O Número de Utente SNS deve ter exatamente 9 digitos.',
    nissLength: 'O NISS deve ter exatamente 11 digitos.',
    phoneLength: 'O Telefone do médico deve ter exatamente 9 digitos.',
    nameAndCCRequired: 'Nome e Cartão de Cidadão sao obrigat´rios',
    profileFieldsRequired: 'Por favor, preencha o Nome Completo e o Cartão de Cidadão.',
    errorSaveChild: 'Erro ao guardar crianca',

    // Event detail
    responsible: 'Responsável',
    date: 'Data',
    transitionNotes: 'Notas de transição',
    viewAgenda: 'Ver Agenda',

    // CODIGO label
    codigoPlaceholder: 'CÓDIGO',
  },

  // ============================================
  // Family Page
  // ============================================
  family: {
    // Section titles
    personalData: 'Dados Pessoais',
    partner: 'Parceiro',
    noPartnerYet: 'Ainda não tem parceiro ligado',
    yourShareCode: 'O seu código de partilha:',
    havePartnerCode: 'Tem o código do seu parceiro?',
    codePlaceholder: 'Código',
    link: 'Ligar',

    // Welcome
    welcomeElios: 'Bem-vindo ao Elios!',
    welcomeEliosDesc: 'Por favor, preencha os seus dados pessoais para continuar.',

    // Children
    noChildren: 'Sem crianças',
    noChildrenDesc: 'Adicione as crianças da sua família',

    // Emergency contacts
    noEmergencyContacts: 'Sem contactos de emergência',
    contactNameLabel: 'Nome',
    contactNamePlaceholder: 'Ex: Avó Maria',
    contactPhoneLabel: 'Telefone',
    contactPhonePlaceholder: 'Ex: 912345678',
    contactRelationLabel: 'Relação',
    contactRelationPlaceholder: 'Ex: Avó materna, Pediatra, Vizinho',
    contactNotesLabel: 'Notas',
    contactNotesPlaceholder: 'Informações adicionais...',
    contact: 'Contacto',

    // Confirm dialogs
    confirmDeleteMsg: (name) => `Tem a certeza que deseja eliminar "${name}"?`,

    // Premium
    unlockPremium: 'Desbloquear com Elios Premium Família',

    // Validation
    nameAndPhoneRequired: 'Nome e Telefone são obrigatórios',
    phoneLengthContact: 'O Telefone deve ter exatamente 9 dígitos.',
    editContact: 'Editar Contacto',
    addContact: 'Adicionar Contacto',
    errorDeleteContact: 'Erro ao eliminar contacto',
  },

  // ============================================
  // Agenda
  // ============================================
  agenda: {
    // Event types
    typeCustodia: 'Responsável',
    typeFerias: 'Férias',
    typeSaude: 'Saúde / Médicos',
    typeEscola: 'Educação / Escola',
    typeExtra: 'Atividades Extra',

    // Form
    newEvent: 'Novo Evento',
    responsibleLabel: 'Responsável *',
    typeLabel: 'Tipo *',
    titleLabel: 'Título',
    titlePlaceholder: 'Ex: Consulta pediatra (opcional)',
    startLabel: 'Início *',
    endLabel: 'Fim',
    repeatLabel: 'Repetição',
    notesLabel: 'Notas',
    notesPlaceholder: 'Informações adicionais...',

    // Errors
    fillRequired: 'Preencha o responsável, tipo e data de inicio',
    errorCreateEvent: 'Erro ao criar evento',
    errorDeleteDay: 'Erro ao eliminar dia',
    errorDelete: 'Erro ao eliminar',

    // Delete dialog
    deleteEvent: 'Apagar Evento',
    confirmDelete: 'Tem a certeza que deseja apagar este evento?',
    pastDaysWarning: 'Este evento tem dias que já passaram. So pode apagar os dias futuros.',
    multiDayWarning: 'Este evento tem multiplos dias...O que pretende apagar?',
    deleteThisDay: (date) => `Apagar apenas ${date}`,
    deleteFromToday: 'Apagar de hoje em diante',
    deleteAll: 'Apagar evento completo',

    // Swap
    swapRequest: 'Solicitar Troca',
    swapLimitTitle: 'Limite de Trocas Atingido',
    swapLimitMsg: (max) => `Ja utilizou as ${max} trocas gratuitas. Subscreva o Elios Premium Familia para trocas ilimitadas.`,
    viewPremium: 'Ver Elios Premium Familia',
    swapWith: 'Trocar com *',
    newStart: 'Novo Início *',
    newEnd: 'Novo Fim *',
    reason: 'Motivo *',
    reasonPlaceholder: 'Explique o motivo da troca...',
    originalPeriod: 'Período Original',
    originalPeriodNote: 'O período de troca deve estar contido no horário original.',
    swapPermanent: 'Esta troca será registada permanentemente no log da familia.',
    fillAllRequired: 'Preencha todos os campos obrigatórios',
    reasonRequired: 'O motivo e obrigatório',
    swapOutOfRange: 'O período de troca deve estar contido no horário original',
    startBeforeEnd: 'A data de início deve ser anterior a data de fim',

    // Event detail
    swap: 'Trocar',
    cancelSwap: 'Cancelar Troca',

    // Handover notes
    handoverNotes: 'Handover Notes',
    reviewingNotes: 'A rever notas...',
    noHandoverNotes: 'Sem notas',
    writeNote: 'Escreva uma nota...',
    registerNote: 'Registar Nota',
    writeNoteFirst: 'Escreva uma nota antes de registar',
    errorRegisterNote: 'Erro ao registar nota',
  },

  // ============================================
  // Finances
  // ============================================
  financas: {
    // Form
    newExpense: 'Nova Despesa',
    newSettlement: 'Nova Liquidação',
    expenseDetail: 'Detalhes da Despesa',

    // Labels
    descriptionLabel: 'Descrição *',
    descriptionPlaceholder: 'Ex: Material escolar',
    amountLabel: 'Valor *',
    dateLabel: 'Data *',
    childLabel: 'Criança',
    categoryLabel: 'Categoria',
    divisionLabel: 'Divisao da despesa',
    divisionMe: (pct) => `Eu: ${pct}%`,
    divisionPartner: (pct) => `Parceiro: ${pct}%`,
    divisionHint: 'A sua parte da despesa. Mova para ajustar a divisão.',
    receiptLabel: 'Comprovativo',
    receiptHint: 'Imagem ou PDF até 5MB',
    settlementNotesLabel: 'Notas (opcional)',
    settlementNotesPlaceholder: 'Ex: Transferência bancária',
    register: 'Registar',

    // Categories
    catSchool: 'Escola',
    catHealth: 'Saúde',
    catFood: 'Alimentação',
    catClothing: 'Roupa',
    catActivities: 'Atividades',
    catOther: 'Outro',

    // Balance
    toReceive: 'A receber',
    toPay: 'A pagar',
    balanced: 'Equilibrado',
    owesYou: 'deve-lhe',
    youOwe: 'Deve a',
    settled: 'Contas em dia!',
    settleHint: 'Registe um pagamento para liquidar o saldo.',

    // Tabs
    expenses: 'Despesas',
    settlements: 'Liquidacoes',

    // Empty states
    noExpenses: 'Sem despesas',
    noExpensesMonth: 'Nenhuma despesa registada neste mês',
    noExpensesIn: (month) => `Sem despesas em ${month}`,
    expensesThisMonth: (count) => `${count} despesa${count > 1 ? 's' : ''} este mês`,
    noSettlements: 'Sem liquidações',
    noSettlementsMsg: 'Nenhuma liquidação registada',
    addSettlement: 'Adicionar Liquidação',

    // Detail labels
    category: 'Categoria',
    paidBy: 'Pago por',
    date: 'Data',
    childField: 'Criança',
    division: 'Divisão',
    viewReceipt: 'Ver Comprovativo',
    deleteExpense: 'Eliminar Despesa',

    // Settle
    settleBalance: 'Liquidar Saldo',
    registerWhenReceived: (partner, amount) => `${partner} deve-lhe ${amount}. Registe quando receber.`,
    registerPayment: (partner, amount) => `Deve a ${partner} ${amount}. Registe o pagamento.`,

    // Report
    byCategory: 'Por Categoria',
    byChild: 'Por Criança',
    byMember: 'Por Membro',
    notSpecified: 'Não especificado',
    total: 'Total',
    settlementValueShort: 'Valor Liq.',
    noDataForMonth: 'Sem dados para este mês',
    previousMonthReportsPremium: (title) => `Relatórios de meses anteriores requerem subscrição ${title}.`,
    viewPremiumTitle: (title) => `Ver ${title}`,
    sendByEmail: 'Enviar por Email',
    emailSent: 'Email enviado',
    errorSendEmail: 'Erro ao enviar email',
    confirmDeleteExpense: 'Tem a certeza que deseja eliminar esta despesa?',

    // Errors
    fillRequired: 'Preencha todos os campos obrigatórios',
    fillAll: 'Preencha todos os campos',
    partnerNotFound: 'Membro não encontrado',
    receiptLimit: 'Limite de comprovativos atingido (5). Subscreva Premium para uploads ilimitados.',
    errorSaveExpense: 'Erro ao guardar despesa',
    errorSettlement: 'Erro ao registar liquidação',
  },

  // ============================================
  // Partilha (Tópicos de Discussão)
  // ============================================
  partilha: {
    // Form
    newTopic: 'Novo Tópico',
    createTopic: 'Criar Tópico',
    categoryLabel: 'Categoria',
    subcategoryLabel: 'Subcategoria',
    titleLabel: 'Título do Tópico',
    titlePlaceholder: 'Título (ex: Email da Escola)',
    messageLabel: 'Primeira Mensagem',
    messagePlaceholder: 'Escreva a primeira mensagem...',
    contentLabel: 'Conteúdo',
    contentPlaceholder: 'Escreva aqui...',
    attachmentLabel: 'Anexo (Opcional)',
    attachmentHint: 'Imagem ou PDF até 5MB',
    linkLabel: 'URL do Link',
    linkPlaceholder: 'https://...',
    selectCategoryHint: 'Selecione uma categoria e subcategoria para continuar.',

    // Info
    encryptedVerifiable: 'Tópicos Encriptados e Verificáveis',
    encryptedVerifiableDesc: 'Todo o conteúdo é encriptado end-to-end. Cada tópico recebe um código de verificação único.',
    freeLimit: 'Limite Gratuito: 5 tópicos/mês, 5 comentários/tópico, 3 ficheiros/tópico',
    usageCount: (used, limit) => `${used}/${limit} tópicos este mês`,
    limitReached: 'Limite atingido',
    remaining: (n) => `Restam ${n}`,
    limitMsg: (limit) => `Atingiu o limite de ${limit} tópicos mensais. Gerir Conta para tópicos ilimitados.`,
    limitCommentsMsg: 'Atingiu o limite de comentários neste tópico. Gerir Conta para comentários ilimitados.',
    limitFilesMsg: 'Atingiu o limite de ficheiros neste tópico. Gerir Conta para ficheiros ilimitados.',
    needPartner: 'É necessário associar um parceiro nas definições de família para criar tópicos.',

    // Tabs
    toJoin: 'A Aderir',
    active: 'Ativos',
    concluded: 'Conclu\u00eddos',
    all: 'Todos',
    viewMonth: 'Ver Mês',
    allMonths: 'Todos os Meses',

    // Topic list
    join: 'Aderir',
    joined: 'Aderido',
    comments: (count) => `${count} comentário${count !== 1 ? 's' : ''}`,
    unread: (count) => `${count} não lido${count !== 1 ? 's' : ''}`,
    conclude: 'Concluir T\u00f3pico',
    concludedLabel: 'Conclu\u00eddo',
    sent: 'Enviado',
    pending: 'Pendente',
    noTopics: 'Sem tópicos',
    noTopicsDesc: 'Crie um tópico para partilhar informação com o seu parceiro.',

    // Topic detail
    topicDetail: 'Tópico',
    backToTopics: 'Voltar aos Tópicos',
    joinToComment: 'Aderir ao tópico para comentar e partilhar ficheiros.',
    joinButton: 'Aderir ao Tópico',
    writeComment: 'Escrever comentário...',
    addComment: 'Enviar',
    attachFile: 'Anexar',
    deleteTopic: 'Apagar Tópico',
    deleteOnlyUnjoined: 'Só pode apagar porque o parceiro ainda não aderiu.',
    viewAttachment: 'Ver Anexo',
    viewPdf: 'Ver PDF',
    openLink: 'Abrir Link',
    tapToOpen: 'Toque para abrir',
    from: 'De',
    fromMe: 'Mim',
    you: 'Eu',
    commentsCount: (used, max) => `${used}/${max} comentários`,
    filesCount: (used, max) => `${used}/${max} ficheiros`,

    // Conclude
    concludeConfirmTitle: 'Concluir T\u00f3pico?',
    concludeConfirmMsg: 'Ao concluir, este t\u00f3pico ser\u00e1 selado permanentemente como registo verific\u00e1vel. N\u00e3o ser\u00e1 poss\u00edvel adicionar mais coment\u00e1rios.',
    concludeLimit: 'Atingiu o limite de 1 conclus\u00e3o por m\u00eas. Gerir Conta para conclus\u00f5es ilimitadas.',
    concludedAt: (date) => `Conclu\u00eddo em ${date}`,
    concludedBy: (name) => `Conclu\u00eddo por ${name}`,

    // Verification
    verifiableDocument: 'T\u00f3pico Verific\u00e1vel',
    verificationCode: 'C\u00f3digo de Verifica\u00e7\u00e3o:',
    sha256: 'SHA-256:',
    verifyAt: 'Verifique em elios.pt/verificar',

    // Active topic info card
    verifyInfoTitle: 'T\u00f3pico Verific\u00e1vel',
    verifyInfoDesc: 'Quando a discuss\u00e3o estiver terminada, conclua o t\u00f3pico para o selar como registo permanente. A conclus\u00e3o gera um c\u00f3digo de verifica\u00e7\u00e3o e um hash SHA-256 que provam que o conte\u00fado n\u00e3o foi alterado.',
    verifyInfoNote: 'T\u00f3picos conclu\u00eddos n\u00e3o podem ser editados.',

    // Concluded topic actions
    printTopic: 'Imprimir',
    savePdf: 'Guardar PDF',
    savePdfPremium: 'Guardar PDF permanente nos nossos servidores.',
    savePdfPremiumRequired: 'Funcionalidade Premium. Pode imprimir agora e guardar o PDF mais tarde quando ativar o Premium.',
    pdfSaved: 'PDF guardado com sucesso',
    errorSavePdf: 'Erro ao guardar PDF',

    // Concluded detail
    topicConcluded: 'T\u00f3pico Conclu\u00eddo',
    topicConcludedDesc: 'O conte\u00fado est\u00e1 selado e n\u00e3o pode ser alterado.',
    concludedSystemMsg: (name, date) => `${name} concluiu o t\u00f3pico \u00b7 ${date}`,

    // Report
    details: 'Detalhes',
    premiumFeature: 'Funcionalidade Premium',
    premiumReportDesc: 'Atualize para Premium para aceder a relatórios de meses anteriores.',
    subscribePremium: 'Gerir Conta',
    noDataForMonth: 'Sem dados para este mês',
    member: 'Membro',
    topicsCreated: 'Tópicos Criados',
    commentsSent: 'Comentários Enviados',
    filesShared: 'Ficheiros Partilhados',
    total: 'Total',
    sendByEmail: (label) => `${label} por Email`,
    emailSent: 'Email enviado',
    confirmDeleteMsg: 'Esta ação é irreversível e removerá o tópico e todos os comentários.',

    // Errors
    onlyImageOrPdf: 'Apenas ficheiros de imagem ou PDF são permitidos.',
    errorTopic: 'Erro ao criar tópico',
    errorComment: 'Erro ao enviar comentário',
    errorJoin: 'Erro ao aderir ao tópico',
    errorConclude: 'Erro ao concluir t\u00f3pico',
    limitReachedTitle: 'Limite Atingido',
    validUrl: 'URL válido',
    invalidUrl: 'URL inválido. Introduza um link válido.',
  },

  // ============================================
  // Minutas
  // ============================================
  minutas: {
    // Status labels
    signatureNeeded: 'Assinatura Necessaria',
    awaiting2nd: 'Aguarda 2a Assinatura',
    pendingSignature: 'Pendente Assinatura',
    verified: 'Verificado',

    // Signing instructions modal
    signingInstructions: 'Instruções de Assinatura',
    pdfGenerated: 'PDF Gerado com Sucesso',
    pdfGeneratedDesc: 'Siga as instruções abaixo para assinar o documento.',
    nextSteps: 'Próximos Passos',

    // Digital signing
    signDigitally: 'Assinar digitalmente:',
    download: 'Download',
    downloadDesc: 'Descarregue o PDF gerado para o seu dispositivo.',
    sign: 'Assinar',
    signDesc: 'Aceda ao portal oficial',
    signDescSuffix: 'ou use a aplicação movel.',
    uploadPortal: 'Upload no Portal',
    uploadPortalDesc: 'Carregue o PDF no portal e valide com o PIN da CMD e o código SMS/OTP.',
    downloadSigned: 'Download Assinado',
    downloadSignedDesc: 'O portal devolve o ficheiro assinado (com sufixo _signed.pdf).',
    uploadElios: 'Upload na Elios',
    uploadEliosDesc: 'Volte a Elios, clique na minuta gerada e faça upload do ficheiro assinado.',

    // Manual signing
    signManually: 'Assinar manualmente:',
    print: 'Imprimir',
    printDesc: 'Descarregue e imprima o PDF tal e qual o recebeu.',
    scanUpload: 'Digitalizar e Upload',
    scanUploadDesc: 'Digitalize o documento e faça upload na Elios.',

    // Signing status
    yourTurnToSign: 'É a sua vez de assinar',
    firstSignerSigned: (name) => `${name} ja assinou este documento. Agora é a sua vez de adicionar a sua assinatura.`,
    downloadSignedPdf: 'Download PDF Assinado',
    uploadSignedFile: 'Upload Ficheiro Assinado',
    addYourSignature: 'Adicione a sua assinatura digital ou manual',
    uploadBothSignatures: 'Faça upload do documento com ambas as assinaturas',
    awaitingPartner: 'Ja assinou este documento. Aguarde que o outro signatário adicione a sua assinatura.',
    downloadOriginalPdf: 'Download PDF Original',
    signViaGov: 'Assine digitalmente via Autenticação.gov ou manualmente',
    uploadSignedDoc: 'Faça upload do ficheiro assinado',
    afterSignNote: 'Nota: Após a sua assinatura, o outro signatário também precisará de assinar.',
    awaitingSignatories: 'Este documento aguarda a assinatura dos signatários designados.',
    documentVerified: 'Este documento foi assinado e verificado com sucesso.',
    documentVerifiedNoSign: 'Este documento foi verificado com sucesso.',

    // History
    documentHistory: 'Histórico do Documento',
    created: 'Criado',
    firstSignature: '1a Assinatura',
    signed: 'Assinado',
    secondSignature: '2a Assinatura',

    // Verification
    digitalCertification: 'Certificacao Digital',
    certificationDesc: 'Utilize estes dados para comprovar a autenticidade do documento.',
    verificationCode: 'Código de Verificação',
    documentHash: 'Hash do Documento (SHA-256)',
    verifyAt: 'Verifique em elios.pt/verificar',

    // Actions
    downloadPdf: 'Download PDF',
    viewDocument: 'Ver Documento',
    printDocument: 'Imprimir Documento',
    deleteDocument: 'Eliminar Documento',

    // Errors
    freeLimit: (used, limit) => `Ja utilizou os seus ${used}/${limit} documentos gratuitos. Subscreva o Elios Premium Familia para geração ilimitada.`,
    noTemplateContent: 'Este modelo não tem conteúdo definido.',
    fillAllFields: (fields) => `Por favor preencha todos os campos: ${fields}`,
    confirmDeleteMinuta: 'Tem a certeza que deseja eliminar esta minuta?',
    errorDownload: 'Erro ao descarregar',
    errorDelete: 'Erro ao eliminar',
    errorSave: 'Erro ao guardar documento',
    errorView: 'Erro ao abrir documento',
    errorPrint: 'Erro ao imprimir',
  },

  // ============================================
  // Premium
  // ============================================
  premium: {
    title: 'Elios Premium Familia',
    subtitle: 'Uma subscrição para toda a familia',
    manageSubscription: 'Gerir Subscrição',
    congratulations: 'Parabéns! O Elios Premium Familia está agora ativo para toda a sua familia.',
    paymentCancelled: 'Pagamento cancelado. Pode tentar novamente quando quiser.',

    // Features list
    unlimitedShares: 'Tópicos ilimitados',
    parentalAgreement: 'Acordo Parental',
    comingSoon: 'Em breve',
    unlimitedMinutas: 'Minutas e relatórios ilimitados',
    healthVault: 'Cofre de Saude completo',
    bothBenefit: 'Ambos os membros beneficiam',

    // Feature cards
    docsShares: 'Tópicos & Discussões',
    unlimitedSharesMonth: 'Tópicos ilimitados por mês',
    fullHistoryReports: 'Relatorios históricos completos',
    emailReports: 'Envio de relatórios por email',
    legalVerification: 'Códigos de verificação legal',
    unlimitedComments: 'Comentários ilimitados por tópico',
    unlimitedTopicFiles: 'Ficheiros ilimitados por tópico',

    familyFinances: 'Finanças Familiares',
    unlimitedFinHistory: 'Histórico financeiro ilimitado',
    previousMonthReports: 'Relatórios de meses anteriores',
    expenseExport: 'Exportação de despesas',
    unlimitedReceipts: 'Comprovativos ilimitados',

    healthVaultTitle: 'Cofre de Saúde',
    bloodTypeAllergies: 'Tipo de sangue e alergias',
    childWeightHeight: 'Peso e altura da criança',
    detailedMedicalNotes: 'Notas medicas detalhadas',
    vaccinationHistory: 'Histórico de vacinacao',

    agendaStats: 'Agenda & Estatísticas',
    fullCustodyStats: 'Estatísticas de guarda completas',
    unlimitedEventHistory: 'Histórico de eventos ilimitado',
    complianceReports: 'Relatórios de cumprimento',
    courtExport: 'Exportação para tribunal',

    legalMinutas: 'Minutas Legais',
    legalTemplates: 'Templates de documentos legais',
    autoGeneration: 'Geração automática com dados',
    unlimitedDownload: 'Download e impressão ilimitados',

    collaborativeFilling: 'Preenchimento colaborativo a dois',
    jointNegotiation: 'Negociação de decisões conjuntas',
    autoDocGeneration: 'Geração automática do documento',
    certificateUpload: 'Upload de certidoes',

    // Comparison
    freeVsPremium: 'Gratuito vs Premium',
    free: 'Gratuito',
    premiumLabel: 'Premium',
    monthlyShares: 'Tópicos mensais',
    currentMonthReport: 'Relatorio mês atual',
    previousReports: 'Relatorios anteriores',
    emailSend: 'Envio por email',
    childHealthData: 'Dados saúde criança',
    custodyStats: 'Estatísticas de guarda',
    receipts: 'Comprovativos',
    legalMinutasCompare: 'Minutas legais',
    e2eEncryption: 'Encriptação E2E',

    // Pricing
    choosePlan: 'Escolha o seu plano',
    oneSub: 'Uma unica subscrição para ambos os membros da familia',
    monthlyPlan: 'Mensal',
    annualPlan: 'Anual',
    save: (pct) => `POUPE ${pct}%`,
    bestValue: 'Melhor valor para a familia',
    freeTrial: '14 dias grátis para experimentar',
    perMonth: '/mes',
    billedAnnually: (price) => `Faturado ${price}/ano após o período gratuito`,
    yearlySavings: (amount) => `Poupa ${amount}/ano`,
    maxFlexibility: 'Flexibilidade maxima',
    startFreeTrial: 'Começar 14 Dias Grátis',
    subscribeNow: 'Subscrever Agora',

    // Trust
    securePayment: 'Pagamento Seguro',
    cancelAnytime: 'Cancele Quando Quiser',
    paymentMethods: 'Métodos de Pagamento',
    creditCard: 'Cartão de Crédito',
    directDebit: 'Débito Direto',
    acceptedPayments: 'Métodos de pagamento aceites',

    // Hero
    monthsOfReports: 'Meses de Relatórios',
    everythingYouNeed: 'Tudo o que precisa',
    heroDesc: (premium) => `Desbloqueie todo o potencial do Elios com o ${premium}. Uma única subscrição para ambos os membros da família.`,

    // FAQ
    faq: 'Perguntas Frequentes',
    faqCancelQ: 'Posso cancelar a qualquer momento?',
    faqCancelA: 'Sim! Pode cancelar a subscrição a qualquer momento. Continuará a ter acesso até ao fim do período faturado.',
    faqSecurityQ: 'Os meus dados estão seguros?',
    faqSecurityA: 'Sim. Todos os dados são encriptados end-to-end. Nem a Elios consegue aceder aos seus dados pessoais.',
    faqCancelDataQ: 'O que acontece se cancelar?',
    faqCancelDataA: 'Os seus dados não são eliminados. Mantém acesso às funcionalidades gratuitas e pode reativar o Premium quando quiser.',
    faqSharedQ: 'A subscrição é partilhada?',
    faqSharedA: 'Sim! Uma única subscrição cobre ambos os membros da família. Não precisa de pagar duas vezes.',

    // Legal
    legalFooter: 'Ao subscrever, concorda com os',
    termsOfUse: 'Termos de Utilização',
    privacy: 'Política de Privacidade',

    // Errors
    errorPayment: 'Erro ao iniciar pagamento',
    errorPortal: 'Erro ao abrir portal',
  },

  // ============================================
  // Settings (Definicoes)
  // ============================================
  settings: {
    title: 'Definições',

    // Sections
    account: 'Conta',
    emailNotifications: 'Notificações por Email',
    session: 'Sessão',
    dangerZone: 'Zona de Perigo',

    // Account
    emailLabel: 'Email',

    // Notification labels
    expensesNotif: 'Despesas',
    expensesNotifDesc: 'Novas despesas da família',
    sharesNotif: 'Partilhas',
    sharesNotifDesc: 'Novos documentos partilhados',
    agendaNotif: 'Agenda',
    agendaNotifDesc: 'Alterações na agenda',
    minutasNotif: 'Minutas',
    minutasNotifDesc: 'Assinaturas e documentos',
    savePreferences: 'Guardar Preferências',

    // Session
    logout: 'Terminar Sessão',
    logoutDesc: 'Sair deste browser',
    confirmLogout: 'Tem a certeza que deseja terminar sessão?',

    // Support
    support: 'Suporte',
    contactSupport: 'Contactar Suporte',
    contactSupportDesc: 'Enviar email para a equipa Elios',

    // Danger zone
    deleteAccount: 'Eliminar Conta',
    deleteAccountDesc: 'Eliminar permanentemente todos os dados',
    accountDeleted: 'Conta eliminada com sucesso.',
    errorDeleteAccount: 'Erro ao eliminar conta',

    // Delete account flow
    deleteWarningTitle: 'Atenção: Leia com atenção antes de continuar',
    deleteIntro: 'A Elios é uma plataforma concebida para proteger os interesses legais de famílias em situações de co-parentalidade. Antes de eliminar a sua conta, é importante que compreenda as implicações desta ação.',
    whatHappensTitle: 'O que acontece quando elimina a sua conta?',
    whatHappens1: 'Perde imediatamente o acesso à aplicação e a todos os dados da família.',
    whatHappens2: 'Deixa de poder visualizar documentos partilhados, registos financeiros, agenda e minutas.',
    whatHappens3: 'A sua ligação à família é removida e não poderá ser restaurada.',
    whatHappens4: 'Quaisquer documentos ou minutas que tenha assinado digitalmente permanecem válidos.',
    dataRetentionTitle: 'Retenção de Dados para Proteção Legal',
    dataRetentionIntro: 'Para garantir a integridade legal e proteger todos os membros da família, a Elios mantém um registo histórico dos dados partilhados durante um período de retenção legal.',
    dataRetentionPeriod: 'Período de Retenção: 5 anos (60 meses)',
    dataRetentionExplanation: 'Durante este período, os outros membros da família continuarão a ter acesso a:',
    dataRetention1: 'Todos os documentos e informações que partilhou',
    dataRetention2: 'Registos de despesas e transações financeiras',
    dataRetention3: 'Histórico de eventos e agenda partilhada',
    dataRetention4: 'Minutas e documentos legais assinados',
    dataRetention5: 'Códigos de verificação e provas de autenticidade',
    whyRetentionTitle: 'Porquê este período de retenção?',
    whyRetentionLegal: 'Proteção Legal',
    whyRetentionLegalDesc: 'Em disputas de custódia ou financeiras, os registos podem ser necessários como prova durante anos.',
    whyRetentionCompliance: 'Conformidade Legal',
    whyRetentionComplianceDesc: 'O período de 5 anos alinha-se com os prazos de prescrição do direito civil português.',
    whyRetentionIntegrity: 'Integridade dos Dados',
    whyRetentionIntegrityDesc: 'Garante que ambas as partes têm acesso equitativo aos registos históricos.',
    whyRetentionChildren: 'Proteção das Crianças',
    whyRetentionChildrenDesc: 'Os interesses dos menores devem ser protegidos independentemente das decisões dos adultos.',
    finalWarningTitle: 'Aviso Final',
    finalWarning: 'Ao eliminar a sua conta, está a abdicar do seu acesso aos registos familiares. Esta ação não pode ser revertida. Os outros membros da família manterão acesso total a todo o histórico partilhado durante o período de retenção legal de 5 anos.',
    typeToConfirm: 'Para confirmar, escreva ELIMINAR:',
    eliminateWord: 'ELIMINAR',
    confirmDeleteButton: 'Compreendo e pretendo eliminar a minha conta',
    finalConfirmTitle: 'Apagar Conta?',
    finalConfirmMessage: 'Esta ação é irreversível. Todos os seus dados pessoais e ligação à família serão removidos.',
    yesDelete: 'Sim, apagar',

    // Status
    settingsSaved: 'Definiçõees guardadas!',

    // Version
    version: 'Elios Web v1.0.0',
  },

  // ============================================
  // Acordo Parental
  // ============================================
  acordo: {
    title: 'Acordo Parental',
    subtitle: 'Acordo de Regulação das Responsabilidades Parentais',
    // Status view
    createNew: 'Criar Novo Acordo',
    loadExisting: 'Carregar Acordo Existente',
    continueAcordo: 'Ver e Completar Acordo',
    existingTitle: 'Acordo em Vigor',
    existingDesc: 'Tem um acordo parental carregado.',
    premiumRequired: 'Esta funcionalidade requer uma subscrição Premium.',
    premiumUpgrade: 'Subscrever Premium',
    freeFeatureTitle: 'Guarde o Seu Acordo',
    freeFeatureDesc: 'Carregue o seu acordo parental existente para ter sempre acesso.',
    // Editor
    yourData: 'Os Seus Dados',
    partnerData: 'Dados do Parceiro',
    jointDecisions: 'Decisões Conjuntas',
    progress: 'Progresso',
    awaitsYou: 'aguarda você',
    awaitsPartner: 'aguarda parceiro',
    toDefine: 'por definir',
    optional: 'Opcional',
    // Joint field states
    porDefinir: 'POR DEFINIR',
    pendente: 'PENDENTE',
    acordado: 'ACORDADO',
    aguardaParceiro: 'AGUARDA PARCEIRO',
    aguardaVoce: 'AGUARDA VOCÊ',
    // Joint field actions
    proposeValue: 'Propor Este Valor',
    approve: 'Concordo',
    counterPropose: 'Contraproposta',
    proposalNote: 'Nota (opcional)',
    awaitsPartnerApproval: 'Aguarda aprovação do parceiro',
    partnerProposed: 'O parceiro propôs este valor',
    // Children
    children: 'Crianças',
    addChild: 'Adicionar Criança',
    editChild: 'Editar Criança',
    importChildren: 'Importar do Perfil Familiar',
    importChildrenDesc: 'Pode importar as crianças já registadas no seu perfil familiar.',
    importButton: 'Importar Crianças',
    missingFields: 'Campos em falta',
    complete: 'Completo',
    requiredField: 'Campo obrigatório',
    birthCertificate: 'Certidão de Nascimento',
    uploadCertificate: 'Carregar Certidão',
    // Fields
    nome: 'Nome Completo',
    cc: 'Cartão de Cidadão',
    nif: 'NIF',
    dataNascimento: 'Data de Nascimento',
    naturalidade: 'Naturalidade',
    ccValidade: 'Validade do CC',
    // Summary
    acordoReady: 'Acordo Pronto',
    acordoReadyDesc: 'Todas as secções estão completas. Reveja o acordo e confirme.',
    confirmAcordo: 'Confirmar Acordo',
    confirmAcordoDesc: 'Ao confirmar, aceita os termos deste acordo parental.',
    viewPdf: 'Ver Acordo (PDF)',
    print: 'Imprimir',
    savePdf: 'Guardar PDF',
    // Certification
    nextStep: 'Próximo Passo: Certificação Legal',
    certificationDesc: 'Leve o acordo assinado à Conservatória do Registo Civil, Ministério Público ou Tribunal para certificação.',
    uploadCertified: 'Carregar Acordo Certificado',
    homologationDate: 'Data de Homologação',
    certifiedSeal: 'Acordo Certificado',
    // Status badges
    statusDraft: 'Rascunho',
    statusPendingPartner: 'Aguarda Parceiro',
    statusNegotiating: 'Em Negociação',
    statusReadyToSign: 'Pronto para Assinar',
    statusConfirmed: 'Confirmado',
    statusCertified: 'Certificado',
    statusCancelled: 'Cancelado',
    // Actions
    cancel: 'Cancelar Acordo',
    cancelConfirm: 'Tem a certeza que deseja cancelar este acordo? Esta ação não pode ser desfeita.',
    delete: 'Eliminar',
    replace: 'Substituir',
    save: 'Guardar',
    saving: 'A guardar...',
    // Counter-proposal modal
    counterTitle: 'Contraproposta',
    currentValue: 'Valor atual',
    newValue: 'Novo valor',
    counterNote: 'Nota explicativa',
    submitCounter: 'Enviar Contraproposta',
    // History
    history: 'Histórico',
    proposedBy: 'Proposto por',
    approvedBy: 'Aprovado por',
    // Errors
    errorLoading: 'Erro ao carregar acordo',
    errorSaving: 'Erro ao guardar',
    errorProposing: 'Erro ao propor valor',
    allFieldsRequired: 'Preencha todos os campos obrigatórios',
    // Partner waiting
    awaitingPartner: 'Aguarda preenchimento pelo parceiro',
    // Section view
    personalFields: 'Campos Pessoais',
    lockedFields: 'Campos do Parceiro',
  },
}
