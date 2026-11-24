export type Language = 'es' | 'en' | 'pt'

export interface Translations {
  sections: Record<string, string>
  status: { available: string; occupied: string; paying: string }
  actions: {
    save: string
    cancel: string
    delete: string
    edit: string
    close: string
    add: string
    addItem: string
    requestBill: string
    saveConfig: string
    saved: string
    confirm: string
    reset: string
  }
  principal: {
    tablesMap: string
    orders: string
    register: string
    table: string
    noItems: string
    selectTable: string
    useAddItem: string
    product: string
    quantity: string
    total: string
    subtotal: string
    taxBase: string
    tip: string
    tipOn: string
    tipOff: string
    cashRegister: string
    noItemsInBill: string
    paymentMethod: string
    paymentRegistered: string
    addTip: string
    noTip: string
  }
  expenses: {
    title: string
    subtitle: string
    register: string
    type: string
    expense: string
    refund: string
    name: string
    namePlaceholder: string
    provider: string
    providerPlaceholder: string
    amount: string
    method: string
    empty: string
    totalExpenses: string
    totalRefunds: string
    total: string
  }
  menu: {
    title: string
    productsRegistered: string
    newProduct: string
    editProduct: string
    empty: string
    productName: string
    category: string
    price: string
    photoUrl: string
    photoUpload: string
    photoHint: string
    availability: string
    available: string
    unavailable: string
  }
  stats: {
    title: string
    subtitle: string
    subtitleRange: string  // 👈 AÑADIR
    fromDate: string       // 👈 AÑADIR
    toDate: string         // 👈 AÑADIR
    noMovements: string    // 👈 AÑADIR
    totalSales: string
    totalExpenses: string
    netProfit: string
    transactions: string
    records: string
    byPaymentMethod: string
    method: string
    income: string
    expenses: string
    balance: string
    salesMade: string
    expensesRegistered: string
    noSales: string
    noExpenses: string
    closeRegister: string
    closeRegisterWarning: string
    exportCsv: string
    exportPdf: string
    date: string
    subtotal: string
    tax: string
    tip: string
    total: string
    table: string
  }
  config: {
    title: string
    subtitle: string
    businessInfo: string
    businessName: string
    logo: string
    logoUpload: string
    logoRemove: string
    logoHint: string
    tableCount: string
    currency: string
    language: string
    taxes: string
    noTaxes: string
    taxName: string
    taxRate: string
    addTax: string
    tip: string
    tipHint: string
    paymentMethods: string
    security: string
    securityEnable: string
    securityPin: string
    securityConfirmPin: string
    securityPinMismatch: string
    securityPinLength: string
    securityChangePin: string
    securityWhere: string
    securityProtectOnStart: string
    securityProtectExpenses: string
    securityProtectStats: string
    securityProtectSettings: string
    dangerZone: string
    dangerZoneDesc: string
    deleteAllData: string
    deleteAllDataWarning: string
    typeToConfirm: string
    wrongWord: string

    // Datos fiscales
    fiscalData: string
    idType: string
    idTypeNIT: string
    idTypeRUC: string
    idTypeRIF: string
    idTypeOther: string
    idTypeCustom: string
    idNumber: string
    address: string
    city: string
    phone: string
    whatsapp: string
    line: string
    telegram: string
    email: string
    web: string
    contactTitle: string

    // Impresoras
    printers: string
    printerKitchen: string
    printerKitchenHint: string
    printerCashier: string
    printerCashierHint: string
    printerPaperWidth: string
    paper58: string
    paper80: string
    printerNone: string
    printerAdd: string
    printerEdit: string
    printerName: string
    printerTransport: string
    transportBluetooth: string
    transportUSB: string
    transportNetwork: string
    transportMock: string
    transportMockHint: string
    printerAddress: string
    printerAddressHint: string
    printerTest: string
    printerTestSent: string
    printerRemove: string

    // Impresión
    printKitchenOrder: string
    printKitchenOrderHint: string
    printBill: string
    printBillQuestion: string
    printBillOnly: string
    printBillAndCopy: string
    printBillNone: string
    printSuccess: string
    printError: string
  }
  pin: {
    title: string
    enter: string
    unlock: string
    wrong: string
    attemptsLeft: string
    blockedFor: string
    seconds: string
  }
}

