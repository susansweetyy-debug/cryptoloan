/** loan — es */
export const loan: Record<string, string> = {
  /* Libellés partagés entre les écrans de la section */
  'loan.field.amount': 'Importe',
  'loan.field.duration': 'Duración',
  'loan.field.apr': 'APR',
  'loan.field.monthlyPayment': 'Cuota mensual',
  'loan.field.collateral': 'Garantía',
  'loan.field.collateralRequired': 'Garantía requerida',
  'loan.field.collateralDeposited': 'Garantía depositada',
  'loan.field.liquidationThreshold': 'Umbral de liquidación',
  'loan.field.ltvMax': 'LTV máximo',
  'loan.field.totalCost': 'Coste total del crédito',

  /* Statuts d'un dossier */
  'loan.status.underReview': 'En revisión',
  'loan.status.additionalDocumentsRequested': 'Documentos adicionales solicitados',
  'loan.status.approved': 'Aprobada',
  'loan.status.rejected': 'Denegada',
  'loan.status.documentsRequested': 'Documentos solicitados',
  'loan.status.withdrawalRequested': 'Retiro solicitado',
  'loan.status.withdrawalOpen': 'Retiro disponible',
  'loan.status.amountLocked': 'Importe bloqueado',

  /* Bandeau d'accueil */
  'loan.hero.eyebrow': 'Préstamo cripto',
  'loan.hero.title': 'Pida un préstamo con sus cripto como garantía',
  'loan.hero.subtitle':
    'Solicite un préstamo en USDC con sus cripto como garantía. Las condiciones finales dependen de la revisión de su expediente.',
  'loan.hero.point.online': 'Solicite en línea',
  'loan.hero.point.collateralReviewed': 'Garantía revisada',
  'loan.hero.point.termsExplained': 'Condiciones explicadas',
  'loan.hero.point.teamReview': 'Solicitud revisada por nuestro equipo',
  'loan.hero.cta.primary': 'Enviar una solicitud',
  'loan.hero.cta.secondary': 'Cómo funciona',

  /* Étapes de la demande */
  'loan.steps.title': 'Cómo funciona una solicitud',
  'loan.steps.intro':
    'Todas las solicitudes se revisan antes de aprobarlas. El retiro sigue condicionado a que la garantía se deposite previamente.',
  'loan.steps.1.title': 'Presente su solicitud',
  'loan.steps.1.description':
    'Indíquenos el importe que necesita, la duración y la garantía que planea bloquear.',
  'loan.steps.1.meta': 'Formulario en línea',
  'loan.steps.2.title': 'Envíe su solicitud',
  'loan.steps.2.description':
    'Complete el formulario de cinco pasos y confirme que tiene 18 años o más.',
  'loan.steps.2.meta': 'Formulario en línea',
  'loan.steps.3.title': 'Espere la decisión',
  'loan.steps.3.description':
    'Nuestro equipo puede aprobar su solicitud, denegarla o pedirle documentos adicionales.',
  'loan.steps.3.meta': 'Revisión del expediente',
  'loan.steps.4.title': 'Deposite la garantía',
  'loan.steps.4.description':
    'Tras la aprobación, el importe del préstamo queda bloqueado. Debe depositar la garantía requerida antes de solicitar el retiro.',
  'loan.steps.4.meta': 'Requisito previo al retiro',

  /* Grille de taux */
  'loan.rates.title': 'Tabla de tipos y garantías',
  'loan.rates.intro':
    'El tipo depende de la duración y de la garantía. La relación máxima entre préstamo y garantía disminuye a medida que el activo es más volátil.',
  'loan.rates.column.collateral': 'Garantía',
  'loan.rates.column.price': 'Precio orientativo',
  'loan.rates.column.ltvMax': 'LTV máximo',
  'loan.rates.column.threshold': 'Umbral',
  'loan.rates.column.apr12': 'APR a 12 meses',
  'loan.rates.column.apr36': 'APR a 36 meses',
  'loan.rates.footnote':
    'Importes de {min} a {max} y duraciones de {minMonths} a {maxMonths} meses. Los precios son orientativos y el riesgo de liquidación varía con el mercado. El tipo mostrado es nominal y no incluye las comisiones de red estimadas.',

  /* Cas d'usage */
  'loan.useCases.title': 'Por qué pedir un préstamo con Cryptoloan',
  'loan.useCases.consolidate.title': 'Consolidar un préstamo',
  'loan.useCases.consolidate.description':
    'Sustituya un préstamo más caro por uno solo a tipo fijo. Interés simple y el coste total deja de variar.',
  'loan.useCases.car.title': 'Reparación del coche',
  'loan.useCases.car.description':
    'Mantenga sus ruedas en marcha y su flujo de caja intacto.',
  'loan.useCases.emergency.title': 'Gasto de urgencia',
  'loan.useCases.emergency.description': 'Lo imprevisto ya está cubierto.',
  'loan.useCases.works.title': 'Obras del hogar',
  'loan.useCases.works.description': 'Reformas, equipamiento: financie lo que importa.',
  'loan.useCases.life.title': 'Evento vital',
  'loan.useCases.life.description': 'Boda, mudanza: algo de margen.',
  'loan.useCases.medical.title': 'Gastos médicos',
  'loan.useCases.medical.description': 'Los accidentes ocurren, atiéndase.',

  /* Garantie et sécurité */
  'loan.security.title': 'El riesgo cripto se gestiona, no se atraviesa',
  'loan.security.intro':
    'Un préstamo respaldado por cripto solo tiene sentido si el riesgo de mercado está bien cubierto. Tres mecanismos y un algoritmo de liquidación público.',
  'loan.security.badge.innovation': 'Innovación',
  'loan.security.pillar.deleveraging.title': 'Desapalancamiento automático',
  'loan.security.pillar.deleveraging.description':
    'Cuando su ratio de garantía supera su objetivo, Cryptoloan recupera automáticamente la parte de garantía necesaria para devolverlo por debajo de ese nivel, sin esperar a una liquidación. Usted elige el activo que se liquida o deja esa decisión en manos del algoritmo.',
  'loan.security.pillar.deleveraging.point.1':
    'Ajusta hasta su LTV objetivo, nunca a cero',
  'loan.security.pillar.deleveraging.point.2':
    'Sin liquidación total por simples fluctuaciones del mercado',
  'loan.security.pillar.deleveraging.point.3': 'Un registro completo de cada reclamación',
  'loan.security.pillar.crashInsurance.title': 'Seguro contra caídas bruscas',
  'loan.security.pillar.crashInsurance.description':
    'Una liquidación causada por una caída brusca del mercado puede quedar cubierta por un seguro opcional. Usted paga una prima mensual del 0,1 %; si el mercado cae más del 20 % en menos de 24 horas, se compensa la pérdida que supere su umbral.',
  'loan.security.pillar.crashInsurance.point.1':
    'Prima mensual del 0,1 % sobre el importe prestado',
  'loan.security.pillar.crashInsurance.point.2':
    'Activación medida frente al precio de referencia',
  'loan.security.pillar.crashInsurance.point.3':
    'Opcional, y puede cancelarlo en cualquier momento',
  'loan.security.pillar.onchainScore.title': 'Puntuación onchain',
  'loan.security.pillar.onchainScore.description':
    'Sin justificantes de ingresos ni nóminas: su elegibilidad se calcula a partir del historial de su cartera, es decir, cuánto tiempo lleva activo, cómo está diversificado, cómo ha devuelto los préstamos y la antigüedad de las direcciones que utiliza.',
  'loan.security.pillar.onchainScore.point.1':
    'Una puntuación pública, explicada línea a línea',
  'loan.security.pillar.onchainScore.point.2':
    'Contestable y recalculada con cada nueva transacción',
  'loan.security.pillar.onchainScore.point.3': 'Nunca se venden sus datos personales',
  'loan.security.guarantee.multiAsset.title': 'Garantía multi-activo',
  'loan.security.guarantee.multiAsset.description':
    'Una cesta de BTC + ETH + USDC se valora activo por activo. El LTV de la cesta sigue la volatilidad ponderada de sus activos en lugar de una simple media: una garantía diversificada vale, realmente, más crédito.',
  'loan.security.guarantee.fairLiquidation.title': 'Liquidaciones justas',
  'loan.security.guarantee.fairLiquidation.description':
    'Antes de cualquier venta forzada, el motor prueba un ajuste automático y después la venta más pequeña que sea suficiente. El algoritmo de liquidación es público y verificable.',
  'loan.security.guarantee.sponsoredFees.title': 'Comisiones de red patrocinadas',
  'loan.security.guarantee.sponsoredFees.description':
    'Las comisiones de gas las paga Cryptoloan y pueden liquidarse en cualquier token que tenga en su cuenta.',
  'loan.security.guarantee.freeEarlyRepayment.title': 'Amortización anticipada gratuita',
  'loan.security.guarantee.freeEarlyRepayment.description':
    'Devuelva cuando quiera, total o parcialmente. Sin penalización ni comisión de salida.',
  'loan.security.cta.button': 'Abrir mi solicitud',
  'loan.security.cta.link': 'Comprenda el riesgo de liquidación',

  /* Appel à l'action final */
  'loan.cta.title': 'Solicite su préstamo hoy',
  'loan.cta.subtitle':
    'Todas las solicitudes se revisan; una vez aprobada, el retiro exige que la garantía se deposite previamente.',
  'loan.cta.button': 'Iniciar mi solicitud',

  /* Espace « Demande de prêt » */
  'loan.application.eyebrow': 'Préstamo cripto',
  'loan.application.title': 'Su solicitud de préstamo, paso a paso',
  'loan.application.intro':
    'Usted la completa y nosotros la revisamos. Hasta que se deposite la garantía, el importe del préstamo permanece bloqueado en su cuenta.',
  'loan.application.funds.title': 'Mis fondos',
  'loan.application.funds.hint':
    'La garantía se toma de su cartera. Si el saldo de su cartera es insuficiente, deposite primero los fondos que necesite.',
  'loan.application.funds.collateralExpected':
    'Garantía requerida: {amount} de {symbol}. Cartera: {wallet}.',
  'loan.application.funds.depositLabel': 'Declarar un depósito (USDC)',
  'loan.application.funds.depositButton': 'Solicitar el depósito',
  'loan.application.withdrawal.title': 'Retiro del préstamo',
  'loan.application.withdrawal.hint':
    'Los pagos se envían a su dirección de pago. Esa dirección y su contraseña de retiro se configuran en su cuenta.',
  'loan.application.withdrawal.addressSaved': 'Dirección guardada: {address}',
  'loan.application.withdrawal.addressMissing':
    'No hay ninguna dirección de pago guardada: el retiro será rechazado.',
  'loan.application.withdrawal.openAccount': 'Abrir mi cuenta',
  'loan.application.withdrawal.passwordLabel': 'Contraseña de retiro',
  'loan.application.withdrawal.passwordPlaceholder': 'Mínimo 8 caracteres',
  'loan.application.withdrawal.confirm': 'Confirmar',
  'loan.application.withdrawal.cancel': 'Cancelar',
  'loan.application.error.serviceUnavailable': 'Servicio no disponible.',
  'loan.application.error.actionFailed': 'La acción ha fallado.',
  'loan.application.notice.collateralDeposited':
    'Garantía depositada: ya puede retirar el importe del préstamo.',
  'loan.application.notice.withdrawalRequested':
    'Solicitud de retiro enviada: atención al cliente está enviando los fondos.',
  'loan.application.notice.depositRequested':
    'Solicitud de depósito enviada: atención al cliente la está tramitando.',

  /* Formulaire de demande */
  'loan.wizard.title': 'Solicitar un préstamo',
  'loan.wizard.intro':
    'Cinco pasos y después la confirmación. Nuestro equipo revisa su expediente y le responde.',
  'loan.wizard.error.submitFailed': 'La solicitud ha fallado.',
  'loan.wizard.step.amount': 'Importe',
  'loan.wizard.step.duration': 'Duración',
  'loan.wizard.step.collateral': 'Garantía',
  'loan.wizard.step.purpose': 'Motivo',
  'loan.wizard.step.summary': 'Resumen',
  'loan.wizard.amount.label': 'Importe prestado',
  'loan.wizard.duration.value': '{months} meses',
  'loan.wizard.duration.aria': 'Duración en meses',
  'loan.wizard.collateral.hint':
    'El activo que bloquea como garantía. Sigue siendo suyo: cubre el riesgo del préstamo y se le devuelve cuando lo amortiza.',
  'loan.wizard.field.collateralToDeposit': 'Garantía a depositar',
  'loan.wizard.field.equivalently': 'Es decir',
  'loan.wizard.equivalently': '{percent} del importe prestado',
  'loan.wizard.purpose.label': 'Motivo del préstamo',
  'loan.wizard.purpose.optional': '(opcional)',
  'loan.wizard.purpose.placeholder':
    'Consolidación de deudas, inversión, necesidades de tesorería…',
  'loan.wizard.purpose.hint':
    'No se requiere justificante de ingresos: la revisión se basa en su expediente y su garantía.',
  'loan.wizard.summary.title': 'Resumen',
  'loan.wizard.summary.aprNote':
    'El APR es el interés que se paga sobre el importe prestado. La garantía no es una comisión: es su garantía, bloqueada hasta que devuelva el préstamo.',
  'loan.wizard.ageConfirmation':
    'Confirmo que tengo 18 años o más y que he leído las condiciones generales.',
  'loan.wizard.action.back': 'Atrás',
  'loan.wizard.action.next': 'Siguiente',
  'loan.wizard.action.sending': 'Enviando…',
  'loan.wizard.action.confirm': 'Confirmar la solicitud',

  /* Ligne « Prêt » du compte */
  'loan.summary.title': 'Préstamo',
  'loan.summary.empty.body':
    'No hay ningún préstamo activo. Sus solicitudes y su garantía aparecerán aquí.',
  'loan.summary.approvedNote':
    'Importe abonado en su cuenta, bloqueado hasta que se deposite la garantía.',
  'loan.summary.pendingNote':
    'Importe solicitado, a la espera de la decisión de nuestro equipo.',
  'loan.summary.duration': '{months} meses',
  'loan.summary.action.depositCollateral': 'Depositar la garantía ({amount})',
  'loan.summary.action.requestWithdrawal': 'Solicitar el retiro ({amount})',
  'loan.summary.withdrawalPending':
    'Atención al cliente está enviando {amount} a su dirección de pago.',

  /* Suivi des dossiers */
  'loan.requests.title': 'Mis solicitudes',
  'loan.requests.empty.body':
    'Todavía no hay solicitudes. Sus expedientes, notificaciones y documentos que subir aparecerán aquí.',
  'loan.requests.error.uploadFailed': 'La subida ha fallado.',
  'loan.requests.amountOverTerm': '{amount} a {months} meses',
  'loan.requests.documents.title': 'Documentos que subir ({count})',
  'loan.requests.documents.uploading': 'Subiendo…',
  'loan.requests.documents.choose': 'Elija un archivo',
  'loan.requests.documents.formats':
    'PDF, JPEG, PNG o WEBP, 5 MB como máximo por archivo.',
  'loan.requests.documents.received': 'Recibido',
  'loan.requests.action.depositCollateral':
    'Depositar la garantía ({amount} · {units} {symbol})',
  'loan.requests.action.requestWithdrawal': 'Solicitar el retiro ({amount})',
  'loan.requests.collateralReady':
    'Garantía depositada: {amount} ({units} {symbol}). El retiro del importe del préstamo ya está disponible.',
  'loan.payout.title': 'Datos de desembolso del préstamo',
  'loan.payout.intro': 'Indique la cartera para recibir préstamos aprobados y una contraseña para autorizar cada solicitud.',
  'loan.payout.address': 'Dirección de la cartera',
  'loan.payout.addressPlaceholder': 'Dirección de destino',
  'loan.payout.password': 'Contraseña de retiro',
  'loan.payout.passwordPlaceholder': 'Al menos 8 caracteres',
  'loan.payout.saving': 'Guardando…',
  'loan.payout.save': 'Guardar configuración',
  'loan.payout.update': 'Actualizar configuración',
  'loan.payout.saved': 'Configuración de pago guardada.',
  'loan.payout.saveError': 'No se pudo guardar la configuración.',
  'loan.payout.loadError': 'No se pudo cargar la configuración.',
}
