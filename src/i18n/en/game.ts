/** game — en */
export const game: Record<string, string> = {
  /* Hero */
  'game.hero.eyebrow': 'Cryptoloan Heat · 18+',
  'game.hero.title': 'Your next spin is waiting',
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
  'game.title': 'Cryptoloan Heat',
  'game.tagline': 'Spin the reels. Land the heat.',
  'game.sound.on': 'Enable sound',
  'game.sound.off': 'Mute sound',
  'game.spinning': 'Spinning…',
  'game.spin': 'Spin · {amount}',
  'game.startSequence': 'Start a sequence',
  'game.loading': 'Loading the game…',
  'game.unavailable.title': 'Game service unavailable',
  'game.error.service': 'The game service is unavailable.',
  'game.error.action': 'This action is not possible right now.',

  /* Solde de jeu */
  'game.balance.label': 'Game balance',
  'game.balance.transferred': '{amount} transferred to your game balance.',
  'game.transfer.button': 'Transfer (+{amount})',
  'game.transfer.today': 'Transferred today: {today} / {limit}',

  /* Séquence */
  'game.sequence.label': 'Sequence',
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
    'Customer support is available from the floating button at the bottom right.',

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
  'game.symbol.coin': 'Heat coin',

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
    'Cryptoloan Heat is a real-money game settled in USDC, reserved for adults. You can transfer and withdraw freely, and you can self-exclude at any moment.',
  'game.age.accept': "I'm 18 or older, I accept",
}
