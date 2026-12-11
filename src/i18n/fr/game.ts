/** game — fr */
export const game: Record<string, string> = {
  /* Hero */
  'game.hero.eyebrow': 'Crypto Jackpot · 18+',
  'game.hero.title': 'Crypto Jackpot',
  'game.hero.subtitle':
    'Alimentez votre solde de jeu, lancez une séquence et faites tourner. 18+ uniquement — jouez de manière responsable.',

  /* Compte de jeu */
  'game.account.title': 'Votre compte de jeu',
  'game.account.intro':
    'Adresse de destination, mot de passe de retrait, demandes de retrait et de dépôt : tout se gère ici, en USDC, et chaque demande est traitée par le service client.',

  /* Support */
  'game.support.title': 'Contactez-nous',
  'game.support.intro':
    'Une question sur un super combo, un retrait ou un dépôt ? Le service client répond via le chat en direct, WhatsApp, Telegram, Signal ou email.',
  'game.support.dock.title': 'Service client',
  'game.support.dock.reply': 'Réponses en direct pendant nos horaires d\'ouverture',
  'game.support.dock.close': 'Fermer',
  'game.support.dock.empty':
    'Aucun message pour l\'instant. Écrivez-nous, nous répondons dans le chat en direct.',
  'game.support.dock.placeholder': 'Votre message…',
  'game.support.dock.send': 'Envoyer',
  'game.support.dock.sendError': 'Message non envoyé.',

  /* Compte de jeu : payout, retrait, dépôt */
  'game.account.loading': 'Chargement de votre compte…',
  'game.account.manageLoan': 'Gérer mon prêt →',
  'game.account.error.action': 'Cette action n\'est pas possible pour le moment.',
  'game.account.amount': 'Montant (USDC)',
  'game.account.password.label': 'Mot de passe de retrait',
  'game.account.password.placeholder': 'Au moins 8 caractères',
  'game.account.payout.title': 'Paramètres de versement',
  'game.account.payout.intro':
    'Votre adresse de destination et le mot de passe qui autorise vos retraits. Le mot de passe n\'est jamais stocké en clair.',
  'game.account.payout.address': 'Adresse du portefeuille',
  'game.account.payout.addressPlaceholder': 'Adresse de destination',
  'game.account.payout.update': 'Mettre à jour',
  'game.account.payout.save': 'Enregistrer',
  'game.account.payout.saved': 'Paramètres de versement enregistrés.',
  'game.account.payout.savedAddress': 'Adresse enregistrée : {address}',
  'game.account.withdraw.title': 'Retrait',
  'game.account.withdraw.intro':
    'Le montant est immédiatement réservé sur votre solde de jeu, puis envoyé par le service client à l\'adresse enregistrée.',
  'game.account.withdraw.balance': 'Solde disponible',
  'game.account.withdraw.today': 'Retiré aujourd\'hui',
  'game.account.withdraw.submit': 'Demander le retrait',
  'game.account.withdraw.sent':
    'Demande de retrait envoyée : le montant est réservé sur votre solde.',
  'game.account.deposit.title': 'Dépôt',
  'game.account.deposit.intro':
    'Déclarez votre dépôt : le service client le traite et crédite votre portefeuille USDC.',
  'game.account.deposit.submit': 'Demander le dépôt',
  'game.account.deposit.sent':
    'Demande de dépôt envoyée : le service client la traite.',
  'game.account.request.deposit': 'Dépôt',
  'game.account.request.withdrawal': 'Retrait',
  'game.account.request.approved': 'Traité',
  'game.account.request.rejected': 'Refusé',
  'game.account.request.pending': 'En attente',

  /* Zone de jeu */
  'game.title': 'Crypto Jackpot',
  'game.tagline': 'Alignez les cryptos. Décrochez le jackpot.',
  'game.sound.on': 'Activer le son',
  'game.sound.off': 'Couper le son',
  'game.spinning': 'Tour en cours…',
  'game.spin': 'Lancer le tour suivant',
  'game.startSequence': 'Start',
  'game.loading': 'Chargement du jeu…',
  'game.unavailable.title': 'Service de jeu indisponible',
  'game.error.service': 'Le service de jeu est indisponible.',
  'game.error.action': 'Cette action n\'est pas possible pour le moment.',

  /* Solde de jeu */
  'game.balance.label': 'Solde de jeu',
  'game.profit.label': 'Profit de la séquence',
  'game.category.result': 'Catégorie : {category}',
  'game.balance.transferred': '{amount} transférés vers votre solde de jeu.',
  'game.transfer.button': 'Transférer (+{amount})',
  'game.transfer.today': 'Transféré aujourd\'hui : {today} / {limit}',
  'game.transfer.todayLabel': 'Transféré aujourd\'hui',

  /* Séquence */
  'game.sequence.label': 'Tours',
  'game.sequence.done': '{done} / {total}',
  'game.sequence.completed': '{count} terminées',
  'game.sequence.remaining': '{count} tours restants',
  'game.sequence.bonus': 'Bonus de fin : {amount}',
  'game.sequence.start': 'Démarrer une séquence',
  'game.sequence.opened':
    'Séquence démarrée. Les tours restants doivent être joués jusqu\'à la fin.',

  /* Super combo */
  'game.combo.label': 'Super combo',
  'game.combo.free': '{count} offerts',
  'game.combo.freeBadge': 'Super combo offert',
  'game.combo.profit': 'Gain {amount}',
  'game.combo.freeStake': 'Mise offerte',
  'game.combo.stake': 'Mise {amount}',
  'game.combo.lowest': 'Solde le plus bas : {amount} · gain {gain}',
  'game.combo.building': 'Super combo en cours',
  'game.combo.reveal': 'Super combo révélé',
  'game.combo.profitWon': '+{amount} de profit',
  'game.combo.stakeLine': 'Super combo {tier} : {stake}',
  'game.combo.creditUsed': 'mise offerte',
  'game.combo.validated':
    'Super combo validé : +{profit} de profit et {payout} de gains ajoutés à votre solde.',
  'game.combo.pending.title': 'Super combo {tier} en attente',
  'game.combo.pending.heading': 'Votre solde doit être rétabli',
  'game.combo.pending.body':
    'Le super combo a engagé {stake} et votre solde de jeu est de {balance}. Tant qu\'il est négatif, la partie est suspendue.',
  'game.combo.pending.body2':
    'Contactez le service client afin que le solde soit rétabli. Dès que c\'est fait, vous pouvez valider le super combo : son profit ({profit}) et ses gains ({payout}) seront ajoutés à votre solde et vous reprendrez les tours restants.',
  'game.combo.validate': 'Valider le super combo',
  'game.combo.waiting': 'En attente d\'un solde positif',
  'game.combo.pending.note':
    'Le service client est accessible depuis le menu.',

  /* Règles du jeu : affichées à la demande, sur la page du jeu */
  'game.rules.button': 'Comment ça marche',
  'game.rules.title': 'Comment fonctionne Crypto Jackpot',
  'game.rules.spin.title': 'Tournez et accumulez la chaleur',
  'game.rules.spin.body':
    'Chaque tour engage {stake} de votre solde de jeu. Un symbole gagnant ajoute un point de chaleur, le symbole spécial en ajoute deux. À {heat} points de chaleur, le super combo se débloque.',
  'game.rules.sequence.title': 'La séquence',
  'game.rules.sequence.body':
    'Une séquence compte {spins} tours. Chaque tour engage la même part du solde ; la séquence se termine par un bonus de {bonus} sur les mises jouées.',
  'game.rules.combo.title': 'Le super combo',
  'game.rules.combo.body':
    'Quatre paliers sont disponibles. La mise est complétée pour porter le solde dans le négatif ; le service client le rétablit, puis vous validez le combo pour récupérer le profit et les gains.',
  'game.rules.tiers.title': 'Les quatre paliers',
  'game.rules.limits.title': 'Limites',
  'game.rules.limits.body':
    'Transfert {transfer} par jour. Retrait {withdrawal} par jour. Solde négatif maximum {maxNegative}.',
  'game.rules.responsible.title': 'Jeu responsable',
  'game.rules.responsible.body':
    '18+ uniquement. Les durées d’auto-exclusion sont disponibles dans Réglages.',
  'game.rules.close': 'Fermer',

  /* Résultat d'un tour */
  'game.win': 'gains {amount}',
  'game.noWin': 'aucun gain',
  'game.profit': 'profit {amount}',
  'game.capped': 'gain plafonné',
  'game.sequenceBonus': 'séquence terminée : +{amount}',
  'game.creditGranted': 'un super combo vous a été accordé',
  'game.result.win': '×{count} · {ways} combinaisons · {amount}',

  /* Symboles */
  'game.symbol.crown': 'Couronne',

  /* Protections */
  'game.session.reminder': 'Rappel de session',
  'game.session.reminderTitle': 'Rappel de session',
  'game.session.reminderBody':
    'Vous jouez depuis plus de 20 minutes. Faites une pause, ou fixez-vous un plafond de transfert et une limite de temps. L\'auto-exclusion est disponible ci-dessous.',
  'game.session.understood': 'J\'ai compris',
  'game.exclude': 'Auto-exclusion {duration}',
  'game.exclude.24h': '24 heures',
  'game.exclude.7d': '7 jours',
  'game.exclude.30d': '30 jours',
  'game.excluded.title': 'Jeu suspendu jusqu\'au {date}',
  'game.excluded.body':
    'Votre auto-exclusion est active. Vos cryptos ne sont pas affectées.',

  /* Vérification d'âge */
  'game.age.eyebrow': 'Jeu de hasard',
  'game.age.title': '18 ans et plus',
  'game.age.body':
    'Crypto Jackpot est un jeu d\'argent réel réglé en USDC, réservé aux adultes. Vous pouvez gérer vos fonds depuis votre compte et vous auto-exclure dans les réglages.',
  'game.age.accept': 'J\'ai 18 ans ou plus, j\'accepte',
}
