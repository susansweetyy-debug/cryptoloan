/** game — es */
export const game: Record<string, string> = {
  /* Hero */
  'game.hero.eyebrow': 'Cryptoloan Heat · 18+',
  'game.hero.title': 'Su próxima tirada está esperando',
  'game.hero.subtitle':
    'Cargue su saldo de juego, inicie una secuencia y juegue. Solo 18+ — juegue con responsabilidad.',

  /* Compte de jeu */
  'game.account.title': 'Su cuenta de juego',
  'game.account.intro':
    'Dirección de destino, contraseña de retiro, solicitudes de retiro y depósito: todo se gestiona aquí, en USDC, y atención al cliente tramita cada solicitud.',

  /* Support */
  'game.support.title': 'Contáctenos',
  'game.support.intro':
    '¿Alguna duda sobre un super combo, un retiro o un depósito? Atención al cliente responde por chat en vivo, WhatsApp, Telegram, Signal o email.',
  'game.support.dock.title': 'Atención al cliente',
  'game.support.dock.reply': 'Respuestas en vivo durante nuestro horario de atención',
  'game.support.dock.close': 'Cerrar',
  'game.support.dock.empty':
    'Todavía no hay ningún mensaje. Escríbanos y le respondemos en el chat en vivo.',
  'game.support.dock.placeholder': 'Su mensaje…',
  'game.support.dock.send': 'Enviar',
  'game.support.dock.sendError': 'El mensaje no se ha enviado.',

  /* Compte de jeu : payout, retrait, dépôt */
  'game.account.loading': 'Cargando su cuenta…',
  'game.account.manageLoan': 'Gestionar mi préstamo →',
  'game.account.error.action': 'Esta acción no es posible en este momento.',
  'game.account.amount': 'Importe (USDC)',
  'game.account.password.label': 'Contraseña de retiro',
  'game.account.password.placeholder': 'Mínimo 8 caracteres',
  'game.account.payout.title': 'Configuración de pago',
  'game.account.payout.intro':
    'Su dirección de destino y la contraseña que autoriza sus retiros. La contraseña nunca se almacena en texto claro.',
  'game.account.payout.address': 'Dirección de la cartera',
  'game.account.payout.addressPlaceholder': 'Dirección de destino',
  'game.account.payout.update': 'Actualizar',
  'game.account.payout.save': 'Guardar',
  'game.account.payout.saved': 'Configuración de pago guardada.',
  'game.account.payout.savedAddress': 'Dirección guardada: {address}',
  'game.account.withdraw.title': 'Retiro',
  'game.account.withdraw.intro':
    'El importe se reserva de inmediato en su saldo de juego y después atención al cliente lo envía a la dirección guardada.',
  'game.account.withdraw.balance': 'Saldo disponible',
  'game.account.withdraw.today': 'Retirado hoy',
  'game.account.withdraw.submit': 'Solicitar el retiro',
  'game.account.withdraw.sent':
    'Solicitud de retiro enviada: el importe queda reservado en su saldo.',
  'game.account.deposit.title': 'Depósito',
  'game.account.deposit.intro':
    'Declare su depósito: atención al cliente lo tramita y abona el importe en su cartera de USDC.',
  'game.account.deposit.submit': 'Solicitar el depósito',
  'game.account.deposit.sent': 'Solicitud de depósito enviada: atención al cliente la está tramitando.',
  'game.account.request.deposit': 'Depósito',
  'game.account.request.withdrawal': 'Retiro',
  'game.account.request.approved': 'Tramitada',
  'game.account.request.rejected': 'Denegada',
  'game.account.request.pending': 'Pendiente',

  /* Zone de jeu */
  'game.title': 'Cryptoloan Heat',
  'game.tagline': 'Gire los carretes. Aterrice el Heat.',
  'game.sound.on': 'Activar el sonido',
  'game.sound.off': 'Silenciar el sonido',
  'game.spinning': 'Girando…',
  'game.spin': 'Giro · {amount}',
  'game.startSequence': 'Iniciar una secuencia',
  'game.loading': 'Cargando el juego…',
  'game.unavailable.title': 'Servicio de juego no disponible',
  'game.error.service': 'El servicio de juego no está disponible.',
  'game.error.action': 'Esta acción no es posible en este momento.',

  /* Solde de jeu */
  'game.balance.label': 'Saldo de juego',
  'game.balance.transferred': '{amount} transferidos a su saldo de juego.',
  'game.transfer.button': 'Transferir (+{amount})',
  'game.transfer.today': 'Transferido hoy: {today} / {limit}',
  'game.transfer.todayLabel': 'Transferido hoy',

  /* Séquence */
  'game.sequence.label': 'Secuencia',
  'game.sequence.done': '{done} / {total}',
  'game.sequence.completed': '{count} completadas',
  'game.sequence.remaining': '{count} tiradas restantes',
  'game.sequence.bonus': 'Bonus final: {amount}',
  'game.sequence.start': 'Iniciar una secuencia',
  'game.sequence.opened':
    'Secuencia iniciada. Las tiradas son obligatorias hasta el final.',

  /* Super combo */
  'game.combo.label': 'Super combo',
  'game.combo.free': '{count} gratis',
  'game.combo.freeBadge': 'Super combo gratis',
  'game.combo.profit': 'Ganancia {amount}',
  'game.combo.freeStake': 'Apuesta gratuita',
  'game.combo.stake': 'Apuesta {amount}',
  'game.combo.lowest': 'Saldo más bajo: {amount} · ganancia {gain}',
  'game.combo.building': 'Super combo en curso',
  'game.combo.reveal': 'Super combo revelado',
  'game.combo.profitWon': '+{amount} de ganancia',
  'game.combo.stakeLine': 'Super combo {tier}: {stake}',
  'game.combo.creditUsed': 'apuesta gratuita',
  'game.combo.validated':
    'Super combo validado: +{profit} de ganancia y {payout} de premios añadidos a su saldo.',
  'game.combo.pending.title': 'Super combo {tier} pendiente',
  'game.combo.pending.heading': 'Debe restablecer su saldo',
  'game.combo.pending.body':
    'El super combo ha comprometido {stake} y su saldo de juego es de {balance}. Mientras sea negativo, la partida queda en pausa.',
  'game.combo.pending.body2':
    'Contacte con atención al cliente para que le restablezcan el saldo. En cuanto se haga, podrá validar el super combo: su ganancia ({profit}) y sus premios ({payout}) se añadirán a su saldo y podrá continuar con las tiradas restantes.',
  'game.combo.validate': 'Validar el super combo',
  'game.combo.waiting': 'A la espera de un saldo positivo',
  'game.combo.pending.note':
    'Atención al cliente está disponible desde el menú.',

  /* Reglas del juego: se muestran bajo demanda, en la página del juego */
  'game.rules.button': 'Cómo funciona',
  'game.rules.title': 'Cómo funciona Cryptoloan Heat',
  'game.rules.spin.title': 'Gira y acumula calor',
  'game.rules.spin.body':
    'Cada tirada apuesta {stake} de tu saldo de juego. Un símbolo ganador añade un punto de calor y el símbolo especial añade dos. Con {heat} puntos de calor se desbloquea el super combo.',
  'game.rules.sequence.title': 'La secuencia',
  'game.rules.sequence.body':
    'Una secuencia tiene {spins} tiradas. Cada tirada apuesta la misma parte del saldo; la secuencia termina con una bonificación del {bonus} sobre las apuestas jugadas.',
  'game.rules.combo.title': 'El super combo',
  'game.rules.combo.body':
    'Hay cuatro niveles disponibles. La apuesta se completa para que el saldo pueda quedar en negativo; atención al cliente lo restablece y después validas el combo para cobrar la ganancia y los premios.',
  'game.rules.tiers.title': 'Los cuatro niveles',
  'game.rules.limits.title': 'Límites',
  'game.rules.limits.body':
    'Transferencia {transfer} al día. Retirada {withdrawal} al día. Saldo negativo máximo {maxNegative}.',
  'game.rules.responsible.title': 'Juego responsable',
  'game.rules.responsible.body':
    'Solo para mayores de 18 años. Puedes activar la autoexclusión en cualquier momento desde la página del juego.',
  'game.rules.close': 'Cerrar',

  /* Résultat d'un tour */
  'game.win': 'premios {amount}',
  'game.noWin': 'sin premio',
  'game.profit': 'ganancia {amount}',
  'game.capped': 'premio limitado',
  'game.sequenceBonus': 'secuencia completada: +{amount}',
  'game.creditGranted': 'se le ha otorgado un super combo',
  'game.result.win': '×{count} · {ways} combinaciones · {amount}',

  /* Symboles */
  'game.symbol.crown': 'Corona',
  'game.symbol.coin': 'Moneda Heat',

  /* Protections */
  'game.session.reminder': 'Recordatorio de sesión',
  'game.session.reminderTitle': 'Recordatorio de sesión',
  'game.session.reminderBody':
    'Lleva más de 20 minutos jugando. Tómese un descanso o establezca un límite de transferencia y de tiempo. La autoexclusión está disponible más abajo.',
  'game.session.understood': 'Entendido',
  'game.exclude': 'Autoexclusión {duration}',
  'game.exclude.24h': '24 horas',
  'game.exclude.7d': '7 días',
  'game.exclude.30d': '30 días',
  'game.excluded.title': 'Juego suspendido hasta el {date}',
  'game.excluded.body': 'Su autoexclusión está activa. Sus cripto no se ven afectadas.',

  /* Vérification d'âge */
  'game.age.eyebrow': 'Juego de azar',
  'game.age.title': '18 años o más',
  'game.age.body':
    'Cryptoloan Heat es un juego con dinero real liquidado en USDC, reservado a adultos. Puede transferir y retirar libremente, y puede autoexcluirse en cualquier momento.',
  'game.age.accept': 'Tengo 18 años o más y acepto',
}
