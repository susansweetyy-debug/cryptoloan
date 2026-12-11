/** game — en */
export const game: Record<string, string> = {
  /* Hero */
  'game.hero.eyebrow': 'Crypto Jackpot · 18+',
  'game.hero.title': 'Crypto Jackpot',
  'game.hero.subtitle':
    'Fund your game balance, start a sequence and spin. 18+ only — play responsibly.',

  /* Compte de jeu */
  'game.account.title': 'Your game account',
  'game.account.intro':
    'Destination address, withdrawal password, withdrawal and deposit requests: everything is handled here, in USDC, and every request is processed by customer support.',

  /* Support */
  'game.support.title': 'Contact us',
  'game.support.intro':
    'A question about a super combo, a withdrawal or a deposit? Customer support answers over live chat, WhatsApp, Telegram, Signal or email.',
  'game.support.dock.title': 'Customer support',
  'game.support.dock.reply': 'Live replies during our opening hours',
  'game.support.dock.close': 'Close',
  'game.support.dock.empty':
    'No message yet. Write to us, we answer in the live chat.',
  'game.support.dock.placeholder': 'Your message…',
  'game.support.dock.send': 'Send',
  'game.support.dock.sendError': 'Message not sent.',

  /* Compte de jeu : payout, retrait, dépôt */
  'game.account.loading': 'Loading your account…',
  'game.account.manageLoan': 'Manage my loan →',
  'game.account.error.action': 'This action is not possible right now.',
  'game.account.amount': 'Amount (USDC)',
  'game.account.password.label': 'Withdrawal password',
  'game.account.password.placeholder': 'At least 8 characters',
  'game.account.payout.title': 'Payout settings',
  'game.account.payout.intro':
    'Your destination address and the password that authorises your withdrawals. The password is never stored in clear text.',
  'game.account.payout.address': 'Wallet address',
  'game.account.payout.addressPlaceholder': 'Destination address',
  'game.account.payout.update': 'Update',
  'game.account.payout.save': 'Save',
  'game.account.payout.saved': 'Payout settings saved.',
  'game.account.payout.savedAddress': 'Saved address: {address}',
  'game.account.withdraw.title': 'Withdrawal',
  'game.account.withdraw.intro':
    'The amount is reserved immediately on your game balance, then sent by customer support to the saved address.',
  'game.account.withdraw.balance': 'Available balance',
  'game.account.withdraw.today': 'Withdrawn today',
  'game.account.withdraw.submit': 'Request the withdrawal',
  'game.account.withdraw.sent':
    'Withdrawal request sent: the amount is reserved on your balance.',
  'game.account.deposit.title': 'Deposit',
  'game.account.deposit.intro':
    'Declare your deposit: customer support processes it and credits your USDC wallet.',
  'game.account.deposit.submit': 'Request the deposit',
  'game.account.deposit.sent': 'Deposit request sent: customer support is processing it.',
  'game.account.request.deposit': 'Deposit',
  'game.account.request.withdrawal': 'Withdrawal',
  'game.account.request.approved': 'Processed',
  'game.account.request.rejected': 'Declined',
  'game.account.request.pending': 'Pending',

  /* Zone de jeu */
  'game.title': 'Crypto Jackpot',
  'game.tagline': 'Match the crypto. Hit the jackpot.',
  'game.sound.on': 'Enable sound',
  'game.sound.off': 'Mute sound',
  'game.spinning': 'Spinning…',
  'game.spin': 'Start next round',
  'game.startSequence': 'Start',
  'game.loading': 'Loading the game…',
  'game.unavailable.title': 'Game service unavailable',
  'game.error.service': 'The game service is unavailable.',
  'game.error.action': 'This action is not possible right now.',

  /* Solde de jeu */
  'game.balance.label': 'Game balance',
  'game.profit.label': 'Sequence profit',
  'game.category.result': 'Category: {category}',
  'game.balance.transferred': '{amount} transferred to your game balance.',
  'game.transfer.button': 'Transfer (+{amount})',
  'game.transfer.today': 'Transferred today: {today} / {limit}',
  'game.transfer.todayLabel': 'Transferred today',

  /* Séquence */
  'game.sequence.label': 'Rounds',
  'game.sequence.done': '{done} / {total}',
  'game.sequence.completed': '{count} completed',
  'game.sequence.remaining': '{count} spins left',
  'game.sequence.bonus': 'End bonus: {amount}',
  'game.sequence.start': 'Start a sequence',
  'game.sequence.opened': 'Sequence started. Spins are mandatory until the end.',

  /* Super combo */
  'game.combo.label': 'Super combo',
  'game.combo.free': '{count} free',
  'game.combo.freeBadge': 'Free super combo',
  'game.combo.profit': 'Profit {amount}',
  'game.combo.freeStake': 'Free stake',
  'game.combo.stake': 'Stake {amount}',
  'game.combo.lowest': 'Lowest balance: {amount} · win {gain}',
  'game.combo.building': 'Super combo in progress',
  'game.combo.reveal': 'Super combo revealed',
  'game.combo.profitWon': '+{amount} profit',
  'game.combo.stakeLine': 'Super combo {tier}: {stake}',
  'game.combo.creditUsed': 'free stake',
  'game.combo.validated':
    'Super combo validated: +{profit} profit and {payout} of winnings added to your balance.',
  'game.combo.pending.title': 'Super combo {tier} pending',
  'game.combo.pending.heading': 'Your balance has to be restored',
  'game.combo.pending.body':
    'The super combo committed {stake} and your game balance is {balance}. While it is negative, play is paused.',
  'game.combo.pending.body2':
    'Contact customer support so the balance can be restored. As soon as it is done, you can validate the super combo: its profit ({profit}) and its winnings ({payout}) will be added to your balance and you will resume the remaining spins.',
  'game.combo.validate': 'Validate the super combo',
  'game.combo.waiting': 'Waiting for a positive balance',
  'game.combo.pending.note':
    'Customer support is available from the menu.',

  /* Règles du jeu : affichées à la demande, sur la page du jeu */
  'game.rules.button': 'How it works',
  'game.rules.title': 'How Crypto Jackpot works',
  'game.rules.spin.title': 'Spin and land the heat',
  'game.rules.spin.body':
    'Each spin stakes {stake} of your game balance. A winning symbol adds one heat point, the special symbol adds two. At {heat} heat points the super combo unlocks.',
  'game.rules.sequence.title': 'The sequence',
  'game.rules.sequence.body':
    'A sequence runs {spins} spins. Every spin stakes the same share of the balance; the sequence ends with a bonus of {bonus} on the bets played.',
  'game.rules.combo.title': 'The super combo',
  'game.rules.combo.body':
    'Four tiers are available. The stake is completed so the balance can go negative; customer support restores it, then you validate the combo to collect the profit and the winnings.',
  'game.rules.tiers.title': 'The four tiers',
  'game.rules.limits.title': 'Limits',
  'game.rules.limits.body':
    'Transfer {transfer} per day. Withdrawal {withdrawal} per day. Maximum negative balance {maxNegative}.',
  'game.rules.responsible.title': 'Responsible play',
  'game.rules.responsible.body':
    '18+ only. Self-exclusion periods are available in Settings.',
  'game.rules.close': 'Close',

  /* Résultat d'un tour */
  'game.win': 'winnings {amount}',
  'game.noWin': 'no win',
  'game.profit': 'profit {amount}',
  'game.capped': 'win capped',
  'game.sequenceBonus': 'sequence completed: +{amount}',
  'game.creditGranted': 'a super combo was granted to you',
  'game.result.win': '×{count} · {ways} ways · {amount}',

  /* Symboles */
  'game.symbol.crown': 'Crown',

  /* Protections */
  'game.session.reminder': 'Session reminder',
  'game.session.reminderTitle': 'Session reminder',
  'game.session.reminderBody':
    'You have been playing for more than 20 minutes. Take a break, or set yourself a transfer and time limit. Self-exclusion is available below.',
  'game.session.understood': 'Understood',
  'game.exclude': 'Self-exclusion {duration}',
  'game.exclude.24h': '24 hours',
  'game.exclude.7d': '7 days',
  'game.exclude.30d': '30 days',
  'game.excluded.title': 'Game suspended until {date}',
  'game.excluded.body': 'Your self-exclusion is active. Your crypto is not affected.',

  /* Vérification d'âge */
  'game.age.eyebrow': 'Game of chance',
  'game.age.title': '18 and over',
  'game.age.body':
    'Crypto Jackpot is an 18+ real-money game settled in USDC. Manage your funds from your account and set self-exclusion in Settings.',
  'game.age.accept': "I'm 18 or older, I accept",
}
