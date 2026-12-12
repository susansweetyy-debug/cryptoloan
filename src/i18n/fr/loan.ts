/** loan — fr */
export const loan: Record<string, string> = {
  /* Libellés partagés entre les écrans de la section */
  'loan.field.amount': 'Montant',
  'loan.field.duration': 'Durée',
  'loan.field.apr': 'APR',
  'loan.field.monthlyPayment': 'Mensualité',
  'loan.field.collateral': 'Garantie',
  'loan.field.collateralRequired': 'Garantie requise',
  'loan.field.collateralDeposited': 'Garantie déposée',
  'loan.field.liquidationThreshold': 'Seuil de liquidation',
  'loan.field.ltvMax': 'LTV max',
  'loan.field.totalCost': 'Coût total du crédit',
  'loan.requests.collateral.instructions': 'Demandez au support l’adresse officielle avant d’envoyer au moins {units} {symbol} (valeur estimée : {amount}). Indiquez le réseau et la référence de transaction ; l’admin vérifie la réception avant le versement.',
  'loan.requests.collateral.units': 'Montant transféré',
  'loan.requests.collateral.network': 'Réseau (par exemple Ethereum)',
  'loan.requests.collateral.reference': 'Hash / référence de transaction',
  'loan.requests.collateral.submit': 'Soumettre le transfert à vérification',
  'loan.requests.collateral.pending': 'Transfert signalé sur {network} ({reference}). En attente de vérification par l’admin.',
  'loan.requests.collateral.rejected': 'Le transfert n’a pas été vérifié. Corrigez les informations et soumettez une nouvelle preuve.',

  /* Statuts d'un dossier */
  'loan.status.underReview': 'En cours d\'examen',
  'loan.status.additionalDocumentsRequested': 'Documents supplémentaires demandés',
  'loan.status.approved': 'Approuvé',
  'loan.status.rejected': 'Refusé',
  'loan.status.documentsRequested': 'Documents demandés',
  'loan.status.withdrawalRequested': 'Retrait demandé',
  'loan.status.withdrawalOpen': 'Retrait ouvert',
  'loan.status.amountLocked': 'Montant verrouillé',

  /* Bandeau d'accueil */
  'loan.hero.eyebrow': 'Prêt crypto',
  'loan.hero.title': 'Empruntez sur vos cryptos',
  'loan.hero.subtitle':
    'Demandez un prêt en USDC en utilisant vos cryptos comme garantie. Les conditions finales dépendent de l\'examen de votre dossier.',
  'loan.hero.point.online': 'Demande en ligne',
  'loan.hero.point.collateralReviewed': 'Garantie examinée',
  'loan.hero.point.termsExplained': 'Conditions expliquées',
  'loan.hero.point.teamReview': 'Demande examinée par notre équipe',
  'loan.hero.cta.primary': 'Envoyer une demande',
  'loan.hero.cta.secondary': 'Comment ça marche',

  /* Étapes de la demande */
  'loan.steps.title': 'Comment se déroule une demande',
  'loan.steps.intro':
    'Chaque demande est examinée avant approbation. Le versement reste conditionné au dépôt préalable de la garantie.',
  'loan.steps.1.title': 'Envoyez votre demande',
  'loan.steps.1.description':
    'Indiquez-nous le montant dont vous avez besoin, la durée et la garantie que vous comptez bloquer.',
  'loan.steps.1.meta': 'Formulaire en ligne',
  'loan.steps.2.title': 'Transmettez votre demande',
  'loan.steps.2.description':
    'Remplissez le formulaire en cinq étapes et confirmez que vous avez 18 ans ou plus.',
  'loan.steps.2.meta': 'Formulaire en ligne',
  'loan.steps.3.title': 'Attendez la décision',
  'loan.steps.3.description':
    'Notre équipe peut approuver votre demande, la refuser ou vous demander des documents supplémentaires.',
  'loan.steps.3.meta': 'Examen du dossier',
  'loan.steps.4.title': 'Déposez la garantie',
  'loan.steps.4.description':
    'Après approbation, le montant du prêt est verrouillé. Vous devez déposer la garantie requise avant de demander le retrait.',
  'loan.steps.4.meta': 'Requise avant le retrait',

  /* Grille de taux */
  'loan.rates.title': 'Grille des taux et des garanties',
  'loan.rates.intro':
    'Le taux dépend de la durée et de la garantie. Le ratio maximal de prêt sur valeur diminue à mesure que l\'actif devient plus volatil.',
  'loan.rates.column.collateral': 'Garantie',
  'loan.rates.column.price': 'Prix indicatif',
  'loan.rates.column.ltvMax': 'LTV max',
  'loan.rates.column.threshold': 'Seuil',
  'loan.rates.column.apr12': 'APR 12 mois',
  'loan.rates.column.apr36': 'APR 36 mois',
  'loan.rates.footnote':
    'Montants de {min} à {max}, durées de {minMonths} à {maxMonths} mois. Les prix sont indicatifs et le risque de liquidation évolue avec le marché. Le taux affiché est nominal et exclut les frais de réseau estimés.',

  /* Cas d'usage */
  'loan.useCases.title': 'Pourquoi emprunter avec Cryptoloan',
  'loan.useCases.consolidate.title': 'Consolider un prêt',
  'loan.useCases.consolidate.description':
    'Remplacez un prêt plus coûteux par un taux fixe unique. Un intérêt simple, et un coût total qui ne bouge plus.',
  'loan.useCases.car.title': 'Réparation de voiture',
  'loan.useCases.car.description': 'Faites tourner vos roues, pas votre trésorerie.',
  'loan.useCases.emergency.title': 'Dépense imprévue',
  'loan.useCases.emergency.description': 'L\'inattendu est déjà couvert.',
  'loan.useCases.works.title': 'Travaux de maison',
  'loan.useCases.works.description': 'Rénovation, équipement : financez ce qui compte.',
  'loan.useCases.life.title': 'Événement de vie',
  'loan.useCases.life.description': 'Mariage, déménagement : un peu d\'air.',
  'loan.useCases.medical.title': 'Frais médicaux',
  'loan.useCases.medical.description': 'Les accidents arrivent, faites-vous soigner.',

  /* Garantie et sécurité */
  'loan.security.title': 'Le risque crypto se gère, il ne se subit pas',
  'loan.security.intro':
    'Un prêt adossé aux cryptos n\'a de sens que si le risque de marché est correctement outillé. Trois mécanismes, un algorithme de liquidation public.',
  'loan.security.badge.innovation': 'Innovation',
  'loan.security.pillar.deleveraging.title': 'Délévéraging automatique',
  'loan.security.pillar.deleveraging.description':
    'Lorsque votre ratio de garantie dépasse votre cible, Cryptoloan récupère automatiquement la part de garantie nécessaire pour le ramener sous ce seuil, sans attendre une liquidation. Vous choisissez l\'actif à liquider, ou vous confiez ce choix à l\'algorithme.',
  'loan.security.pillar.deleveraging.point.1':
    'Ajuste jusqu\'à votre LTV cible, jamais jusqu\'à zéro',
  'loan.security.pillar.deleveraging.point.2':
    'Aucune liquidation complète due au seul bruit de marché',
  'loan.security.pillar.deleveraging.point.3':
    'Un enregistrement complet de chaque prélèvement',
  'loan.security.pillar.crashInsurance.title': 'Assurance krach éclair',
  'loan.security.pillar.crashInsurance.description':
    'Une liquidation déclenchée par un krach soudain peut être couverte par une assurance facultative. Vous payez une prime mensuelle de 0,1 % ; si le marché recule de plus de 20 % en moins de 24 heures, la perte au-delà de votre seuil est indemnisée.',
  'loan.security.pillar.crashInsurance.point.1':
    'Prime mensuelle de 0,1 % sur le montant emprunté',
  'loan.security.pillar.crashInsurance.point.2':
    'Déclenchement mesuré par rapport au prix de référence',
  'loan.security.pillar.crashInsurance.point.3':
    'Facultative, et résiliable à tout moment',
  'loan.security.pillar.onchainScore.title': 'Score on-chain',
  'loan.security.pillar.onchainScore.description':
    'Aucun justificatif de revenus, aucun bulletin de salaire : votre éligibilité est calculée à partir de l\'historique de votre portefeuille — depuis combien de temps vous êtes actif, quel est votre degré de diversification, comment vous avez remboursé, quel est l\'âge des adresses que vous utilisez.',
  'loan.security.pillar.onchainScore.point.1':
    'Un score public, expliqué ligne par ligne',
  'loan.security.pillar.onchainScore.point.2':
    'Contestable et recalculé à chaque nouvelle transaction',
  'loan.security.pillar.onchainScore.point.3':
    'Aucune donnée personnelle n\'est jamais vendue',
  'loan.security.guarantee.multiAsset.title': 'Garantie multi-actifs',
  'loan.security.guarantee.multiAsset.description':
    'Un panier BTC + ETH + USDC est valorisé actif par actif. Le LTV du panier suit la volatilité pondérée de ses actifs plutôt qu\'une simple moyenne : une garantie diversifiée vaut effectivement plus de crédit.',
  'loan.security.guarantee.fairLiquidation.title': 'Liquidations équitables',
  'loan.security.guarantee.fairLiquidation.description':
    'Avant toute vente forcée, le moteur tente d\'abord un ajustement automatique, puis la plus petite vente possible. L\'algorithme de liquidation est public et vérifiable.',
  'loan.security.guarantee.sponsoredFees.title': 'Frais de réseau sponsorisés',
  'loan.security.guarantee.sponsoredFees.description':
    'Les frais de gas sont payés par Cryptoloan et peuvent être réglés avec n\'importe quel token détenu sur votre compte.',
  'loan.security.guarantee.freeEarlyRepayment.title': 'Remboursement anticipé gratuit',
  'loan.security.guarantee.freeEarlyRepayment.description':
    'Remboursez quand vous le souhaitez, en totalité ou en partie. Aucune pénalité, aucun frais de sortie.',
  'loan.security.cta.button': 'Ouvrir ma demande',
  'loan.security.cta.link': 'Comprendre le risque de liquidation',

  /* Appel à l'action final */
  'loan.cta.title': 'Demandez votre prêt aujourd\'hui',
  'loan.cta.subtitle':
    'Chaque demande est examinée ; une fois approuvée, le retrait exige le dépôt préalable de la garantie.',
  'loan.cta.button': 'Commencer ma demande',

  /* Espace « Demande de prêt » */
  'loan.application.eyebrow': 'Prêt crypto',
  'loan.application.title': 'Votre demande de prêt, étape par étape',
  'loan.application.intro':
    'Vous remplissez, nous examinons. Tant que la garantie n\'est pas déposée, le montant du prêt reste verrouillé dans votre compte.',
  'loan.application.funds.title': 'Mes fonds',
  'loan.application.funds.hint':
    'La garantie est prélevée sur votre portefeuille. Déposez d\'abord les fonds nécessaires si le solde de votre portefeuille est insuffisant.',
  'loan.application.funds.collateralExpected':
    'Garantie requise : {amount} de {symbol}. Portefeuille : {wallet}.',
  'loan.application.funds.depositLabel': 'Déclarer un dépôt (USDC)',
  'loan.application.funds.depositButton': 'Demander le dépôt',
  'loan.application.withdrawal.title': 'Versement du prêt',
  'loan.application.withdrawal.hint':
    'Les versements sont envoyés à votre adresse de versement. Vous définissez cette adresse et votre mot de passe de retrait dans votre compte.',
  'loan.application.withdrawal.addressSaved': 'Adresse enregistrée : {address}',
  'loan.application.withdrawal.addressMissing':
    'Aucune adresse de versement enregistrée : le retrait sera refusé.',
  'loan.application.withdrawal.openAccount': 'Ouvrir mon compte',
  'loan.application.withdrawal.passwordLabel': 'Mot de passe de retrait',
  'loan.application.withdrawal.passwordPlaceholder': 'Au moins 8 caractères',
  'loan.application.withdrawal.confirm': 'Confirmer',
  'loan.application.withdrawal.cancel': 'Annuler',
  'loan.application.error.serviceUnavailable': 'Service indisponible.',
  'loan.application.error.actionFailed': 'L\'action a échoué.',
  'loan.application.notice.collateralDeposited':
    'Garantie déposée : vous pouvez désormais retirer le montant du prêt.',
  'loan.application.notice.withdrawalRequested':
    'Demande de retrait envoyée : le service client envoie les fonds.',
  'loan.application.notice.depositRequested':
    'Demande de dépôt envoyée : le service client la traite.',

  /* Formulaire de demande */
  'loan.wizard.title': 'Demander un prêt',
  'loan.wizard.intro':
    'Cinq étapes, puis confirmation. Notre équipe examine votre dossier et vous répond.',
  'loan.wizard.applicationStep.personal': 'Identité et résidence',
  'loan.wizard.applicationStep.employment': 'Profession et revenus',
  'loan.wizard.applicationStep.loanKyc': 'Prêt et KYC',
  'loan.workflow.title': 'Progression du prêt',
  'loan.workflow.step.application': 'Dépôt de la demande',
  'loan.workflow.step.review': 'Examen et vérifications',
  'loan.workflow.step.approval': 'Approbation et allocation du crédit',
  'loan.workflow.step.setup': 'Configuration du versement',
  'loan.workflow.step.test': 'Transaction de test',
  'loan.workflow.step.wallet': 'Vérification blockchain et wallet',
  'loan.workflow.step.collateral': 'Dépôt et validation de la garantie',
  'loan.workflow.step.disbursement': 'Versement final du prêt',
  'loan.workflow.complete': 'Terminé',
  'loan.workflow.current': 'En cours',
  'loan.workflow.upcoming': 'À venir',
  'loan.workflow.rejected': 'Demande refusée',
  'loan.application.authRequired.title': 'Connectez-vous pour déposer une demande',
  'loan.application.authRequired.body': 'Votre demande de prêt et vos documents KYC seront liés à votre compte afin que vous puissiez les retrouver ensuite.',
  'loan.wizard.progress': 'Progression du dossier',
  'loan.wizard.progressCount': 'Étape {current} sur {total}',
  'loan.wizard.field.fullName': 'Nom complet selon la pièce d’identité',
  'loan.wizard.field.dateOfBirth': 'Date de naissance',
  'loan.wizard.field.nationality': 'Nationalité',
  'loan.wizard.field.residenceCountry': 'Pays de résidence',
  'loan.wizard.field.address': 'Adresse de résidence',
  'loan.wizard.field.addressOptional': 'Complément d’adresse (facultatif)',
  'loan.wizard.field.city': 'Ville',
  'loan.wizard.field.postalCode': 'Code postal',
  'loan.wizard.field.employmentStatus': 'Situation professionnelle',
  'loan.wizard.field.profession': 'Profession / activité',
  'loan.wizard.field.employer': 'Employeur / entreprise',
  'loan.wizard.field.monthlyIncome': 'Revenu mensuel',
  'loan.wizard.field.incomeCurrency': 'Devise du revenu',
  'loan.wizard.incomePrivacy': 'Ces informations servent à l’examen du dossier et sont visibles par les administrateurs autorisés.',
  'loan.wizard.employment.employed': 'Salarié(e)',
  'loan.wizard.employment.self_employed': 'Indépendant(e)',
  'loan.wizard.employment.unemployed': 'Sans emploi',
  'loan.wizard.employment.student': 'Étudiant(e)',
  'loan.wizard.employment.retired': 'Retraité(e)',
  'loan.wizard.kyc.title': 'Vérification d’identité (KYC)',
  'loan.wizard.kyc.hint': 'Joignez une pièce d’identité officielle et un justificatif récent de domicile. PDF, JPEG, PNG ou WEBP, 5 Mo maximum chacun.',
  'loan.wizard.kyc.identity': 'Pièce d’identité officielle',
  'loan.wizard.kyc.addressProof': 'Justificatif de domicile',
  'loan.wizard.kyc.required': 'Obligatoire',
  'loan.wizard.validation.personalRequired': 'Complétez les champs obligatoires d’identité et de résidence.',
  'loan.wizard.validation.age': 'Vous devez avoir au moins 18 ans pour déposer une demande.',
  'loan.wizard.validation.employmentRequired': 'Complétez votre profession et votre revenu mensuel.',
  'loan.wizard.validation.employerRequired': 'Indiquez le nom de votre employeur ou de votre entreprise.',
  'loan.wizard.validation.fileRequired': '{label} est obligatoire.',
  'loan.wizard.validation.fileTooLarge': '{label} doit faire 5 Mo maximum.',
  'loan.wizard.validation.fileType': '{label} doit être au format PDF, JPEG, PNG ou WEBP.',
  'loan.wizard.validation.termsRequired': 'Confirmez les conditions avant d’envoyer la demande.',
  'loan.wizard.error.submitFailed': 'L\'envoi de la demande a échoué.',
  'loan.wizard.step.amount': 'Montant',
  'loan.wizard.step.duration': 'Durée',
  'loan.wizard.step.collateral': 'Garantie',
  'loan.wizard.step.purpose': 'Objet',
  'loan.wizard.step.summary': 'Récapitulatif',
  'loan.wizard.amount.label': 'Montant emprunté',
  'loan.wizard.duration.value': '{months} mois',
  'loan.wizard.duration.aria': 'Durée en mois',
  'loan.wizard.collateral.hint':
    'L\'actif que vous bloquez en garantie. Il reste le vôtre : il couvre le risque du prêt et vous est restitué au remboursement.',
  'loan.wizard.field.collateralToDeposit': 'Garantie à déposer',
  'loan.wizard.field.equivalently': 'Soit',
  'loan.wizard.equivalently': '{percent} du montant emprunté',
  'loan.wizard.purpose.label': 'Objet du prêt',
  'loan.wizard.purpose.optional': '(facultatif)',
  'loan.wizard.purpose.placeholder':
    'Consolidation de dettes, investissement, besoins de trésorerie…',
  'loan.wizard.purpose.hint':
    'Aucun justificatif de revenus n\'est requis : l\'examen repose sur votre dossier et votre garantie.',
  'loan.wizard.summary.title': 'Récapitulatif',
  'loan.wizard.summary.aprNote':
    'L\'APR correspond aux intérêts payés sur le montant emprunté. La garantie n\'est pas un frais : c\'est votre garantie, verrouillée jusqu\'au remboursement.',
  'loan.wizard.ageConfirmation':
    'Je confirme avoir 18 ans ou plus et avoir lu les conditions générales.',
  'loan.wizard.action.back': 'Retour',
  'loan.wizard.action.next': 'Suivant',
  'loan.wizard.action.sending': 'Envoi…',
  'loan.wizard.action.confirm': 'Confirmer la demande',

  /* Ligne « Prêt » du compte */
  'loan.summary.title': 'Prêt',
  'loan.summary.empty.body':
    'Aucun prêt en cours. Vos demandes et vos garanties apparaîtront ici.',
  'loan.summary.approvedNote':
    'Montant crédité sur votre compte, verrouillé jusqu\'au dépôt de la garantie.',
  'loan.summary.pendingNote':
    'Montant demandé, en attente d\'une décision de notre équipe.',
  'loan.summary.duration': '{months} mois',
  'loan.summary.action.depositCollateral': 'Déposer la garantie ({amount})',
  'loan.summary.action.requestWithdrawal': 'Demander le retrait ({amount})',
  'loan.summary.withdrawalPending':
    'Le service client envoie {amount} vers votre adresse de versement.',

  /* Suivi des dossiers */
  'loan.requests.title': 'Mes demandes',
  'loan.requests.empty.body':
    'Aucune demande pour le moment. Vos dossiers, vos notifications et les documents à téléverser apparaîtront ici.',
  'loan.requests.error.uploadFailed': 'Échec du téléversement.',
  'loan.requests.amountOverTerm': '{amount} sur {months} mois',
  'loan.requests.documents.title': 'Documents à téléverser ({count})',
  'loan.requests.documents.uploading': 'Téléversement…',
  'loan.requests.documents.choose': 'Choisir un fichier',
  'loan.requests.documents.formats':
    'PDF, JPEG, PNG ou WEBP, 5 Mo max par fichier.',
  'loan.requests.documents.received': 'Reçu',
  'loan.requests.action.depositCollateral':
    'Déposer la garantie ({amount} · {units} {symbol})',
  'loan.requests.action.requestWithdrawal': 'Demander le retrait ({amount})',
  'loan.requests.collateralReady':
    'Garantie déposée : {amount} ({units} {symbol}). Le retrait du montant du prêt est désormais possible.',
  'loan.payout.title': 'Paramètres de versement du prêt',
  'loan.payout.method': 'Moyen de versement',
  'loan.payout.noMethods': 'Aucun moyen de versement n’est disponible actuellement',
  'loan.requests.depositMethods': 'Moyens disponibles pour transférer la garantie',
  'loan.payout.intro': 'Indiquez le portefeuille destiné au versement du prêt approuvé et un mot de passe pour autoriser chaque demande.',
  'loan.payout.address': 'Coordonnée de versement ou adresse du portefeuille',
  'loan.payout.addressPlaceholder': 'Adresse de destination',
  'loan.payout.password': 'Mot de passe de retrait',
  'loan.payout.passwordPlaceholder': 'Au moins 8 caractères',
  'loan.payout.saving': 'Enregistrement…',
  'loan.payout.save': 'Enregistrer les paramètres',
  'loan.payout.update': 'Mettre à jour les paramètres',
  'loan.payout.saved': 'Paramètres de versement enregistrés.',
  'loan.payout.saveError': 'Impossible d’enregistrer les paramètres.',
  'loan.payout.loadError': 'Impossible de charger les paramètres.',
}
