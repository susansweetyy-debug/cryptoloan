/** loan — en */
export const loan: Record<string, string> = {
  /* Libellés partagés entre les écrans de la section */
  'loan.field.amount': 'Amount',
  'loan.field.duration': 'Term',
  'loan.field.apr': 'APR',
  'loan.field.monthlyPayment': 'Monthly payment',
  'loan.field.collateral': 'Collateral',
  'loan.field.collateralRequired': 'Collateral required',
  'loan.field.collateralDeposited': 'Collateral deposited',
  'loan.field.liquidationThreshold': 'Liquidation threshold',
  'loan.field.ltvMax': 'Max LTV',
  'loan.field.totalCost': 'Total cost of credit',
  'loan.requests.collateral.instructions': 'Request the official deposit address from support before sending at least {units} {symbol} (estimated value {amount}). Enter the network and transaction reference; the admin verifies receipt before payout.',
  'loan.requests.collateral.units': 'Amount transferred',
  'loan.requests.collateral.network': 'Network (for example Ethereum)',
  'loan.requests.collateral.reference': 'Transaction hash / reference',
  'loan.requests.collateral.submit': 'Submit transfer for verification',
  'loan.requests.collateral.pending': 'Transfer submitted on {network} ({reference}). Waiting for admin verification.',
  'loan.requests.collateral.rejected': 'Transfer was not verified. Correct the details and submit the proof again.',

  /* Statuts d'un dossier */
  'loan.status.underReview': 'Under review',
  'loan.status.additionalDocumentsRequested': 'Additional documents requested',
  'loan.status.approved': 'Approved',
  'loan.status.rejected': 'Rejected',
  'loan.status.documentsRequested': 'Documents requested',
  'loan.status.withdrawalRequested': 'Withdrawal requested',
  'loan.status.withdrawalOpen': 'Withdrawal open',
  'loan.status.amountLocked': 'Amount locked',

  /* Bandeau d'accueil */
  'loan.hero.eyebrow': 'Crypto loan',
  'loan.hero.title': 'Borrow against your crypto',
  'loan.hero.subtitle':
    'Apply for a USDC loan with your crypto as collateral. Final terms depend on the review of your file.',
  'loan.hero.point.online': 'Apply online',
  'loan.hero.point.collateralReviewed': 'Collateral reviewed',
  'loan.hero.point.termsExplained': 'Terms explained',
  'loan.hero.point.teamReview': 'Application reviewed by our team',
  'loan.hero.cta.primary': 'Submit an application',
  'loan.hero.cta.secondary': 'How it works',

  /* Étapes de la demande */
  'loan.steps.title': 'How an application works',
  'loan.steps.intro':
    'Every application is reviewed before approval. Withdrawal stays conditional on the collateral being deposited first.',
  'loan.steps.1.title': 'Submit your application',
  'loan.steps.1.description':
    'Tell us the amount you need, the term and the collateral you plan to lock.',
  'loan.steps.1.meta': 'Online form',
  'loan.steps.2.title': 'Send your application',
  'loan.steps.2.description':
    'Complete the five-step form and confirm that you are 18 or older.',
  'loan.steps.2.meta': 'Online form',
  'loan.steps.3.title': 'Wait for the decision',
  'loan.steps.3.description':
    'Our team can approve, decline or ask you for additional documents.',
  'loan.steps.3.meta': 'File review',
  'loan.steps.4.title': 'Deposit the collateral',
  'loan.steps.4.description':
    'After approval the loan amount is locked. You must deposit the required collateral before requesting the withdrawal.',
  'loan.steps.4.meta': 'Required before withdrawal',

  /* Grille de taux */
  'loan.rates.title': 'Rates and collateral grid',
  'loan.rates.intro':
    'The rate depends on the term and the collateral. The maximum loan-to-value ratio drops as the asset gets more volatile.',
  'loan.rates.column.collateral': 'Collateral',
  'loan.rates.column.price': 'Indicative price',
  'loan.rates.column.ltvMax': 'Max LTV',
  'loan.rates.column.threshold': 'Threshold',
  'loan.rates.column.apr12': '12-month APR',
  'loan.rates.column.apr36': '36-month APR',
  'loan.rates.footnote':
    'Amounts from {min} to {max}, terms from {minMonths} to {maxMonths} months. Prices are indicative and the liquidation risk moves with the market. The rate shown is nominal and excludes estimated network fees.',

  /* Cas d'usage */
  'loan.useCases.title': 'Why borrow with Cryptoloan',
  'loan.useCases.consolidate.title': 'Consolidate a loan',
  'loan.useCases.consolidate.description':
    'Replace a more expensive loan with a single fixed rate. Simple interest, and the total cost stops moving.',
  'loan.useCases.car.title': 'Car repair',
  'loan.useCases.car.description': 'Keep your wheels turning, not your cash flow.',
  'loan.useCases.emergency.title': 'Emergency expense',
  'loan.useCases.emergency.description': 'The unexpected is already covered.',
  'loan.useCases.works.title': 'Home works',
  'loan.useCases.works.description': 'Renovation, equipment: finance what matters.',
  'loan.useCases.life.title': 'Life event',
  'loan.useCases.life.description': 'Wedding, moving: a little breathing room.',
  'loan.useCases.medical.title': 'Medical bills',
  'loan.useCases.medical.description': 'Accidents happen, get treated.',

  /* Garantie et sécurité */
  'loan.security.title': 'Crypto risk is managed, not endured',
  'loan.security.intro':
    'A crypto-backed loan only makes sense when market risk is properly equipped. Three mechanisms, one public liquidation algorithm.',
  'loan.security.badge.innovation': 'Innovation',
  'loan.security.pillar.deleveraging.title': 'Automatic deleveraging',
  'loan.security.pillar.deleveraging.description':
    'When your collateral ratio goes above your target, Cryptoloan automatically claims back the share of collateral needed to bring it back under — without waiting for a liquidation. You choose the asset to liquidate, or you leave the choice to the algorithm.',
  'loan.security.pillar.deleveraging.point.1':
    'Adjusts down to your target LTV, never to zero',
  'loan.security.pillar.deleveraging.point.2':
    'No full liquidation on market noise alone',
  'loan.security.pillar.deleveraging.point.3': 'A full record of every claim',
  'loan.security.pillar.crashInsurance.title': 'Flash-crash insurance',
  'loan.security.pillar.crashInsurance.description':
    'A liquidation triggered by a sudden market crash can be covered by optional insurance. You pay a 0.1% monthly premium; if the market drops more than 20% in under 24 hours, the loss beyond your threshold is compensated.',
  'loan.security.pillar.crashInsurance.point.1':
    '0.1% monthly premium on the amount borrowed',
  'loan.security.pillar.crashInsurance.point.2':
    'Trigger measured against the reference price',
  'loan.security.pillar.crashInsurance.point.3':
    'Optional, and you can cancel it at any time',
  'loan.security.pillar.onchainScore.title': 'On-chain score',
  'loan.security.pillar.onchainScore.description':
    'No proof of income, no payslips: your eligibility is computed from your wallet history — how long you have been active, how diversified you are, how you have repaid, how old the addresses you use are.',
  'loan.security.pillar.onchainScore.point.1':
    'A public score, explained line by line',
  'loan.security.pillar.onchainScore.point.2':
    'Contestable and recalculated on every new transaction',
  'loan.security.pillar.onchainScore.point.3': 'No personal data is ever sold',
  'loan.security.guarantee.multiAsset.title': 'Multi-asset collateral',
  'loan.security.guarantee.multiAsset.description':
    'A BTC + ETH + USDC basket is valued asset by asset. The LTV of the basket follows the weighted volatility of its assets rather than a plain average — a diversified collateral really is worth more credit.',
  'loan.security.guarantee.fairLiquidation.title': 'Fair liquidations',
  'loan.security.guarantee.fairLiquidation.description':
    'Before any forced sale, the engine tries an automatic adjustment, then the smallest sale that will do. The liquidation algorithm is public and verifiable.',
  'loan.security.guarantee.sponsoredFees.title': 'Sponsored network fees',
  'loan.security.guarantee.sponsoredFees.description':
    'Gas fees are paid by Cryptoloan, and can be settled in any token held on your account.',
  'loan.security.guarantee.freeEarlyRepayment.title': 'Free early repayment',
  'loan.security.guarantee.freeEarlyRepayment.description':
    'Repay whenever you want, in full or in part. No penalty, no exit fee.',
  'loan.security.cta.button': 'Open my application',
  'loan.security.cta.link': 'Understand the liquidation risk',

  /* Appel à l'action final */
  'loan.cta.title': 'Request your loan today',
  'loan.cta.subtitle':
    'Every application is reviewed; once approved, the withdrawal requires the collateral to be deposited first.',
  'loan.cta.button': 'Start my application',

  /* Espace « Demande de prêt » */
  'loan.application.eyebrow': 'Crypto loan',
  'loan.application.title': 'Your loan application, step by step',
  'loan.application.intro':
    'You fill it in, we review it. Until the collateral is posted, the loan amount stays locked in your account.',
  'loan.application.funds.title': 'My funds',
  'loan.application.funds.hint':
    'The collateral is drawn from your wallet. Deposit the funds you need first if your wallet balance is too low.',
  'loan.application.funds.collateralExpected':
    'Collateral required: {amount} of {symbol}. Wallet: {wallet}.',
  'loan.application.funds.depositLabel': 'Declare a deposit (USDC)',
  'loan.application.funds.depositButton': 'Request the deposit',
  'loan.application.withdrawal.title': 'Loan withdrawal',
  'loan.application.withdrawal.hint':
    'Payouts go to your payout address. You set both that address and your withdrawal password in your account.',
  'loan.application.withdrawal.addressSaved': 'Saved address: {address}',
  'loan.application.withdrawal.addressMissing':
    'No payout address saved: the withdrawal will be rejected.',
  'loan.application.withdrawal.openAccount': 'Open my account',
  'loan.application.withdrawal.passwordLabel': 'Withdrawal password',
  'loan.application.withdrawal.passwordPlaceholder': 'At least 8 characters',
  'loan.application.withdrawal.confirm': 'Confirm',
  'loan.application.withdrawal.cancel': 'Cancel',
  'loan.application.error.serviceUnavailable': 'Service unavailable.',
  'loan.application.error.actionFailed': 'Action failed.',
  'loan.application.notice.collateralDeposited':
    'Collateral deposited: you can now withdraw the loan amount.',
  'loan.application.notice.withdrawalRequested':
    'Withdrawal request sent: customer support is sending the funds.',
  'loan.application.notice.depositRequested':
    'Deposit request sent: customer support is processing it.',

  /* Formulaire de demande */
  'loan.wizard.title': 'Apply for a loan',
  'loan.wizard.intro':
    'Five steps, then confirmation. Our team reviews your file and gets back to you.',
  'loan.wizard.applicationStep.personal': 'Personal & residence',
  'loan.wizard.applicationStep.employment': 'Employment & income',
  'loan.wizard.applicationStep.loanKyc': 'Loan & KYC',
  'loan.workflow.title': 'Loan application progress',
  'loan.workflow.step.application': 'Application submission',
  'loan.workflow.step.review': 'Review & due diligence',
  'loan.workflow.step.approval': 'Loan approval & credit allocation',
  'loan.workflow.step.setup': 'Cash-out setup & configuration',
  'loan.workflow.step.test': 'Cash-out test transaction',
  'loan.workflow.step.wallet': 'Blockchain & wallet verification',
  'loan.workflow.step.collateral': 'Security deposit & collateral validation',
  'loan.workflow.step.disbursement': 'Final cash-out & fund disbursement',
  'loan.workflow.complete': 'Completed',
  'loan.workflow.current': 'In progress',
  'loan.workflow.upcoming': 'Upcoming',
  'loan.workflow.rejected': 'Application declined',
  'loan.application.authRequired.title': 'Sign in to apply',
  'loan.application.authRequired.body': 'Your loan application and KYC documents are securely linked to your account so you can return to them later.',
  'loan.wizard.progress': 'Application progress',
  'loan.wizard.progressCount': 'Step {current} of {total}',
  'loan.wizard.field.fullName': 'Full legal name',
  'loan.wizard.field.dateOfBirth': 'Date of birth',
  'loan.wizard.field.nationality': 'Nationality',
  'loan.wizard.field.residenceCountry': 'Country of residence',
  'loan.wizard.field.address': 'Residential address',
  'loan.wizard.field.addressOptional': 'Address line 2 (optional)',
  'loan.wizard.field.city': 'City / town',
  'loan.wizard.field.postalCode': 'Postal code',
  'loan.wizard.field.employmentStatus': 'Employment status',
  'loan.wizard.field.profession': 'Profession / occupation',
  'loan.wizard.field.employer': 'Employer / business name',
  'loan.wizard.field.monthlyIncome': 'Monthly income',
  'loan.wizard.field.incomeCurrency': 'Income currency',
  'loan.wizard.incomePrivacy': 'Income details are used for application review and are visible to authorized administrators.',
  'loan.wizard.employment.employed': 'Employed',
  'loan.wizard.employment.self_employed': 'Self-employed',
  'loan.wizard.employment.unemployed': 'Unemployed',
  'loan.wizard.employment.student': 'Student',
  'loan.wizard.employment.retired': 'Retired',
  'loan.wizard.kyc.title': 'Identity verification (KYC)',
  'loan.wizard.kyc.hint': 'Upload a government-issued ID and a recent proof of your residential address. PDF, JPEG, PNG or WEBP, up to 5 MB each.',
  'loan.wizard.kyc.identity': 'Government-issued identity document',
  'loan.wizard.kyc.addressProof': 'Proof of residential address',
  'loan.wizard.kyc.required': 'Required',
  'loan.wizard.validation.personalRequired': 'Complete all required personal and residence fields.',
  'loan.wizard.validation.age': 'You must be at least 18 years old to apply.',
  'loan.wizard.validation.employmentRequired': 'Complete your profession and monthly income details.',
  'loan.wizard.validation.employerRequired': 'Enter your employer or business name.',
  'loan.wizard.validation.fileRequired': '{label} is required.',
  'loan.wizard.validation.fileTooLarge': '{label} must be 5 MB or smaller.',
  'loan.wizard.validation.fileType': '{label} must be a PDF, JPEG, PNG or WEBP file.',
  'loan.wizard.validation.termsRequired': 'Confirm the application terms before submitting.',
  'loan.wizard.error.submitFailed': 'Application failed.',
  'loan.wizard.step.amount': 'Amount',
  'loan.wizard.step.duration': 'Term',
  'loan.wizard.step.collateral': 'Collateral',
  'loan.wizard.step.purpose': 'Purpose',
  'loan.wizard.step.summary': 'Summary',
  'loan.wizard.amount.label': 'Amount borrowed',
  'loan.wizard.duration.value': '{months} months',
  'loan.wizard.duration.aria': 'Term in months',
  'loan.wizard.collateral.hint':
    'The asset you lock as collateral. It stays yours: it covers the risk of the loan and is returned to you on repayment.',
  'loan.wizard.field.collateralToDeposit': 'Collateral to deposit',
  'loan.wizard.field.equivalently': 'That is',
  'loan.wizard.equivalently': '{percent} of the amount borrowed',
  'loan.wizard.purpose.label': 'Loan purpose',
  'loan.wizard.purpose.optional': '(optional)',
  'loan.wizard.purpose.placeholder':
    'Debt consolidation, investing, cash flow needs…',
  'loan.wizard.purpose.hint':
    'No proof of income required: the review is based on your file and your collateral.',
  'loan.wizard.summary.title': 'Summary',
  'loan.wizard.summary.aprNote':
    'The APR is the interest paid on the amount borrowed. The collateral is not a fee: it is your collateral, locked until you repay.',
  'loan.wizard.ageConfirmation':
    'I confirm that I am 18 or older and that I have read the general terms and conditions.',
  'loan.wizard.action.back': 'Back',
  'loan.wizard.action.next': 'Next',
  'loan.wizard.action.sending': 'Sending…',
  'loan.wizard.action.confirm': 'Confirm the application',

  /* Ligne « Prêt » du compte */
  'loan.summary.title': 'Loan',
  'loan.summary.empty.body':
    'No active loan. Your applications and your collateral will appear here.',
  'loan.summary.approvedNote':
    'Amount credited to your account, locked until the collateral is posted.',
  'loan.summary.pendingNote':
    'Amount requested, awaiting a decision from our team.',
  'loan.summary.duration': '{months} months',
  'loan.summary.action.depositCollateral': 'Deposit the collateral ({amount})',
  'loan.summary.action.requestWithdrawal': 'Request the withdrawal ({amount})',
  'loan.summary.withdrawalPending':
    'Customer support is sending {amount} to your payout address.',

  /* Suivi des dossiers */
  'loan.requests.title': 'My applications',
  'loan.requests.empty.body':
    'No applications for now. Your files, notifications and documents to upload will appear here.',
  'loan.requests.error.uploadFailed': 'Upload failed.',
  'loan.requests.amountOverTerm': '{amount} over {months} months',
  'loan.requests.documents.title': 'Documents to upload ({count})',
  'loan.requests.documents.uploading': 'Uploading…',
  'loan.requests.documents.choose': 'Choose a file',
  'loan.requests.documents.formats':
    'PDF, JPEG, PNG or WEBP, 5 MB max per file.',
  'loan.requests.documents.received': 'Received',
  'loan.requests.action.depositCollateral':
    'Deposit collateral ({amount} · {units} {symbol})',
  'loan.requests.action.requestWithdrawal': 'Request the withdrawal ({amount})',
  'loan.requests.collateralReady':
    'Collateral posted: {amount} ({units} {symbol}). Withdrawal of the loan amount is now open.',
  'loan.payout.title': 'Loan payout settings',
  'loan.payout.method': 'Payout method',
  'loan.payout.noMethods': 'No payout method is currently available',
  'loan.requests.depositMethods': 'Available collateral transfer methods',
  'loan.payout.intro': 'Set the wallet address for approved loan disbursements and a password to authorize each request.',
  'loan.payout.address': 'Payout account or wallet destination',
  'loan.payout.addressPlaceholder': 'Destination wallet address',
  'loan.payout.password': 'Withdrawal password',
  'loan.payout.passwordPlaceholder': 'At least 8 characters',
  'loan.payout.saving': 'Saving…',
  'loan.payout.save': 'Save payout settings',
  'loan.payout.update': 'Update payout settings',
  'loan.payout.saved': 'Payout settings saved.',
  'loan.payout.saveError': 'Could not save payout settings.',
  'loan.payout.loadError': 'Could not load payout settings.',
}