export const translations: Record<Language, Translations> = {
  es: {
    sections: {
      Principal: 'Principal',
      Egresos: 'Egresos',
      'Estadísticas': 'Estadísticas',
      'Menú': 'Menú',
      'Configuración': 'Configuración',
    },
    status: { available: 'Libre', occupied: 'Ocupada', paying: 'Por pagar' },
    actions: {
      save: 'Guardar',
      cancel: 'Cancelar',
      delete: 'Eliminar',
      edit: 'Editar',
      close: 'Cerrar',
      add: 'Agregar',
      addItem: '+ Agregar ítem',
      requestBill: 'Pedir cuenta',
      saveConfig: 'Guardar configuración',
      saved: 'Guardado',
      confirm: 'Confirmar',
      reset: 'Reiniciar',
    },
    principal: {
      tablesMap: 'Plano de mesas',
      orders: 'Mesas',
      register: 'Pedido en caja',
      table: 'Mesa',
      noItems: 'Sin ítems en el pedido',
      selectTable: 'Selecciona una mesa',
      useAddItem: 'Usa "+ Agregar ítem" para cargar productos',
      product: 'Producto',
      quantity: 'Cantidad',
      total: 'Total',
      subtotal: 'Subtotal',
      taxBase: 'Base gravable',
      tip: 'Propina',
      tipOn: 'Con propina',
      tipOff: 'Sin propina',
      cashRegister: 'Caja registradora',
      noItemsInBill: 'Sin ítems en cuenta',
      paymentMethod: 'Método de pago',
      paymentRegistered: 'Pago registrado',
      addTip: 'Agregar propina',
      noTip: 'Sin propina',
    },
    expenses: {
      title: 'Egresos',
      subtitle: 'Gastos y devoluciones',
      register: 'Registrar egreso',
      type: 'Tipo',
      expense: 'Gasto',
      refund: 'Devolución',
      name: 'Nombre del egreso',
      namePlaceholder: 'ej. Compra de insumos',
      provider: 'Proveedor',
      providerPlaceholder: 'Selecciona o escribe',
      amount: 'Monto',
      method: 'Método de pago',
      empty: 'Sin egresos registrados.',
      totalExpenses: 'Total gastos',
      totalRefunds: 'Total devoluciones',
      total: 'Total egresos',
    },
    menu: {
      title: 'Carta del menú',
      productsRegistered: 'productos registrados',
      newProduct: '+ Nuevo producto',
      editProduct: 'Editar producto',
      empty: 'No hay productos. Haz clic en "+ Nuevo producto" para comenzar.',
      productName: 'Nombre del producto',
      category: 'Categoría',
      price: 'Precio (con impuestos)',
      photoUrl: 'URL de foto',
      photoUpload: 'Subir imagen',
      photoHint: 'O pega una URL',
      availability: 'Disponibilidad',
      available: 'Disponible',
      unavailable: 'No disponible',
    },
    stats: {
      title: 'Estadísticas',
      subtitle: 'Resumen de ventas y egresos',
      subtitleRange: 'Informe de ventas y egresos', // 👈 NUEVO
      fromDate: 'desde',                            // 👈 NUEVO
      toDate: 'hasta',                              // 👈 NUEVO
      noMovements: 'Sin movimientos registrados',   // 👈 NUEVO
      totalSales: 'Total ventas',
      totalExpenses: 'Total egresos',
      netProfit: 'Ganancias netas',
      transactions: 'transacciones',
      records: 'registros',
      byPaymentMethod: 'Acumulado por método de pago',
      method: 'Método',
      income: 'Ingresos',
      expenses: 'Egresos',
      balance: 'Balance',
      salesMade: 'Ventas realizadas',
      expensesRegistered: 'Egresos registrados',
      noSales: 'Sin ventas registradas.',
      noExpenses: 'Sin egresos registrados.',
      closeRegister: 'Cierre de caja',
      closeRegisterWarning:
        'Se van a borrar todas las ventas y egresos. Esta acción no se puede deshacer. ¿Deseas continuar?',
      exportCsv: 'Exportar CSV',
      exportPdf: 'Exportar PDF',
      date: 'Fecha',
      subtotal: 'Subtotal',
      tax: 'Impuestos',
      tip: 'Propina',
      total: 'Total',
      table: 'Mesa',
    },
    config: {
      title: 'Configuración',
      subtitle: 'Ajustes generales del negocio',
      businessInfo: 'Información del negocio',
      businessName: 'Nombre del negocio',
      logo: 'Logo del negocio',
      logoUpload: 'Subir logo',
      logoRemove: 'Quitar logo',
      logoHint: 'PNG o SVG, máx. 200 KB',
      tableCount: 'Número de mesas',
      currency: 'Moneda',
      language: 'Idioma',
      taxes: 'Impuestos',
      noTaxes: 'Sin impuestos configurados.',
      taxName: 'Nombre (ej. IVA)',
      taxRate: '%',
      addTax: '+ Agregar impuesto',
      tip: 'Propina',
      tipHint: '0% = sin propina sugerida',
      paymentMethods: 'Métodos de pago disponibles',
      security: 'Seguridad',
      securityEnable: 'Activar seguridad con PIN',
      securityPin: 'PIN (4 dígitos)',
      securityConfirmPin: 'Confirmar PIN',
      securityPinMismatch: 'Los PIN no coinciden',
      securityPinLength: 'El PIN debe tener 4 dígitos',
      securityChangePin: 'Cambiar PIN',
      securityWhere: 'Pedir PIN al acceder a:',
      securityProtectOnStart: 'Entrar a la app',
      securityProtectExpenses: 'Egresos',
      securityProtectStats: 'Estadísticas',
      securityProtectSettings: 'Configuración',
      dangerZone: 'Zona peligrosa',
      dangerZoneDesc: 'Estas acciones no se pueden deshacer.',
      deleteAllData: 'Borrar todos los datos',
      deleteAllDataWarning:
        'Se eliminarán todas las ventas, egresos, productos, configuración y mesas. Esta acción es irreversible.',
      typeToConfirm: 'Escribe BORRAR para confirmar:',
      wrongWord: 'Debes escribir exactamente BORRAR',

      // Datos fiscales
      fiscalData: 'Datos fiscales',
      idType: 'Tipo de identificación',
      idTypeNIT: 'NIT',
      idTypeRUC: 'RUC',
      idTypeRIF: 'RIF',
      idTypeOther: 'Otro',
      idTypeCustom: 'Nombre personalizado',
      idNumber: 'Número de identificación',
      address: 'Dirección',
      city: 'Ciudad',
      phone: 'Teléfono',
      whatsapp: 'WhatsApp',
      line: 'Line',
      telegram: 'Telegram',
      email: 'Correo electrónico',
      web: 'Sitio web',
      contactTitle: 'Información de contacto',

      // Impresoras
      printers: 'Impresoras',
      printerKitchen: 'Impresora de cocina',
      printerKitchenHint: 'Para imprimir comandas de pedidos',
      printerCashier: 'Impresora de caja',
      printerCashierHint: 'Para imprimir cuentas y facturas',
      printerPaperWidth: 'Ancho de papel',
      paper58: '58 mm (32 caracteres)',
      paper80: '80 mm (48 caracteres)',
      printerNone: 'Sin impresora configurada',
      printerAdd: 'Configurar impresora',
      printerEdit: 'Editar impresora',
      printerName: 'Nombre de la impresora',
      printerTransport: 'Tipo de conexión',
      transportBluetooth: 'Bluetooth',
      transportUSB: 'USB',
      transportNetwork: 'Red (IP)',
      transportMock: 'Simulación (pruebas)',
      transportMockHint: 'Solo para pruebas — no imprime físicamente',
      printerAddress: 'Dirección',
      printerAddressHint: 'MAC (Bluetooth), IP:Puerto (Red) o nombre (USB)',
      printerTest: 'Probar impresión',
      printerTestSent: 'Enviando prueba...',
      printerRemove: 'Quitar impresora',

      // Impresión
      printKitchenOrder: 'Enviar a cocina',
      printKitchenOrderHint: 'Imprime una comanda en la impresora de cocina',
      printBill: 'Pedir cuenta',
      printBillQuestion: '¿Cómo deseas imprimir la cuenta?',
      printBillOnly: 'Imprimir factura',
      printBillAndCopy: 'Imprimir factura + copia',
      printBillNone: 'No imprimir',
      printSuccess: 'Impresión enviada',
      printError: 'Error al imprimir',
    },
    pin: {
      title: 'PIN requerido',
      enter: 'Ingresa tu PIN de 4 dígitos',
      unlock: 'Desbloquear',
      wrong: 'PIN incorrecto',
      attemptsLeft: 'Intentos restantes',
      blockedFor: 'Bloqueado por',
      seconds: 'segundos',
    },
  },
  en: {
    sections: {
      Principal: 'Main',
      Egresos: 'Expenses',
      'Estadísticas': 'Statistics',
      'Menú': 'Menu',
      'Configuración': 'Settings',
    },
    status: { available: 'Free', occupied: 'Occupied', paying: 'To pay' },
    actions: {
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      close: 'Close',
      add: 'Add',
      addItem: '+ Add item',
      requestBill: 'Request bill',
      saveConfig: 'Save settings',
      saved: 'Saved',
      confirm: 'Confirm',
      reset: 'Reset',
    },
    principal: {
      tablesMap: 'Table map',
      orders: 'Tables',
      register: 'Counter order',
      table: 'Table',
      noItems: 'No items in order',
      selectTable: 'Select a table',
      useAddItem: 'Use "+ Add item" to load products',
      product: 'Product',
      quantity: 'Quantity',
      total: 'Total',
      subtotal: 'Subtotal',
      taxBase: 'Tax base',
      tip: 'Tip',
      tipOn: 'With tip',
      tipOff: 'No tip',
      cashRegister: 'Cash register',
      noItemsInBill: 'No items in bill',
      paymentMethod: 'Payment method',
      paymentRegistered: 'Payment registered',
      addTip: 'Add tip',
      noTip: 'No tip',
    },
    expenses: {
      title: 'Expenses',
      subtitle: 'Expenses and refunds',
      register: 'Register expense',
      type: 'Type',
      expense: 'Expense',
      refund: 'Refund',
      name: 'Expense name',
      namePlaceholder: 'e.g. Supplies purchase',
      provider: 'Provider',
      providerPlaceholder: 'Select or type',
      amount: 'Amount',
      method: 'Payment method',
      empty: 'No expenses registered.',
      totalExpenses: 'Total expenses',
      totalRefunds: 'Total refunds',
      total: 'Total',
    },
    menu: {
      title: 'Menu',
      productsRegistered: 'products registered',
      newProduct: '+ New product',
      editProduct: 'Edit product',
      empty: 'No products. Click "+ New product" to start.',
      productName: 'Product name',
      category: 'Category',
      price: 'Price (tax incl.)',
      photoUrl: 'Photo URL',
      photoUpload: 'Upload image',
      photoHint: 'Or paste a URL',
      availability: 'Availability',
      available: 'Available',
      unavailable: 'Unavailable',
    },
    stats: {
      title: 'Statistics',
      subtitle: 'Sales and expenses summary',
      subtitleRange: 'Sales and expenses report',   // 👈 NUEVO
      fromDate: 'from',                             // 👈 NUEVO
      toDate: 'to',                                 // 👈 NUEVO
      noMovements: 'No movements registered',       // 👈 NUEVO
      totalSales: 'Total sales',
      totalExpenses: 'Total expenses',
      netProfit: 'Net profit',
      transactions: 'transactions',
      records: 'records',
      byPaymentMethod: 'Totals by payment method',
      method: 'Method',
      income: 'Income',
      expenses: 'Expenses',
      balance: 'Balance',
      salesMade: 'Sales',
      expensesRegistered: 'Expenses',
      noSales: 'No sales registered.',
      noExpenses: 'No expenses registered.',
      closeRegister: 'Close register',
      closeRegisterWarning:
        'All sales and expenses will be deleted. This action cannot be undone. Continue?',
      exportCsv: 'Export CSV',
      exportPdf: 'Export PDF',
      date: 'Date',
      subtotal: 'Subtotal',
      tax: 'Tax',
      tip: 'Tip',
      total: 'Total',
      table: 'Table',
    },
    config: {
      title: 'Settings',
      subtitle: 'Business general settings',
      businessInfo: 'Business information',
      businessName: 'Business name',
      logo: 'Business logo',
      logoUpload: 'Upload logo',
      logoRemove: 'Remove logo',
      logoHint: 'PNG or SVG, max 200 KB',
      tableCount: 'Number of tables',
      currency: 'Currency',
      language: 'Language',
      taxes: 'Taxes',
      noTaxes: 'No taxes configured.',
      taxName: 'Name (e.g. VAT)',
      taxRate: '%',
      addTax: '+ Add tax',
      tip: 'Tip',
      tipHint: '0% = no suggested tip',
      paymentMethods: 'Available payment methods',
      security: 'Security',
      securityEnable: 'Enable PIN security',
      securityPin: 'PIN (4 digits)',
      securityConfirmPin: 'Confirm PIN',
      securityPinMismatch: 'PINs do not match',
      securityPinLength: 'PIN must have 4 digits',
      securityChangePin: 'Change PIN',
      securityWhere: 'Ask PIN when accessing:',
      securityProtectOnStart: 'App startup',
      securityProtectExpenses: 'Expenses',
      securityProtectStats: 'Statistics',
      securityProtectSettings: 'Settings',
      dangerZone: 'Danger zone',
      dangerZoneDesc: 'These actions cannot be undone.',
      deleteAllData: 'Delete all data',
      deleteAllDataWarning:
        'All sales, expenses, products, settings and tables will be deleted. This action is irreversible.',
      typeToConfirm: 'Type DELETE to confirm:',
      wrongWord: 'You must type exactly DELETE',

      // Fiscal data
      fiscalData: 'Tax information',
      idType: 'ID type',
      idTypeNIT: 'NIT',
      idTypeRUC: 'RUC',
      idTypeRIF: 'RIF',
      idTypeOther: 'Other',
      idTypeCustom: 'Custom name',
      idNumber: 'ID number',
      address: 'Address',
      city: 'City',
      phone: 'Phone',
      whatsapp: 'WhatsApp',
      line: 'Line',
      telegram: 'Telegram',
      email: 'Email',
      web: 'Website',
      contactTitle: 'Contact information',

      // Printers
      printers: 'Printers',
      printerKitchen: 'Kitchen printer',
      printerKitchenHint: 'For printing order tickets',
      printerCashier: 'Cashier printer',
      printerCashierHint: 'For printing bills and receipts',
      printerPaperWidth: 'Paper width',
      paper58: '58 mm (32 characters)',
      paper80: '80 mm (48 characters)',
      printerNone: 'No printer configured',
      printerAdd: 'Configure printer',
      printerEdit: 'Edit printer',
      printerName: 'Printer name',
      printerTransport: 'Connection type',
      transportBluetooth: 'Bluetooth',
      transportUSB: 'USB',
      transportNetwork: 'Network (IP)',
      transportMock: 'Simulation (testing)',
      transportMockHint: 'Testing only — does not print physically',
      printerAddress: 'Address',
      printerAddressHint: 'MAC (Bluetooth), IP:Port (Network), or name (USB)',
      printerTest: 'Test print',
      printerTestSent: 'Sending test...',
      printerRemove: 'Remove printer',

      // Printing
      printKitchenOrder: 'Send to kitchen',
      printKitchenOrderHint: 'Prints a ticket on the kitchen printer',
      printBill: 'Request bill',
      printBillQuestion: 'How do you want to print the bill?',
      printBillOnly: 'Print bill',
      printBillAndCopy: 'Print bill + copy',
      printBillNone: 'Do not print',
      printSuccess: 'Print sent',
      printError: 'Print error',
    },
    pin: {
      title: 'PIN required',
      enter: 'Enter your 4-digit PIN',
      unlock: 'Unlock',
      wrong: 'Incorrect PIN',
      attemptsLeft: 'Attempts left',
      blockedFor: 'Blocked for',
      seconds: 'seconds',
    },
  },
  pt: {
    sections: {
      Principal: 'Principal',
      Egresos: 'Despesas',
      'Estadísticas': 'Estatísticas',
      'Menú': 'Menu',
      'Configuración': 'Configurações',
    },
    status: { available: 'Livre', occupied: 'Ocupada', paying: 'A pagar' },
    actions: {
      save: 'Salvar',
      cancel: 'Cancelar',
      delete: 'Excluir',
      edit: 'Editar',
      close: 'Fechar',
      add: 'Adicionar',
      addItem: '+ Adicionar item',
      requestBill: 'Pedir conta',
      saveConfig: 'Salvar configurações',
      saved: 'Salvo',
      confirm: 'Confirmar',
      reset: 'Redefinir',
    },
    principal: {
      tablesMap: 'Mapa de mesas',
      orders: 'Mesas',
      register: 'Pedido no caixa',
      table: 'Mesa',
      noItems: 'Sem itens no pedido',
      selectTable: 'Selecione uma mesa',
      useAddItem: 'Use "+ Adicionar item" para carregar produtos',
      product: 'Produto',
      quantity: 'Quantidade',
      total: 'Total',
      subtotal: 'Subtotal',
      taxBase: 'Base tributável',
      tip: 'Gorjeta',
      tipOn: 'Com gorjeta',
      tipOff: 'Sem gorjeta',
      cashRegister: 'Caixa registradora',
      noItemsInBill: 'Sem itens na conta',
      paymentMethod: 'Forma de pagamento',
      paymentRegistered: 'Pagamento registrado',
      addTip: 'Adicionar gorjeta',
      noTip: 'Sem gorjeta',
    },
    expenses: {
      title: 'Despesas',
      subtitle: 'Gastos e devoluções',
      register: 'Registrar despesa',
      type: 'Tipo',
      expense: 'Gasto',
      refund: 'Devolução',
      name: 'Nome da despesa',
      namePlaceholder: 'ex. Compra de insumos',
      provider: 'Fornecedor',
      providerPlaceholder: 'Selecione ou digite',
      amount: 'Valor',
      method: 'Forma de pagamento',
      empty: 'Sem despesas registradas.',
      totalExpenses: 'Total gastos',
      totalRefunds: 'Total devoluções',
      total: 'Total despesas',
    },
    menu: {
      title: 'Menu',
      productsRegistered: 'produtos registrados',
      newProduct: '+ Novo produto',
      editProduct: 'Editar produto',
      empty: 'Sem produtos. Clique em "+ Novo produto" para começar.',
      productName: 'Nome do produto',
      category: 'Categoria',
      price: 'Preço (com impostos)',
      photoUrl: 'URL da foto',
      photoUpload: 'Enviar imagem',
      photoHint: 'Ou cole uma URL',
      availability: 'Disponibilidade',
      available: 'Disponível',
      unavailable: 'Indisponível',
    },
    stats: {
      title: 'Estatísticas',
      subtitle: 'Resumo de vendas e despesas',
      subtitleRange: 'Relatório de vendas e despesas', // 👈 NUEVO
      fromDate: 'de',                                  // 👈 NUEVO
      toDate: 'até',                                   // 👈 NUEVO
      noMovements: 'Sem movimentos registrados',       // 👈 NUEVO
      totalSales: 'Total vendas',
      totalExpenses: 'Total despesas',
      netProfit: 'Lucro líquido',
      transactions: 'transações',
      records: 'registros',
      byPaymentMethod: 'Total por forma de pagamento',
      method: 'Método',
      income: 'Receitas',
      expenses: 'Despesas',
      balance: 'Saldo',
      salesMade: 'Vendas realizadas',
      expensesRegistered: 'Despesas registradas',
      noSales: 'Sem vendas registradas.',
      noExpenses: 'Sem despesas registradas.',
      closeRegister: 'Fechar caixa',
      closeRegisterWarning:
        'Todas as vendas e despesas serão excluídas. Esta ação não pode ser desfeita. Continuar?',
      exportCsv: 'Exportar CSV',
      exportPdf: 'Exportar PDF',
      date: 'Data',
      subtotal: 'Subtotal',
      tax: 'Impostos',
      tip: 'Gorjeta',
      total: 'Total',
      table: 'Mesa',
    },
    config: {
      title: 'Configurações',
      subtitle: 'Ajustes gerais do negócio',
      businessInfo: 'Informações do negócio',
      businessName: 'Nome do negócio',
      logo: 'Logo do negócio',
      logoUpload: 'Enviar logo',
      logoRemove: 'Remover logo',
      logoHint: 'PNG ou SVG, máx. 200 KB',
      tableCount: 'Número de mesas',
      currency: 'Moeda',
      language: 'Idioma',
      taxes: 'Impostos',
      noTaxes: 'Sem impostos configurados.',
      taxName: 'Nome (ex. IVA)',
      taxRate: '%',
      addTax: '+ Adicionar imposto',
      tip: 'Gorjeta',
      tipHint: '0% = sem gorjeta sugerida',
      paymentMethods: 'Formas de pagamento disponíveis',
      security: 'Segurança',
      securityEnable: 'Ativar segurança com PIN',
      securityPin: 'PIN (4 dígitos)',
      securityConfirmPin: 'Confirmar PIN',
      securityPinMismatch: 'Os PINs não coincidem',
      securityPinLength: 'O PIN deve ter 4 dígitos',
      securityChangePin: 'Alterar PIN',
      securityWhere: 'Pedir PIN ao acessar:',
      securityProtectOnStart: 'Iniciar o app',
      securityProtectExpenses: 'Despesas',
      securityProtectStats: 'Estatísticas',
      securityProtectSettings: 'Configurações',
      dangerZone: 'Zona perigosa',
      dangerZoneDesc: 'Estas ações não podem ser desfeitas.',
      deleteAllData: 'Apagar todos os dados',
      deleteAllDataWarning:
        'Todas as vendas, despesas, produtos, configurações e mesas serão excluídas. Esta ação é irreversível.',
      typeToConfirm: 'Digite APAGAR para confirmar:',
      wrongWord: 'Você deve digitar exatamente APAGAR',

      // Dados fiscais
      fiscalData: 'Dados fiscais',
      idType: 'Tipo de identificação',
      idTypeNIT: 'NIT',
      idTypeRUC: 'RUC',
      idTypeRIF: 'RIF',
      idTypeOther: 'Outro',
      idTypeCustom: 'Nome personalizado',
      idNumber: 'Número de identificação',
      address: 'Endereço',
      city: 'Cidade',
      phone: 'Telefone',
      whatsapp: 'WhatsApp',
      line: 'Line',
      telegram: 'Telegram',
      email: 'E-mail',
      web: 'Site',
      contactTitle: 'Informações de contato',

      // Impressoras
      printers: 'Impressoras',
      printerKitchen: 'Impressora da cozinha',
      printerKitchenHint: 'Para imprimir comandas de pedidos',
      printerCashier: 'Impressora do caixa',
      printerCashierHint: 'Para imprimir contas e recibos',
      printerPaperWidth: 'Largura do papel',
      paper58: '58 mm (32 caracteres)',
      paper80: '80 mm (48 caracteres)',
      printerNone: 'Nenhuma impressora configurada',
      printerAdd: 'Configurar impressora',
      printerEdit: 'Editar impressora',
      printerName: 'Nome da impressora',
      printerTransport: 'Tipo de conexão',
      transportBluetooth: 'Bluetooth',
      transportUSB: 'USB',
      transportNetwork: 'Rede (IP)',
      transportMock: 'Simulação (testes)',
      transportMockHint: 'Apenas para testes — não imprime fisicamente',
      printerAddress: 'Endereço',
      printerAddressHint: 'MAC (Bluetooth), IP:Porta (Rede) ou nome (USB)',
      printerTest: 'Testar impressão',
      printerTestSent: 'Enviando teste...',
      printerRemove: 'Remover impressora',

      // Impressão
      printKitchenOrder: 'Enviar para cozinha',
      printKitchenOrderHint: 'Imprime uma comanda na impressora da cozinha',
      printBill: 'Pedir conta',
      printBillQuestion: 'Como deseja imprimir a conta?',
      printBillOnly: 'Imprimir conta',
      printBillAndCopy: 'Imprimir conta + cópia',
      printBillNone: 'Não imprimir',
      printSuccess: 'Impressão enviada',
      printError: 'Erro ao imprimir',
    },
    pin: {
      title: 'PIN necessário',
      enter: 'Digite seu PIN de 4 dígitos',
      unlock: 'Desbloquear',
      wrong: 'PIN incorreto',
      attemptsLeft: 'Tentativas restantes',
      blockedFor: 'Bloqueado por',
      seconds: 'segundos',
    },
  },
}

export const getTranslations = (lang: string): Translations => {
  if (lang === 'en') return translations.en
  if (lang === 'pt') return translations.pt
  return translations.es
}

/**
 * Mapea valores internos de métodos de pago a sus traducciones.
 * Los valores internos siempre están en español (persistidos en config).
 */
export const translatePaymentMethod = (
  method: string,
  lang: string,
): string => {
  const map: Record<string, Record<string, string>> = {
    Efectivo: { es: 'Efectivo', en: 'Cash', pt: 'Dinheiro' },
    Tarjeta: { es: 'Tarjeta', en: 'Card', pt: 'Cartão' },
    Transferencia: {
      es: 'Transferencia',
      en: 'Transfer',
      pt: 'Transferência',
    },
  }
  return map[method]?.[lang] ?? method
}