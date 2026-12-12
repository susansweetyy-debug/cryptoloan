/** loan — de */
export const loan: Record<string, string> = {
  /* Libellés partagés entre les écrans de la section */
  'loan.field.amount': 'Betrag',
  'loan.field.duration': 'Laufzeit',
  'loan.field.apr': 'APR',
  'loan.field.monthlyPayment': 'Monatliche Rate',
  'loan.field.collateral': 'Sicherheit',
  'loan.field.collateralRequired': 'Erforderliche Sicherheit',
  'loan.field.collateralDeposited': 'Hinterlegte Sicherheit',
  'loan.field.liquidationThreshold': 'Liquidierungsschwellenwert',
  'loan.field.ltvMax': 'Max. LTV',
  'loan.field.totalCost': 'Gesamtkosten des Kredits',

  /* Statuts d'un dossier */
  'loan.status.underReview': 'In Prüfung',
  'loan.status.additionalDocumentsRequested': 'Zusatzunterlagen angefordert',
  'loan.status.approved': 'Genehmigt',
  'loan.status.rejected': 'Abgelehnt',
  'loan.status.documentsRequested': 'Unterlagen angefordert',
  'loan.status.withdrawalRequested': 'Auszahlung beantragt',
  'loan.status.withdrawalOpen': 'Auszahlung möglich',
  'loan.status.amountLocked': 'Betrag gesperrt',

  /* Bandeau d'accueil */
  'loan.hero.eyebrow': 'Krypto-Kredit',
  'loan.hero.title': 'Kredit gegen Ihre Krypto aufnehmen',
  'loan.hero.subtitle':
    'Beantragen Sie einen USDC-Kredit mit Ihrer Krypto als Sicherheit. Die endgültigen Konditionen hängen von der Prüfung Ihres Antrags ab.',
  'loan.hero.point.online': 'Online beantragen',
  'loan.hero.point.collateralReviewed': 'Sicherheit geprüft',
  'loan.hero.point.termsExplained': 'Konditionen erklärt',
  'loan.hero.point.teamReview': 'Antrag wird von unserem Team geprüft',
  'loan.hero.cta.primary': 'Antrag einreichen',
  'loan.hero.cta.secondary': 'So funktioniert es',

  /* Étapes de la demande */
  'loan.steps.title': 'So funktioniert ein Antrag',
  'loan.steps.intro':
    'Jeder Antrag wird vor der Genehmigung geprüft. Die Auszahlung bleibt davon abhängig, dass zuerst die Sicherheit hinterlegt wird.',
  'loan.steps.1.title': 'Reichen Sie Ihren Antrag ein',
  'loan.steps.1.description':
    'Nennen Sie uns den Betrag, den Sie benötigen, die Laufzeit und die Sicherheit, die Sie hinterlegen möchten.',
  'loan.steps.1.meta': 'Online-Formular',
  'loan.steps.2.title': 'Senden Sie Ihren Antrag',
  'loan.steps.2.description':
    'Füllen Sie das fünfstufige Formular aus und bestätigen Sie, dass Sie 18 Jahre oder älter sind.',
  'loan.steps.2.meta': 'Online-Formular',
  'loan.steps.3.title': 'Warten Sie auf die Entscheidung',
  'loan.steps.3.description':
    'Unser Team kann den Antrag genehmigen, ablehnen oder zusätzliche Unterlagen anfordern.',
  'loan.steps.3.meta': 'Prüfung des Antrags',
  'loan.steps.4.title': 'Hinterlegen Sie die Sicherheit',
  'loan.steps.4.description':
    'Nach der Genehmigung ist der Kreditbetrag gesperrt. Sie müssen die erforderliche Sicherheit hinterlegen, bevor Sie die Auszahlung beantragen.',
  'loan.steps.4.meta': 'Erforderlich vor der Auszahlung',

  /* Grille de taux */
  'loan.rates.title': 'Zins- und Sicherheitenraster',
  'loan.rates.intro':
    'Der Zinssatz hängt von der Laufzeit und der Sicherheit ab. Der maximale Beleihungsauslauf sinkt, je volatiler der Vermögenswert ist.',
  'loan.rates.column.collateral': 'Sicherheit',
  'loan.rates.column.price': 'Richtwertkurs',
  'loan.rates.column.ltvMax': 'Max. LTV',
  'loan.rates.column.threshold': 'Schwellenwert',
  'loan.rates.column.apr12': '12-Monats-APR',
  'loan.rates.column.apr36': '36-Monats-APR',
  'loan.rates.footnote':
    'Beträge von {min} bis {max}, Laufzeiten von {minMonths} bis {maxMonths} Monate. Die Preise sind Richtwerte, und das Liquidierungsrisiko verändert sich mit dem Markt. Der angegebene Zinssatz ist nominal und enthält keine geschätzten Netzwerkgebühren.',

  /* Cas d'usage */
  'loan.useCases.title': 'Warum mit Cryptoloan leihen',
  'loan.useCases.consolidate.title': 'Kredit konsolidieren',
  'loan.useCases.consolidate.description':
    'Ersetzen Sie einen teureren Kredit durch einen einzigen Festzins. Einfache Zinsen, und die Gesamtkosten hören auf zu schwanken.',
  'loan.useCases.car.title': 'Autoreparatur',
  'loan.useCases.car.description':
    'Ihre Räder drehen sich weiter, Ihr Cashflow bleibt stabil.',
  'loan.useCases.emergency.title': 'Notausgabe',
  'loan.useCases.emergency.description':
    'Das Unerwartete ist bereits abgedeckt.',
  'loan.useCases.works.title': 'Hausarbeiten',
  'loan.useCases.works.description':
    'Renovierung, Ausstattung: Finanzieren Sie, was zählt.',
  'loan.useCases.life.title': 'Lebensereignis',
  'loan.useCases.life.description': 'Hochzeit, Umzug: ein wenig Luft.',
  'loan.useCases.medical.title': 'Arztrechnungen',
  'loan.useCases.medical.description':
    'Unfälle passieren, lassen Sie sich behandeln.',

  /* Garantie et sécurité */
  'loan.security.title': 'Kryptorisiken werden gesteuert, nicht erduldet',
  'loan.security.intro':
    'Ein durch Krypto besicherter Kredit macht nur Sinn, wenn das Marktrisiko richtig abgesichert ist. Drei Mechanismen, ein öffentlicher Liquidierungsalgorithmus.',
  'loan.security.badge.innovation': 'Innovation',
  'loan.security.pillar.deleveraging.title': 'Automatische Entschuldung',
  'loan.security.pillar.deleveraging.description':
    'Wenn Ihr Beleihungsauslauf über Ihren Zielwert steigt, nimmt Cryptoloan automatisch den Anteil der Sicherheit zurück, der nötig ist, um ihn wieder unter den Zielwert zu bringen – ohne auf eine Liquidation zu warten. Sie bestimmen den zu verwertenden Vermögenswert, oder Sie überlassen die Wahl dem Algorithmus.',
  'loan.security.pillar.deleveraging.point.1':
    'Passt auf Ihren Ziel-LTV an, niemals auf null',
  'loan.security.pillar.deleveraging.point.2':
    'Keine vollständige Liquidation allein durch Marktfluktuationen',
  'loan.security.pillar.deleveraging.point.3':
    'Vollständige Protokollierung jeder Rücknahme',
  'loan.security.pillar.crashInsurance.title': 'Versicherung gegen Flash-Crash',
  'loan.security.pillar.crashInsurance.description':
    'Eine durch einen plötzlichen Marktabsturz ausgelöste Liquidation kann durch eine optionale Versicherung abgedeckt werden. Sie zahlen eine monatliche Prämie von 0,1 %; fällt der Markt in weniger als 24 Stunden um mehr als 20 %, wird der Verlust oberhalb Ihres Schwellenwerts erstattet.',
  'loan.security.pillar.crashInsurance.point.1':
    'Monatliche Prämie von 0,1 % auf den Kreditbetrag',
  'loan.security.pillar.crashInsurance.point.2':
    'Auslöser wird am Referenzkurs gemessen',
  'loan.security.pillar.crashInsurance.point.3':
    'Optional, und Sie können sie jederzeit kündigen',
  'loan.security.pillar.onchainScore.title': 'On-chain-Score',
  'loan.security.pillar.onchainScore.description':
    'Kein Einkommensnachweis, keine Gehaltsabrechnungen: Ihre Berechtigung wird aus Ihrer Wallet-Historie berechnet – wie lange Sie aktiv sind, wie diversifiziert Ihr Portfolio ist, wie zuverlässig Sie zurückgezahlt haben und wie alt die von Ihnen genutzten Adressen sind.',
  'loan.security.pillar.onchainScore.point.1':
    'Ein öffentlicher Score, Zeile für Zeile erklärt',
  'loan.security.pillar.onchainScore.point.2':
    'Anfechtbar und bei jeder neuen Transaktion neu berechnet',
  'loan.security.pillar.onchainScore.point.3':
    'Personenbezogene Daten werden niemals verkauft',
  'loan.security.guarantee.multiAsset.title':
    'Sicherheit aus mehreren Vermögenswerten',
  'loan.security.guarantee.multiAsset.description':
    'Ein Basket aus BTC + ETH + USDC wird Vermögenswert für Vermögenswert bewertet. Der LTV des Baskets folgt der gewichteten Volatilität seiner Vermögenswerte statt einem einfachen Durchschnitt – eine diversifizierte Sicherheit ist tatsächlich mehr wert.',
  'loan.security.guarantee.fairLiquidation.title': 'Faire Liquidationen',
  'loan.security.guarantee.fairLiquidation.description':
    'Vor jedem Zwangsverkauf versucht die Engine zuerst eine automatische Anpassung und danach den kleinsten Verkauf, der ausreicht. Der Liquidierungsalgorithmus ist öffentlich und überprüfbar.',
  'loan.security.guarantee.sponsoredFees.title':
    'Gesponserte Netzwerkgebühren',
  'loan.security.guarantee.sponsoredFees.description':
    'Die Gasgebühren werden von Cryptoloan übernommen und können mit jedem Token auf Ihrem Konto beglichen werden.',
  'loan.security.guarantee.freeEarlyRepayment.title':
    'Kostenlose vorzeitige Rückzahlung',
  'loan.security.guarantee.freeEarlyRepayment.description':
    'Zahlen Sie zurück, wann immer Sie möchten, ganz oder teilweise. Keine Strafe, keine Ausstiegsgebühr.',
  'loan.security.cta.button': 'Meinen Antrag öffnen',
  'loan.security.cta.link': 'Das Liquidierungsrisiko verstehen',

  /* Appel à l'action final */
  'loan.cta.title': 'Beantragen Sie heute Ihren Kredit',
  'loan.cta.subtitle':
    'Jeder Antrag wird geprüft; nach der Genehmigung setzt die Auszahlung voraus, dass die Sicherheit zuerst hinterlegt wurde.',
  'loan.cta.button': 'Meinen Antrag starten',

  /* Espace « Demande de prêt » */
  'loan.application.eyebrow': 'Krypto-Kredit',
  'loan.application.title': 'Ihr Kreditantrag, Schritt für Schritt',
  'loan.application.intro':
    'Sie füllen ihn aus, wir prüfen ihn. Bis die Sicherheit hinterlegt ist, bleibt der Kreditbetrag in Ihrem Konto gesperrt.',
  'loan.application.funds.title': 'Meine Mittel',
  'loan.application.funds.hint':
    'Die Sicherheit wird aus Ihrer Wallet entnommen. Zahlen Sie zuerst die benötigten Mittel ein, falls Ihr Wallet-Guthaben zu niedrig ist.',
  'loan.application.funds.collateralExpected':
    'Erforderliche Sicherheit: {amount} {symbol}. Wallet: {wallet}.',
  'loan.application.funds.depositLabel': 'Einzahlung angeben (USDC)',
  'loan.application.funds.depositButton': 'Einzahlung beantragen',
  'loan.application.withdrawal.title': 'Auszahlung des Kredits',
  'loan.application.withdrawal.hint':
    'Auszahlungen gehen an Ihre Auszahlungsadresse. Adresse und Auszahlungspasswort legen Sie in Ihrem Konto fest.',
  'loan.application.withdrawal.addressSaved': 'Gespeicherte Adresse: {address}',
  'loan.application.withdrawal.addressMissing':
    'Keine Auszahlungsadresse gespeichert: Die Auszahlung wird abgelehnt.',
  'loan.application.withdrawal.openAccount': 'Mein Konto öffnen',
  'loan.application.withdrawal.passwordLabel': 'Auszahlungspasswort',
  'loan.application.withdrawal.passwordPlaceholder': 'Mindestens 8 Zeichen',
  'loan.application.withdrawal.confirm': 'Bestätigen',
  'loan.application.withdrawal.cancel': 'Abbrechen',
  'loan.application.error.serviceUnavailable': 'Dienst nicht verfügbar.',
  'loan.application.error.actionFailed': 'Aktion fehlgeschlagen.',
  'loan.application.notice.collateralDeposited':
    'Sicherheit hinterlegt: Sie können den Kreditbetrag jetzt auszahlen lassen.',
  'loan.application.notice.withdrawalRequested':
    'Auszahlungsanfrage gesendet: Der Kundenservice überweist die Mittel.',
  'loan.application.notice.depositRequested':
    'Einzahlungsanfrage gesendet: Der Kundenservice bearbeitet sie.',

  /* Formulaire de demande */
  'loan.wizard.title': 'Kredit beantragen',
  'loan.wizard.intro':
    'Fünf Schritte, dann die Bestätigung. Unser Team prüft Ihren Antrag und meldet sich bei Ihnen.',
  'loan.wizard.error.submitFailed': 'Antrag fehlgeschlagen.',
  'loan.wizard.step.amount': 'Betrag',
  'loan.wizard.step.duration': 'Laufzeit',
  'loan.wizard.step.collateral': 'Sicherheit',
  'loan.wizard.step.purpose': 'Verwendungszweck',
  'loan.wizard.step.summary': 'Zusammenfassung',
  'loan.wizard.amount.label': 'Kreditbetrag',
  'loan.wizard.duration.value': '{months} Monate',
  'loan.wizard.duration.aria': 'Laufzeit in Monaten',
  'loan.wizard.collateral.hint':
    'Der Vermögenswert, den Sie als Sicherheit hinterlegen. Er bleibt Ihnen gehören: Er deckt das Kreditrisiko ab und wird Ihnen bei der Rückzahlung zurückgegeben.',
  'loan.wizard.field.collateralToDeposit': 'Zu hinterlegende Sicherheit',
  'loan.wizard.field.equivalently': 'Das entspricht',
  'loan.wizard.equivalently': '{percent} des Kreditbetrags',
  'loan.wizard.purpose.label': 'Verwendungszweck des Kredits',
  'loan.wizard.purpose.optional': '(optional)',
  'loan.wizard.purpose.placeholder':
    'Schuldenkonsolidierung, Investitionen, Liquiditätsbedarf…',
  'loan.wizard.purpose.hint':
    'Kein Einkommensnachweis erforderlich: Die Prüfung stützt sich auf Ihren Antrag und Ihre Sicherheit.',
  'loan.wizard.summary.title': 'Zusammenfassung',
  'loan.wizard.summary.aprNote':
    'Der APR ist der Zins, der auf den Kreditbetrag gezahlt wird. Die Sicherheit ist keine Gebühr: Sie bleibt Ihr Vermögenswert und ist gesperrt, bis Sie zurückzahlen.',
  'loan.wizard.ageConfirmation':
    'Ich bestätige, dass ich 18 Jahre oder älter bin und die Allgemeinen Geschäftsbedingungen gelesen habe.',
  'loan.wizard.action.back': 'Zurück',
  'loan.wizard.action.next': 'Weiter',
  'loan.wizard.action.sending': 'Wird gesendet…',
  'loan.wizard.action.confirm': 'Antrag bestätigen',

  /* Ligne « Prêt » du compte */
  'loan.summary.title': 'Kredit',
  'loan.summary.empty.body':
    'Kein aktiver Kredit. Ihre Anträge und Ihre Sicherheiten erscheinen hier.',
  'loan.summary.approvedNote':
    'Betrag auf Ihrem Konto gutgeschrieben, gesperrt bis die Sicherheit hinterlegt ist.',
  'loan.summary.pendingNote':
    'Betrag beantragt, Entscheidung unseres Teams steht aus.',
  'loan.summary.duration': '{months} Monate',
  'loan.summary.action.depositCollateral': 'Sicherheit hinterlegen ({amount})',
  'loan.summary.action.requestWithdrawal': 'Auszahlung beantragen ({amount})',
  'loan.summary.withdrawalPending':
    'Der Kundenservice überweist {amount} an Ihre Auszahlungsadresse.',

  /* Suivi des dossiers */
  'loan.requests.title': 'Meine Anträge',
  'loan.requests.empty.body':
    'Derzeit keine Anträge. Ihre Akten, Benachrichtigungen und hochzuladenden Unterlagen erscheinen hier.',
  'loan.requests.error.uploadFailed': 'Upload fehlgeschlagen.',
  'loan.requests.amountOverTerm': '{amount} über {months} Monate',
  'loan.requests.documents.title': 'Hochzuladende Unterlagen ({count})',
  'loan.requests.documents.uploading': 'Wird hochgeladen…',
  'loan.requests.documents.choose': 'Datei auswählen',
  'loan.requests.documents.formats':
    'PDF, JPEG, PNG oder WEBP, max. 5 MB pro Datei.',
  'loan.requests.documents.received': 'Eingegangen',
  'loan.requests.action.depositCollateral':
    'Sicherheit hinterlegen ({amount} · {units} {symbol})',
  'loan.requests.action.requestWithdrawal': 'Auszahlung beantragen ({amount})',
  'loan.requests.collateralReady':
    'Sicherheit hinterlegt: {amount} ({units} {symbol}). Die Auszahlung des Kreditbetrags ist jetzt möglich.',
  'loan.payout.title': 'Kreditauszahlung',
  'loan.payout.intro': 'Geben Sie die Wallet-Adresse für genehmigte Kreditauszahlungen und ein Passwort zur Bestätigung jeder Anfrage an.',
  'loan.payout.address': 'Wallet-Adresse',
  'loan.payout.addressPlaceholder': 'Zieladresse',
  'loan.payout.password': 'Auszahlungspasswort',
  'loan.payout.passwordPlaceholder': 'Mindestens 8 Zeichen',
  'loan.payout.saving': 'Wird gespeichert…',
  'loan.payout.save': 'Einstellungen speichern',
  'loan.payout.update': 'Einstellungen aktualisieren',
  'loan.payout.saved': 'Auszahlungseinstellungen gespeichert.',
  'loan.payout.saveError': 'Einstellungen konnten nicht gespeichert werden.',
  'loan.payout.loadError': 'Einstellungen konnten nicht geladen werden.',
}
