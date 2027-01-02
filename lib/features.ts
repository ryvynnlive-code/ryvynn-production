// NxX Complete Feature Set - Dark Architecture
// Every feature, zero fluff

export const NXX_FEATURES = {
  // Core Crisis System
  crisisDetection: {
    tiers: ['baseline', 'heightened', 'active', 'critical'] as const,
    cssrsLevels: [0, 1, 2, 3, 4, 5] as const,
    alwaysFree: true,
  },
  
  // Transformation Engine
  confessionEngine: {
    inputMaxChars: 5000,
    outputMaxWords: 50,
    encryption: 'end-to-end',
    storage: 'metaphor-only', // Raw confession NEVER stored
    personas: ['feminine', 'masculine', 'neutral'] as const,
  },
  
  // Soul Token Economy
  soulTokens: {
    earnRate: {
      confession: 1,
      dailyCheckin: 5,
      weekStreak: 20,
      crisis: 0, // Crisis tier earns tokens too
    },
    costs: {
      aiGuardianChat: 2,
      transformationRequest: 1,
      eternityMessage: 10,
      advancedJournal: 1,
      improvementLog: 1,
    },
  },
  
  // Digital Eternity
  eternity: {
    encryption: 'client-side-passphrase',
    triggers: ['death', 'date', 'bloodline'] as const,
    dateUnlock: 'client-visible-countdown',
    storage: 'ciphertext-only',
    alwaysFree: true,
  },
  
  // AI Guardian
  guardian: {
    personality: 'persona-matched',
    availability: '24/7',
    memory: 'conversation-scoped',
    crisis: 'always-active',
    multiModel: {
      enabled: true,
      options: ['council-groq', 'fast-llama', 'gemini-balanced', 'claude-deep'] as const,
      default: 'council-groq',
      clientSidePreference: true, // stored in localStorage only
    },
  },
  
  // The Wall (50/50)
  wall: {
    split: '50/50',
    confessionSide: 'raw-anonymous',
    transformationSide: 'ai-responses',
    comments: false, // AI-only responses
    voting: false,
  },

  // Private Voice Journal
  voiceJournal: {
    input: 'speech-to-text',
    confirmation: 'text-to-speech-playback',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    oneButton: true,
  },

  // Improvement Log
  improvementLog: {
    encryption: 'client-side',
    storage: 'ciphertext-only',
    alwaysFree: true,
  },

  // Community Connection Space
  communityConnect: {
    purpose: 'address-loneliness',
    storage: 'ephemeral-anonymous',
    expiryMinutes: 45,
    requiresAuthToPost: true,
    alwaysFree: true,
  },
  
  // Grounding Toolkit
  groundingToolkit: {
    techniques: ['4-7-8-breathing', '5-4-3-2-1-sensory', 'box-breathing', 'affirmations'] as const,
    storage: 'none',
    alwaysFree: true,
    privacy: 'client-only-ephemeral',
  },

  // Private Safety Plan
  safetyPlan: {
    sections: ['warningSigns', 'internalCoping', 'socialDistraction', 'peopleToHelp', 'professionals', 'environmentSafe'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Daily Check-in / Mood Anchor
  privateCheckin: {
    fields: ['mood', 'note', 'intention'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Notes Vault
  privateNotes: {
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Recovery Vault
  privateRecovery: {
    fields: ['startDate', 'copingStrategies', 'urgeLog'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Gratitude & Wins Vault
  privateGratitude: {
    fields: ['items', 'win'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Triggers & Patterns Vault
  privateTriggers: {
    fields: ['trigger', 'intensity', 'emotions', 'context', 'whatHelped', 'reflection'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Progress Insights
  privateInsights: {
    sources: ['checkins'] as const,
    visualizations: ['mood-trend-bars', 'averages', 'encouragement'] as const,
    storage: 'none', // derived client-side only
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Meditation & Mindfulness
  privateMeditation: {
    features: ['timer', 'session-log'] as const,
    types: ['breath', 'body-scan', 'loving-kindness', 'walking', 'other'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Emotion Regulation Toolkit (DBT-inspired)
  privateEmotionRegulation: {
    skills: ['paced-breathing', 'pmr', 'tipp', 'urge-surfing', 'self-soothing'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Values & Purpose Vault
  privateValues: {
    fields: ['selectedValues', 'purposeStatement', 'whyItMatters', 'reflections'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Boundaries & Needs Vault
  privateBoundaries: {
    fields: ['boundaries', 'needs', 'reflections'] as const,
    categories: ['emotional', 'physical', 'time', 'digital', 'social'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Self-Compassion Vault
  privateCompassion: {
    fields: ['criticalThoughts', 'reframes', 'affirmations', 'reflections'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Sleep & Rest Vault
  privateSleep: {
    fields: ['entries', 'windDownRoutines'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Support Network Vault
  privateNetwork: {
    fields: ['people'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Self-Care Vault
  privateSelfCare: {
    fields: ['activities', 'practices'] as const,
    categories: ['physical', 'emotional', 'mental', 'social', 'creative', 'spiritual', 'rest'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Goals & Intentions Vault
  privateGoals: {
    fields: ['goals', 'progress'] as const,
    statuses: ['active', 'completed', 'paused'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Habits & Routines Vault
  privateHabits: {
    fields: ['habits', 'practice'] as const,
    statuses: ['active', 'paused'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Thought Records Vault (CBT-inspired)
  privateThoughtRecords: {
    fields: ['situation', 'automaticThought', 'emotions', 'intensity', 'evidenceFor', 'evidenceAgainst', 'balancedThought', 'outcome'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Strengths Inventory Vault
  privateStrengths: {
    fields: ['strength', 'evidence', 'howToUse', 'reflection'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Coping Skills Vault
  privateCopingSkills: {
    fields: ['skillName', 'category', 'description', 'whenItHelps', 'effectiveness', 'notes', 'lastPracticed'] as const,
    categories: ['Breathing', 'Grounding', 'Cognitive', 'Physical', 'Social / Connection', 'Distraction', 'Problem-solving', 'Self-compassion', 'Somatic / Body', 'Other'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Body Sensations & Interoception Vault
  privateSensations: {
    fields: ['sensation', 'location', 'intensity', 'associatedEmotion', 'whatHelped', 'reflection'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Relapse Prevention Vault
  privateRelapsePrevention: {
    fields: ['warningSign', 'highRiskSituation', 'riskLevel', 'copingResponse', 'supportAction', 'personalWhy', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Forgiveness & Release Vault
  privateForgiveness: {
    fields: ['target', 'whatToForgive', 'emotionsFelt', 'impactOnMe', 'stepsTowardRelease', 'whatImReleasing', 'reflection'] as const,
    targets: ['self', 'other', 'situation'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Behavioral Activation Vault
  privateBehavioralActivation: {
    fields: ['activity', 'category', 'moodBefore', 'moodAfter', 'enjoyment', 'mastery', 'notes'] as const,
    categories: ['pleasurable', 'mastery', 'social', 'necessary', 'self-care', 'other'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Anxiety Exposure Hierarchy Vault
  privateExposureHierarchy: {
    fields: ['fearOrSituation', 'hierarchyRank', 'sudsPlanned', 'exposureDescription', 'sudsBefore', 'sudsDuring', 'sudsAfter', 'durationMinutes', 'whatWasLearned', 'nextStep', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Anger & Impulse Control Vault
  privateAngerImpulse: {
    fields: ['triggerOrSituation', 'intensity', 'bodySensations', 'thoughts', 'impulseOrUrge', 'responseTaken', 'whatHelped', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Grief & Loss Vault
  privateGriefLoss: {
    fields: ['lossOrRelationship', 'typeOfLoss', 'intensity', 'emotions', 'memoriesOrMeaning', 'whatINeedNow', 'supportOrRitual', 'reflection', 'notes'] as const,
    types: ['death', 'relationship', 'identity', 'health', 'other'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Identity & Self-Concept Vault
  privateIdentitySelfConcept: {
    fields: ['identityOrRole', 'description', 'strengthsInThis', 'challengesOrTensions', 'valuesItServes', 'howItFeelsNow', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Self-Talk & Inner Dialogue Vault
  privateSelfTalk: {
    fields: ['situationOrContext', 'automaticSelfTalk', 'voiceType', 'intensityOfImpact', 'emotionsTriggered', 'originOrEvidence', 'compassionateAlternative', 'whatHelpedShift', 'reflection', 'notes'] as const,
    voiceTypes: ['critic', 'protective', 'demanding', 'neutral', 'other'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Body Image & Self-Perception Vault
  privateBodyImage: {
    fields: ['bodyAreaOrConcern', 'automaticThought', 'intensity', 'emotions', 'contextOrTrigger', 'compassionateReframe', 'whatHelped', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Relationships & Attachment Vault
  privateRelationships: {
    fields: ['personOrRelationship', 'type', 'dynamicsOrPattern', 'needsOrDesires', 'boundaries', 'whatHelps', 'challenges', 'reflection', 'notes'] as const,
    types: ['romantic', 'family', 'friend', 'professional', 'other'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Communication & Conflict Vault
  privateCommunication: {
    fields: ['situationOrContext', 'personOrRelationship', 'whatIWantedToCommunicate', 'whatIActuallySaidOrDid', 'emotionsBefore', 'emotionsDuring', 'emotionsAfter', 'outcome', 'whatIWouldDoDifferently', 'skillsPracticed', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Trauma Processing & Healing Vault
  privateTrauma: {
    fields: ['titleOrMemory', 'contextOrWhen', 'emotions', 'bodySensations', 'automaticThoughts', 'impactOnLife', 'whatHelpedSoothe', 'compassionateReframe', 'currentSafety', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Narrative & Story Rewriting Vault
  privateNarrative: {
    fields: ['title', 'originalEventOrStory', 'automaticNarrative', 'emotionsEvoked', 'evidenceOfStrengthOrAgency', 'compassionateRewrittenNarrative', 'meaningOrLesson', 'howItServesMeNow', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Hope & Resilience Vault
  privateHopeResilience: {
    fields: ['challengeOrSituation', 'whatFeltDifficult', 'evidenceOfPastResilience', 'sourcesOfHopeOrStrength', 'smallNextStep', 'futureSelfVision', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Unsent Letters Vault
  privateUnsentLetters: {
    fields: ['recipientOrTo', 'purposeOrIntention', 'letterBody', 'emotionsWhileWriting', 'whatIAmReleasingOrClaiming', 'optionalNextStep', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Problem-Solving & Decision Vault
  privateProblemSolving: {
    fields: ['problemOrChallenge', 'contextOrStakes', 'emotionsInvolved', 'optionsConsidered', 'valuesAlignment', 'chosenPath', 'whyChosen', 'potentialObstacles', 'supportNeeded', 'outcomeOrReflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Capacity & Energy Vault
  privateCapacityEnergy: {
    fields: ['energyLevel', 'capacityNotes', 'whatDrained', 'whatFilledOrRestored', 'pacingStrategies', 'bodySignals', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Evening Review & Integration Vault
  privateEveningReview: {
    fields: ['whatWentWell', 'whatWasHard', 'emotionsNoticed', 'bodySensations', 'whatILearned', 'selfCompassionNote', 'intentionForTomorrow', 'dayRating', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Window of Tolerance / Nervous System Vault
  privateWindowTolerance: {
  privatePartsWork: {
    fields: ['partNameOrRole', 'partType', 'ageOrOrigin', 'messageFromPart', 'whatItNeeds', 'bodyLocationOrSensation', 'intensity', 'compassionateResponse', 'howItServes', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },
    fields: ['zone', 'intensity', 'contextOrTrigger', 'bodySignals', 'emotionsPresent', 'whatHelpedReturn', 'resourcesUsed', 'reflection', 'notes'] as const,
  privatePartsWork: {
    fields: ['partNameOrRole', 'partType', 'ageOrOrigin', 'messageFromPart', 'whatItNeeds', 'bodyLocationOrSensation', 'intensity', 'compassionateResponse', 'howItServes', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },
    storage: 'localStorage-encrypted',
  privatePartsWork: {
    fields: ['partNameOrRole', 'partType', 'ageOrOrigin', 'messageFromPart', 'whatItNeeds', 'bodyLocationOrSensation', 'intensity', 'compassionateResponse', 'howItServes', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },
    encryption: 'client-side-passphrase',
  privatePartsWork: {
    fields: ['partNameOrRole', 'partType', 'ageOrOrigin', 'messageFromPart', 'whatItNeeds', 'bodyLocationOrSensation', 'intensity', 'compassionateResponse', 'howItServes', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },
    alwaysFree: true,
  privatePartsWork: {
    fields: ['partNameOrRole', 'partType', 'ageOrOrigin', 'messageFromPart', 'whatItNeeds', 'bodyLocationOrSensation', 'intensity', 'compassionateResponse', 'howItServes', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },
    privacy: 'device-only',
  privatePartsWork: {
    fields: ['partNameOrRole', 'partType', 'ageOrOrigin', 'messageFromPart', 'whatItNeeds', 'bodyLocationOrSensation', 'intensity', 'compassionateResponse', 'howItServes', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },
  },
  privatePartsWork: {
    fields: ['partNameOrRole', 'partType', 'ageOrOrigin', 'messageFromPart', 'whatItNeeds', 'bodyLocationOrSensation', 'intensity', 'compassionateResponse', 'howItServes', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  
  // Private Acceptance & Commitment (ACT) Vault
  privateAct: {
    fields: ['situationOrContext', 'relatedValue', 'thoughtToDefuse', 'defusionPractice', 'feelingToAccept', 'acceptanceNote', 'presentMomentAnchor', 'committedAction', 'howItAligns', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Behavioral Experiments Vault
  privateExperiments: {
    fields: ['experimentTitle', 'hypothesisOrPrediction', 'planAndSteps', 'potentialBarriers', 'whatIActuallyDid', 'outcomeAndObservations', 'whatILearned', 'nextStep', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Core Beliefs & Schemas Vault
  privateCoreBeliefs: {
    fields: ['beliefNameOrTheme', 'coreBeliefStatement', 'originsOrEvidenceFor', 'evidenceAgainst', 'emotionsAndImpact', 'healthierAlternative', 'practicePlan', 'progressNotes', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Schema Modes Vault
  privateSchemaModes: {
    fields: ['modeNameOrType', 'triggerOrSituation', 'bodySensations', 'thoughtsAndBeliefs', 'emotionsPresent', 'behaviorOrUrge', 'intensity', 'whatHelpedShift', 'healthyAdultResponse', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Healthy Adult Strengthening Vault
  privateHealthyAdult: {
    fields: ['situationOrModeActivated', 'vulnerablePartOrNeed', 'healthyAdultResponse', 'nurturingOrProtectiveAction', 'evidenceOfCapacity', 'selfCompassionOffered', 'boundaryOrLimitSet', 'howItFelt', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Behavioral Chain Analysis Vault
  privateChainAnalysis: {
    fields: ['titleOrBehavior', 'vulnerabilityFactors', 'promptingEvent', 'chainLinks', 'consequences', 'skillfulAlternatives', 'whatHelped', 'intensityOrRisk', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Resourcing & Safe Place Vault
  privateResourcing: {
    fields: ['resourceType', 'nameOrTitle', 'description', 'sensoryDetails', 'bodyFeel', 'whenToUse', 'howItHelps', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Weekly Review & Integration Vault
  privateWeeklyReview: {
    fields: ['weekOf', 'highlights', 'challenges', 'patternsNoticed', 'skillsPracticed', 'emotions', 'bodySensations', 'learningOrInsight', 'selfCompassionNote', 'intentionForNextWeek', 'overallRating', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Morning Intention & Anchor Vault
  privateMorningIntention: {
    fields: ['sleepQuality', 'intentionForDay', 'valuesAlignment', 'smallStep', 'selfCompassionNote', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Worry Containment & Scheduled Worry Vault
  privateWorryContainment: {
    fields: ['worry', 'intensity', 'category', 'isActionable', 'scheduledTime', 'containmentTechnique', 'whatHelped', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Radical Acceptance & Willingness Vault
  privateRadicalAcceptance: {
    fields: ['situationOrReality', 'whatIAmResisting', 'factsICanAccept', 'willingnessPractice', 'intensityBefore', 'intensityAfter', 'whatHelpedIncreaseWillingness', 'bodySensations', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Opposite Action Practice Vault
  privateOppositeAction: {
    fields: ['situationOrTrigger', 'emotionPresent', 'actionUrge', 'oppositeActionTaken', 'intensityBefore', 'intensityAfter', 'whatMadeItOpposite', 'barriersOrDifficulties', 'outcomeOrEffect', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Interpersonal Effectiveness Vault
  privateInterpersonalEffectiveness: {
    fields: ['situationOrRelationship', 'objectiveOrGoal', 'skillUsed', 'descriptionOfPractice', 'intensityBefore', 'intensityAfter', 'outcomeOrResponse', 'whatWentWell', 'whatToAdjust', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Distress Tolerance Vault
  privateDistressTolerance: {
    fields: ['crisisOrDistress', 'skillUsed', 'descriptionOfPractice', 'intensityBefore', 'intensityAfter', 'whatHelped', 'barriers', 'outcomeOrEffect', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Wise Mind Practice Vault
  privateWiseMind: {
    fields: ['situationOrContext', 'emotionMind', 'reasonableMind', 'wiseMindSynthesis', 'intensityOfEmotion', 'actionFromWiseMind', 'outcome', 'whatHelpedAccessWiseMind', 'barriers', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Check the Facts Practice Vault

  // Private Validation Practice Vault
  privateValidation: {
    fields: ['situationOrContext', 'validatingSelfOrOther', 'emotionPresentAndIntensity', 'validationStatementUsed', 'howItLandedOrEffect', 'intensityBefore', 'intensityAfter', 'whatHelped', 'barriers', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },
  privateCheckFacts: {
    fields: ['situationOrTrigger', 'emotionAndIntensity', 'factsIKnow', 'assumptionsOrInterpretations', 'evidenceFor', 'evidenceAgainst', 'alternativeExplanations', 'revisedEmotionOrIntensity', 'whatIWillDo', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Self-Soothing & Five Senses Kit Vault
  privateSelfSoothing: {
    fields: ['title', 'sense', 'itemOrActivity', 'description', 'whenToUse', 'intensityHelped', 'notes', 'reflection'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Loving-Kindness (Metta) Practice Vault
  privateMetta: {
    fields: ['title', 'durationMinutes', 'focusTarget', 'phrasesUsed', 'experienceDuring', 'warmthIntensity', 'barriers', 'whatHelped', 'afterEffects', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Body Scan & Mindfulness of Body Vault
  privateBodyScan: {
    fields: ['title', 'durationMinutes', 'bodyAreas', 'sensationsNoticed', 'intensity', 'associatedEmotions', 'whatShifted', 'insights', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Mindful Breathing Practice Vault
  privateBreath: {
    fields: ['title', 'technique', 'durationMinutes', 'cyclesOrRounds', 'intensityBefore', 'intensityAfter', 'whatNoticed', 'whatHelped', 'insights', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Progressive Muscle Relaxation Vault
  privatePMR: {
    fields: ['title', 'muscleGroups', 'durationMinutes', 'intensityBefore', 'intensityAfter', 'tensionNoticed', 'releaseExperience', 'bodySensationsAfter', 'whatHelped', 'insights', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Visualization & Guided Imagery Vault
  privateImagery: {
    fields: ['title', 'imageryType', 'sceneDescription', 'sensoryDetails', 'emotionsExperienced', 'intensityBefore', 'intensityAfter', 'insights', 'howItHelped', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private RAIN Practice Vault
  privateRain: {
    fields: ['title', 'situationOrEmotion', 'recognize', 'allow', 'investigate', 'nurture', 'intensityBefore', 'intensityAfter', 'insights', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private ABC Model Practice Vault
  privateABCModel: {
    fields: ['titleOrSituation', 'antecedent', 'behaviorOrResponse', 'consequence', 'emotions', 'intensity', 'alternativeBehavior', 'whatHelped', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Crisis Aftercare & Debrief Vault
  privateAftercare: {
    fields: ['title', 'situation', 'whatHappened', 'emotionsDuring', 'bodySensations', 'whatHelped', 'whatDidNotHelp', 'intensityBefore', 'intensityAfter', 'safetyNow', 'lessons', 'nextSteps', 'selfCompassion', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Embodied Practices & Movement Vault
  privateMovement: {
    fields: ['title', 'practiceType', 'duration', 'intensity', 'bodyBefore', 'bodyDuring', 'bodyAfter', 'emotionsBefore', 'emotionsAfter', 'whatNoticed', 'whatHelped', 'insights', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Therapy Session Notes & Homework Vault
  privateSessions: {
    fields: ['title', 'sessionDate', 'sessionType', 'mainTopics', 'keyInsights', 'homework', 'emotionsDuring', 'emotionsAfter', 'whatHelped', 'questionsNext', 'selfCompassion', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Quick Anchors & Personal Resources Vault
  privateAnchors: {
    fields: ['title', 'category', 'description', 'whenToUse', 'howItHelps', 'sensoryDetails', 'intensityOrStrength', 'lastUsed', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Urge Surfing Practice Vault
  privateUrgeSurfing: {
    fields: ['title', 'urgeDescription', 'intensityBefore', 'triggerOrContext', 'bodySensations', 'thoughtsAndEmotions', 'practiceDescription', 'durationMinutes', 'intensityAfter', 'whatHelped', 'outcome', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Self-Monitoring & Symptom Tracking Vault
  privateMonitoring: {
    fields: ['title', 'symptomOrBehavior', 'intensity', 'duration', 'contextOrTriggers', 'bodySensations', 'thoughtsAndEmotions', 'interventionsUsed', 'outcome', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Emotions & Feelings Vault
  privateEmotions: {
    fields: ['title', 'primaryEmotion', 'secondaryEmotions', 'intensity', 'bodyLocationOrSensations', 'associatedThoughts', 'contextOrTrigger', 'needOrWhatItWants', 'whatHelped', 'intensityAfter', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Cognitive Defusion Practice Vault
  privateDefusion: {
    fields: ['title', 'thoughtOrFusion', 'contextOrTrigger', 'intensityOfFusion', 'defusionTechniqueUsed', 'practiceDescription', 'intensityAfter', 'whatShiftedOrNoticed', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Shame Resilience & Self-Worth Vault
  privateShame: {
    fields: ['title', 'situationOrTrigger', 'intensityOfShame', 'bodySensations', 'shameNarrative', 'whoOrWhatJudging', 'evidenceAgainst', 'compassionateReframe', 'whatINeed', 'actionOrPlan', 'intensityAfter', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Self-Appreciation & Positive Qualities Vault
  privateAppreciation: {
    fields: ['title', 'qualityOrAttribute', 'evidenceOrExamples', 'howItShowsUp', 'howItHelps', 'beliefIntensity', 'barriersToOwning', 'compassionateAffirmation', 'whenINeedToRemember', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Best Possible Self Vault
  privateBestSelf: {
    fields: ['title', 'timeframe', 'bestPossibleSelfDescription', 'valuesReflected', 'strengthsUsed', 'obstaclesAnticipated', 'smallStepsTowardIt', 'emotionsWhileWriting', 'hopeIntensityBefore', 'hopeIntensityAfter', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Savoring & Positive Emotion Vault
  privateSavoring: {
    fields: ['title', 'momentType', 'description', 'sensoryDetails', 'emotionsFelt', 'intensityBefore', 'intensityAfter', 'strategiesUsed', 'valuesConnected', 'meaningOrImpact', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Curiosity & Learning Vault
  privateCuriosity: {
    fields: ['title', 'spark', 'questions', 'exploration', 'insights', 'emotions', 'expansion', 'nextCuriosity', 'valuesConnected', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Awe & Wonder Vault
  privateAwe: {
    fields: ['title', 'experience', 'sensoryDetails', 'bodySensations', 'emotions', 'intensity', 'whatShifted', 'meaningOrConnection', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Flow & Deep Engagement Vault
  privateFlow: {
    fields: ['title', 'activityOrExperience', 'duration', 'intensityOfAbsorption', 'challengeSkillBalance', 'whatFacilitatedFlow', 'bodySensationsOrFeel', 'emotionsDuringAfter', 'insightsOrClarity', 'howItServesMe', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Nature Connection & Eco-Therapy Vault
  privateNature: {
    fields: ['title', 'locationOrSetting', 'duration', 'weatherOrConditions', 'sensoryExperiences', 'bodySensationsBeforeAfter', 'emotionsBeforeAfter', 'nervousSystemShift', 'insightsOrClarity', 'howItSupportedMe', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Creativity & Self-Expression Vault
  privateCreativity: {
    fields: ['title', 'mediumOrActivity', 'processDescription', 'whatEmerged', 'emotionsDuringAfter', 'bodySensations', 'insightsOrMeaning', 'howItHelped', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Playfulness & Spontaneity Vault
  privatePlay: {
    fields: ['title', 'activityOrMoment', 'whatFeltPlayful', 'spontaneityOrIntensity', 'emotionsBeforeAfter', 'bodySensations', 'whatShiftedOrEmerged', 'barriersToPlay', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Music & Sound Resonance Vault
  privateMusic: {
    fields: ['title', 'practiceOrPiece', 'duration', 'intensityBefore', 'intensityAfter', 'bodySensations', 'emotionsBeforeAfter', 'whatShiftedOrHelped', 'whenToUse', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Humor & Laughter Vault
  privateHumor: {
    fields: ['title', 'momentOrPractice', 'whatMadeItFunny', 'intensityBefore', 'intensityAfter', 'bodySensations', 'emotionsBeforeAfter', 'barriersToHumor', 'whatShiftedOrHelped', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Kindness & Generosity Vault
  privateKindness: {
    fields: ['title', 'actOrPractice', 'recipientOrFocus', 'whatMotivatedIt', 'intensityBefore', 'intensityAfter', 'bodySensations', 'emotionsBeforeAfter', 'barriers', 'whatShiftedOrHelped', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Meaning-Making & Purpose Vault
  privateMeaning: {
    fields: ['title', 'experienceOrSituation', 'initialMeaning', 'evidenceSupporting', 'alternativeMeanings', 'valuesConnection', 'contributionToPurpose', 'intensityOfMeaning', 'bodySensations', 'emotions', 'whatThisMeaningOffers', 'integrationOrAction', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Legacy & Contribution Vault
  privateLegacy: {
    fields: ['title', 'contributionOrAct', 'whoOrWhatImpacted', 'howItAlignedWithValues', 'personalMeaning', 'emotionsFelt', 'intensityOfFulfillment', 'bodySensations', 'whatILearned', 'futureLegacyIntention', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Dreams & Symbols Vault
  privateDreams: {
    fields: ['title', 'dreamNarrative', 'keySymbolsOrImages', 'emotionsInDream', 'bodySensationsUponWaking', 'associationsOrPersonalMeaning', 'possibleThemesOrMessages', 'whatItMightBePointingTo', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Shadow Work & Integration Vault
  privateShadow: {
    fields: ['title', 'shadowAspectOrQuality', 'howItShowsUp', 'emotionsTriggered', 'bodySensations', 'originsOrTriggers', 'whatItProtectsOrNeeds', 'compassionateDialogue', 'integrationSteps', 'giftsOrStrengthsInShadow', 'intensityBefore', 'intensityAfter', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Inner Critic Dialogue & Compassionate Response Vault
  privateInnerCritic: {
    fields: ['title', 'situationOrTrigger', 'criticMessage', 'intensityOfCritic', 'emotionsTriggered', 'bodySensations', 'possibleOrigins', 'protectiveFunctionOfCritic', 'whatTheCriticNeeds', 'compassionateResponse', 'alternativePerspective', 'intensityAfter', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Inner Child Dialogue & Reparenting Vault
  privateInnerChild: {
    fields: ['title', 'situationOrTrigger', 'innerChildMessageOrFeeling', 'ageOrOriginOfChild', 'emotionsOfChild', 'bodySensations', 'whatTheChildNeeds', 'protectiveOrAdaptiveFunction', 'adultCompassionateResponse', 'reparentingActionOrMessage', 'intensityBefore', 'intensityAfter', 'whatShifted', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Future Self Dialogue & Mentorship Vault
  privateFutureSelf: {
    fields: ['title', 'currentSituationOrChallenge', 'presentSelfFeeling', 'messageFromFutureSelf', 'qualitiesOrWisdomEmbodied', 'adviceOrPerspectiveOffered', 'valuesAlignment', 'intensityBefore', 'intensityAfter', 'bodySensations', 'whatShiftedOrFeltDifferent', 'committedActionInspired', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },
  // Private Past Self Dialogue & Compassion Vault
  privatePastSelf: {
    fields: ['title', 'ageOrTimePeriod', 'situationOrMemory', 'whatPastSelfWasFeeling', 'whatPastSelfNeededThen', 'messageOfCompassion', 'whatIKnowNow', 'howItServesOrTeachesMe', 'intensityBefore', 'intensityAfter', 'bodySensations', 'whatShiftedOrFeltDifferent', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Intuition & Inner Wisdom Vault
  privateIntuition: {
    fields: ['title', 'situationOrQuestion', 'whatIntuitionSaid', 'bodySensationsOrGutFeel', 'rationalMindPerspective', 'whatIDidOrChose', 'outcomeOrLearning', 'intensityOfClarityBefore', 'intensityOfClarityAfter', 'whatHelpedAccessIntuition', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Self-Trust & Inner Authority Vault
  privateSelfTrust: {
    fields: ['title', 'situationOrDecision', 'whatMyInnerAuthoritySays', 'evidenceOfPastSelfTrust', 'fearsOrDoubts', 'bodySensationsOfTrustOrDoubt', 'whatIChooseToHonor', 'intensityOfSelfTrustBefore', 'intensityOfSelfTrustAfter', 'whatHelpedStrengthenTrust', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Self-Leadership & Inner Leadership Vault
  privateSelfLeadership: {
    fields: ['title', 'leadershipChallengeOrDecision', 'howILeadMyselfInThis', 'valuesThisServes', 'innerGuidanceOrVoice', 'fearsOrResistance', 'bodySensationsOfLeadership', 'smallCommittedAction', 'intensityOfSelfLeadershipBefore', 'intensityOfSelfLeadershipAfter', 'whatHelpedStrengthenLeadership', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Self-Leadership & Agency Vault
  privateLeadership: {
    fields: ['title', 'situationOrChallenge', 'opportunityForLeadership', 'whatAgencyMeansHere', 'valuesGuidingTheChoice', 'actionTakenOrPlanned', 'fearsOrResistance', 'bodySensationsOfAgency', 'intensityOfAgencyBefore', 'intensityOfAgencyAfter', 'whatHelpedClaimAgency', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Self-Efficacy & Mastery Experiences Vault
  privateEfficacy: {
    fields: ['title', 'situationOrDomain', 'masteryExperience', 'whatWasDifficult', 'evidenceOfCapability', 'intensityOfEfficacyBefore', 'intensityOfEfficacyAfter', 'emotionalAndPhysicalState', 'whatHelpedBuildEfficacy', 'nextSmallStep', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Dialectical Thinking & Both/And Practice Vault
  privateDialectical: {
    fields: ['title', 'situationOrTrigger', 'polarThoughtA', 'polarThoughtB', 'bothAndSynthesis', 'intensityOfRigidityBefore', 'intensityOfRigidityAfter', 'bodySensations', 'emotionsPresent', 'whatHelpedHoldBoth', 'valuesServed', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Compassion Break Practice Vault
  privateCompassionBreak: {
    fields: ['title', 'situationOrTrigger', 'mindfulnessOfSuffering', 'commonHumanity', 'selfKindnessPhraseOrAction', 'intensityOfSufferingBefore', 'intensityOfSufferingAfter', 'bodySensations', 'emotionsPresent', 'whatHelped', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Compassionate Letter to Self Vault
  privateSelfLetter: {
    fields: ['title', 'recipient', 'situationOrContext', 'letterContent', 'emotionsPresent', 'intensityBefore', 'intensityAfter', 'whatINeed', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Self-Kindness Practice Vault
  privateSelfKindness: {
    fields: ['title', 'situationOrTrigger', 'unkindThoughtOrBehavior', 'kindAlternative', 'whatIWouldSayToAFriend', 'bodySensations', 'intensityBefore', 'intensityAfter', 'whatHelped', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Personal Mantra & Affirmation Vault
  privateMantra: {
    fields: ['title', 'mantraOrAffirmation', 'contextOrWhenToUse', 'originOrWhyItResonates', 'bodySensationsOrFeel', 'intensityOfBeliefBefore', 'intensityOfBeliefAfter', 'howItHelps', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Moments of Joy & Pleasure Vault
  privateJoy: {
    fields: ['title', 'momentDescription', 'joySource', 'intensityOfJoy', 'bodySensations', 'emotionsPresent', 'howToRecreateOrSavor', 'gratitudeForMoment', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Courage & Bravery Vault
  privateCourage: {
    fields: ['title', 'situationOrChallenge', 'whatFeltCourageous', 'intensityOfCourage', 'fearsPresent', 'bodySensations', 'whatSupportedTheAction', 'outcomeOrLearning', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },
  // Private Moments of Vulnerability & Authentic Openness Vault
  privateVulnerability: {
    fields: ['title', 'situationOrContext', 'whatFeltVulnerable', 'intensityOfVulnerability', 'fearsOrRisksPresent', 'bodySensations', 'whatSupportedTheOpening', 'outcomeOrResponse', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Moments of Connection & Belonging Vault
  privateConnection: {
    fields: ['title', 'whoOrWhatConnected', 'whatMadeItConnecting', 'intensityOfBelonging', 'bodySensations', 'emotionsPresent', 'whatSupportedTheConnection', 'outcomeOrAfterEffect', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Stillness & Inner Peace Vault
  privateStillness: {
    fields: ['title', 'contextOrSetting', 'whatSupportedStillness', 'intensityOfPeace', 'bodySensations', 'emotionsPresent', 'practicesUsed', 'outcomeOrAfterEffect', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Presence & Mindful Awareness Vault
  privatePresence: {
    fields: ['title', 'contextOrActivity', 'whatSupportedPresence', 'intensityOfPresence', 'bodySensations', 'thoughtsNoticed', 'emotionsPresent', 'practicesUsed', 'outcomeOrAfterEffect', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Delight & Lightness Vault
  privateDelight: {
    fields: ['title', 'whatBroughtDelight', 'whatAmplifiedDelight', 'intensityOfDelight', 'bodySensations', 'thoughtsNoticed', 'emotionsPresent', 'practicesUsed', 'outcomeOrAfterEffect', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Contentment & Fulfillment Vault
  privateContentment: {
    fields: ['title', 'whatBroughtContentment', 'whatDeepenedContentment', 'intensityOfContentment', 'bodySensations', 'thoughtsNoticed', 'emotionsPresent', 'practicesUsed', 'outcomeOrAfterEffect', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Agency & Empowerment Vault
  privateAgency: {
    fields: ['title', 'situationOrContext', 'whatFeltChallenging', 'choiceOrActionTaken', 'valuesOrWhyItMattered', 'intensityOfAgency', 'bodySensations', 'thoughtsNoticed', 'emotionsPresent', 'whatHelpedSupportAgency', 'outcomeOrAfterEffect', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Moments of Growth & Learning Vault
  privateGrowth: {
    fields: ['title', 'situationOrContext', 'whatWasLearned', 'howIGrewOrChanged', 'intensityOfGrowth', 'bodySensations', 'emotionsPresent', 'whatSupportedTheGrowth', 'challengesOrResistance', 'outcomeOrAfterEffect', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Clarity & Discernment Vault
  privateClarity: {
    fields: ['title', 'situationOrContext', 'whatFeltUnclear', 'whatBroughtClarity', 'keyInsightOrSeeing', 'intensityOfClarity', 'bodySensations', 'emotionsPresent', 'howDiscernmentGuidedAction', 'whatSupportedTheClarity', 'challengesOrConfusion', 'outcomeOrAfterEffect', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Moments of Letting Go & Release Vault
  privateLettingGo: {
    fields: ['title', 'situationOrContext', 'whatWasHeldTight', 'whatBroughtLettingGo', 'whatWasReleased', 'intensityOfLettingGo', 'bodySensations', 'emotionsPresent', 'howReleaseOpenedSpace', 'whatSupportedTheLettingGo', 'resistanceOrHoldingOn', 'afterEffectOrSpaceOpened', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Integration & Wholeness Vault
  privateIntegration: {
    fields: ['title', 'situationOrContext', 'whatWasIntegrating', 'whatBroughtIntegration', 'whatWasAssimilated', 'intensityOfIntegration', 'bodySensations', 'emotionsPresent', 'howItFeltInBody', 'whatSupportedTheIntegration', 'resistanceOrFragmentation', 'afterEffectOrWholeness', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Wonder & Curiosity Vault
  privateWonder: {
    fields: ['title', 'situationOrContext', 'whatEvokedWonder', 'whatSparkedCuriosity', 'wonderExperience', 'intensityOfWonder', 'bodySensations', 'emotionsPresent', 'whatDeepenedCuriosity', 'whatSupportedWonder', 'barriersToWonder', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Openness & Receptivity Vault
  privateOpenness: {
    fields: ['title', 'situationOrContext', 'whatInvitedOpenness', 'whatSupportedReceptivity', 'opennessExperience', 'intensityOfOpenness', 'bodySensations', 'emotionsPresent', 'whatDeepenedReceptivity', 'whatSupportedOpenness', 'barriersToOpenness', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },
  // Private Moments of Authenticity & True Expression Vault
  privateAuthenticity: {
    fields: ['title', 'situationOrContext', 'whatInvitedAuthenticity', 'whatSupportedTrueExpression', 'authenticityExperience', 'intensityOfAuthenticity', 'bodySensations', 'emotionsPresent', 'whatDeepenedAuthenticity', 'barriersToAuthenticity', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Vitality & Aliveness Vault
  privateVitality: {
    fields: ['title', 'situationOrContext', 'whatAwakenedVitality', 'vitalityExperience', 'intensityOfAliveness', 'bodySensations', 'emotionsPresent', 'whatSustainedTheVitality', 'barriersOrDrains', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Rest & Restoration Vault
  privateRest: {
    fields: ['title', 'situationOrContext', 'whatNeededRest', 'whatBroughtRest', 'restorationExperience', 'intensityOfRest', 'bodySensations', 'emotionsPresent', 'howEnergyReturned', 'whatSupportedTheRest', 'resistanceToRest', 'afterEffectOrRenewal', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Moments of Vitality & Aliveness Vault
  privateVitality: {
    fields: ['title', 'situationOrContext', 'whatInvitedVitality', 'whatSupportedAliveness', 'vitalityExperience', 'intensityOfAliveness', 'bodySensations', 'emotionsPresent', 'whatDeepenedVitality', 'barriersOrDrains', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Moments of Enoughness & Sufficiency Vault
  privateEnoughness: {
    fields: ['title', 'situationOrContext', 'whatInvitedEnoughness', 'whatSupportedEnoughness', 'enoughnessExperience', 'intensityOfEnoughness', 'bodySensations', 'emotionsPresent', 'whatDeepenedEnoughness', 'notEnoughThoughtsOrBarriers', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Peace & Calm Vault
  privatePeace: {
    fields: ['title', 'situationOrContext', 'whatInvitedPeace', 'whatSupportedCalm', 'peaceExperience', 'intensityOfCalm', 'bodySensations', 'emotionsPresent', 'whatDeepenedPeace', 'barriersOrDrains', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Freedom & Choice Vault
  privateFreedom: {
    fields: ['title', 'situationOrContext', 'whatInvitedFreedom', 'whatSupportedChoice', 'freedomExperience', 'intensityOfFreedom', 'bodySensations', 'emotionsPresent', 'whatDeepenedFreedom', 'barriersOrConstraints', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Moments of Belonging & Connection Vault
  privateBelonging: {
    fields: ['title', 'situationOrContext', 'whoOrWhatConnectedWith', 'whatSupportedBelonging', 'belongingExperience', 'intensityOfBelonging', 'bodySensations', 'emotionsPresent', 'whatDeepenedConnection', 'barriersOrIsolation', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Safety & Groundedness Vault
  privateSafetyMoments: {
    fields: ['title', 'situationOrContext', 'whatInvitedSafety', 'whatSupportedGroundedness', 'safetyExperience', 'intensityOfSafety', 'bodySensations', 'emotionsPresent', 'whatDeepenedSafety', 'barriersOrThreats', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Resilience & Bounce-Back Vault
  privateResilience: {
    fields: ['title', 'situationOrContext', 'whatWasDifficult', 'howYouBouncedBackOrAdapted', 'evidenceOfStrengthOrResilience', 'resilienceExperience', 'intensityOfResilience', 'bodySensations', 'emotionsPresent', 'whatSupportedTheBounceBack', 'whatYouLearnedOrGained', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Hope & Possibility Vault
  privateHopeMoments: {
    fields: ['title', 'situationOrContext', 'whatFeltDifficultOrUncertain', 'whatInvitedHopeOrPossibility', 'hopeOrPossibilityExperience', 'intensityOfHope', 'bodySensations', 'emotionsPresent', 'evidenceOfPossibilityOrStrength', 'whatSupportedTheHope', 'whatYouEnvisionOrNextStep', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Trust & Inner Confidence Vault
  privateSelfTrust: {
    fields: ['title', 'situationOrContext', 'whatFeltLikeSelfTrust', 'evidenceOfSelfTrust', 'selfTrustExperience', 'intensityOfSelfTrust', 'bodySensations', 'emotionsPresent', 'whatSupportedTheTrust', 'whatYouLearnedOrGained', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Moments of Self-Compassion & Inner Kindness Vault
  privateSelfCompassion: {
    fields: ['title', 'situationOrContext', 'whatInvitedSelfCompassion', 'selfCompassionExperience', 'intensityOfCompassion', 'bodySensations', 'emotionsPresent', 'whatSupportedTheKindness', 'whatYouOfferedYourself', 'criticalThoughtsOrBarriers', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Validation & Inner Affirmation Vault
  privateSelfValidation: {
    fields: ['title', 'situationOrContext', 'whatNeededValidation', 'selfValidationExperience', 'intensityOfValidation', 'bodySensations', 'emotionsPresent', 'whatSupportedTheValidation', 'affirmingStatementsUsed', 'externalInvalidationOrBarriers', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Forgiveness & Release Vault
  privateSelfForgiveness: {
    fields: ['title', 'situationOrContext', 'whatIAmForgivingMyselfFor', 'intensityOfSelfBlameOrShame', 'bodySensations', 'emotionsPresent', 'evidenceOfGrowthOrLearning', 'compassionateReframe', 'whatIAmReleasing', 'selfForgivenessExperience', 'intensityOfForgiveness', 'whatSupportedTheForgiveness', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Worth & Intrinsic Value Vault
  privateSelfWorth: {
    fields: ['title', 'situationOrContext', 'whatFeltLikeSelfWorth', 'evidenceOfIntrinsicValue', 'selfWorthExperience', 'intensityOfSelfWorth', 'bodySensations', 'emotionsPresent', 'whatSupportedTheFeeling', 'barriersOrNotEnoughThoughts', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Love & Nurturing Care Vault
  privateSelfLove: {
    fields: ['title', 'situationOrContext', 'whatFeltLikeSelfLove', 'howINurturedMyself', 'selfLoveExperience', 'intensityOfSelfLove', 'bodySensations', 'emotionsPresent', 'whatSupportedTheFeeling', 'barriersOrSelfCriticism', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Moments of Self-Acceptance & Embracing the Whole Vault
  privateSelfAcceptance: {
    fields: ['title', 'situationOrContext', 'whatIAmAccepting', 'partsOrAspectsEmbraced', 'selfAcceptanceExperience', 'intensityOfAcceptance', 'bodySensations', 'emotionsPresent', 'whatSupportedTheFeeling', 'resistanceOrBarriers', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Connection & Inner Relationship Vault
  privateSelfConnection: {
    fields: ['title', 'situationOrContext', 'whatFeltConnecting', 'howIConnectedWithMyself', 'selfConnectionExperience', 'intensityOfConnection', 'bodySensations', 'emotionsPresent', 'whatSupportedTheFeeling', 'barriersOrDisconnection', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Discovery & Personal Exploration Vault
  // Private Moments of Self-Integration & Wholeness Vault
  privateSelfIntegration: {
    fields: ['title', 'situationOrContext', 'whatFeltIntegratedOrWhole', 'howIApproachedIntegration', 'partsOrAspectsIntegrated', 'intensityOfWholeness', 'bodySensations', 'emotionsPresent', 'whatSupportedTheFeeling', 'barriersOrFragmentation', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  privateSelfDiscovery: {
    fields: ['title', 'situationOrContext', 'whatIExploredOrDiscovered', 'howIApproachedTheExploration', 'insightsOrRealizations', 'intensityOfDiscovery', 'bodySensations', 'emotionsPresent', 'whatSupportedTheProcess', 'questionsThatArose', 'afterEffectOrIntegration', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Respect & Honoring Your Dignity Vault
  privateSelfRespect: {
    fields: ['title', 'situationOrContext', 'whatIRespectedInMyself', 'needsOrBoundariesHonored', 'selfRespectExperience', 'intensityOfRespect', 'bodySensations', 'emotionsPresent', 'whatSupportedTheFeeling', 'barriersOrSelfCriticism', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Expression & Authentic Voice Vault
  privateSelfExpression: {
    fields: ['title', 'situationOrContext', 'whatIWantedToExpress', 'howIExpressedIt', 'whatFeltAuthentic', 'intensityOfExpression', 'bodySensations', 'emotionsPresent', 'anyFearOrResistance', 'whatSupportedExpression', 'afterEffectOrIntegration', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Celebration & Honoring Wins Vault
  privateSelfCelebration: {
    fields: ['title', 'whatIAmCelebrating', 'whyItMatters', 'howICelebratedOrMarkedIt', 'intensityOfPrideOrJoy', 'bodySensations', 'emotionsPresent', 'anyResistanceOrDifficultyCelebrating', 'whatSupportedAllowingCelebration', 'afterEffectOrIntegration', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Empowerment & Claiming Personal Power Vault
  privateSelfEmpowerment: {
    fields: ['title', 'situationOrContext', 'whatFeltEmpowering', 'howIClaimedOrExercisedPower', 'empowermentExperience', 'intensityOfEmpowerment', 'bodySensations', 'emotionsPresent', 'whatSupportedTheFeeling', 'barriersOrPowerlessness', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },
  // Private Moments of Self-Presence & Being With Myself Vault
  privateSelfPresence: {
    fields: ['title', 'situationOrContext', 'whatINoticedInMyself', 'howIStayedPresent', 'bodySensations', 'emotionsPresent', 'intensityOfPresence', 'whatHelpedMeStay', 'whatPulledMeAway', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Reassurance & Inner Soothing Voice Vault
  privateSelfReassurance: {
    fields: ['title', 'situationOrContext', 'whatFeltDifficultOrUncertain', 'reassuranceIOfferedMyself', 'howISpokeToMyself', 'bodySensations', 'emotionsPresent', 'intensityOfReassurance', 'whatHelpedTheReassuranceLand', 'barriersOrDoubt', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Moments of Self-Patience & Compassionate Timing Vault
  privateSelfPatience: {
    fields: ['title', 'situationOrContext', 'whatIWasPatientWith', 'howIAllowedTimeAndSpace', 'bodySensations', 'emotionsPresent', 'intensityOfPatience', 'whatSupportedPatience', 'whatChallengedPatience', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Nurturing & Tender Care Vault
  privateSelfNurturing: {
    fields: ['title', 'situationOrContext', 'whatFeltNurturing', 'howINurturedMyself', 'nurturingExperience', 'intensityOfNurturing', 'bodySensations', 'emotionsPresent', 'whatSupportedTheFeeling', 'barriersOrSelfCriticism', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },




  // Private Moments of Self-Allowance & Inner Permission Vault
  privateSelfAllowance: {
    fields: ['title', 'situationOrContext', 'whatIAllowedMyself', 'howIGaveMyselfPermission', 'bodySensations', 'emotionsPresent', 'intensityOfAllowance', 'whatSupportedThePermission', 'barriersOrSelfDenial', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Moments of Self-Joy & Delight in Being Me Vault
  privateSelfJoy: {
    fields: ['title', 'situationOrContext', 'whatBroughtJoyOrDelight', 'howIAllowedOrWelcomedIt', 'bodySensations', 'emotionsPresent', 'intensityOfJoy', 'whatHelpedTheJoyGrow', 'barriersOrSelfConsciousness', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Gentleness & Softening Toward Myself Vault
  privateSelfGentleness: {
    fields: ['title', 'situationOrContext', 'whereIWasHarshOrCritical', 'howISoftenedOrShowedGentleness', 'bodySensations', 'emotionsPresent', 'intensityOfGentleness', 'whatHelpedMeSoften', 'barriersOrResistance', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Moments of Self-Encouragement & Inner Cheerleading Vault
  privateSelfEncouragement: {
    fields: ['title', 'situationOrContext', 'whereIWasDiscouragedOrDoubtful', 'howIEncouragedMyself', 'innerCheerleaderMessage', 'intensityOfEncouragement', 'bodySensations', 'emotionsPresent', 'whatHelpedMeEncourage', 'barriersOrSelfDoubt', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Gratitude & Thanking My Own Efforts Vault
  privateSelfGratitude: {
    fields: ['title', 'situationOrContext', 'whatIAmGratefulForInMyself', 'effortOrQualityIAppreciate', 'howIThankedOrAcknowledgedMyself', 'intensityOfGratitude', 'bodySensations', 'emotionsPresent', 'whatHelpedMeFeelGratitude', 'barriersOrResistance', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Moments of Self-Support & Inner Ally Vault
  privateSelfSupport: {
    fields: ['title', 'situationOrContext', 'whereINeededSupport', 'howISupportedMyself', 'innerAllyMessage', 'intensityOfSupport', 'bodySensations', 'emotionsPresent', 'whatHelpedMeSupport', 'barriersOrSelfAbandonment', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Advocacy & Honoring My Voice Vault

  // Private Moments of Self-Confidence & Believing in My Capacity Vault
  
  // Private Moments of Self-Integrity & Keeping Promises to Myself Vault
  privateSelfIntegrity: {
    fields: ['title', 'situationOrContext', 'valueOrPromiseInvolved', 'howIActedWithIntegrity', 'whatIKeptOrHonored', 'intensityOfIntegrityOrAlignment', 'bodySensations', 'emotionsPresent', 'whatHelpedMeStayTrue', 'barriersOrTemptationsToCompromise', 'outcomeOrAfterEffect', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Courage & Facing Fear with Kindness Vault
  privateSelfCourage: {
    fields: ['title', 'situationOrContext', 'fearOrDifficultyFaced', 'howIShowedCourage', 'whatIDidDespiteFear', 'intensityOfCourageOrBravery', 'bodySensations', 'emotionsPresent', 'whatHelpedMeBeCourageous', 'barriersOrSelfDoubt', 'outcomeOrAfterEffect', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Pride & Acknowledging My Growth Vault
  privateSelfPride: {
    fields: ['title', 'situationOrContext', 'whatIAccomplishedOrGrew', 'effortOrCourageInvolved', 'howIAcknowledgedMyself', 'intensityOfPrideOrSatisfaction', 'bodySensations', 'emotionsPresent', 'whatHelpedMeOwnIt', 'barriersOrSelfMinimizing', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  
  // Private Moments of Self-Wisdom & Inner Guidance Vault
  privateSelfWisdom: {
    fields: ['title', 'situationOrContext', 'questionOrDilemma', 'whatMyInnerWisdomSaid', 'howIListenedOrHonoredIt', 'intensityOfClarityOrPeace', 'whatHelpedAccessWisdom', 'barriersOrDoubts', 'bodySensations', 'emotionsPresent', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Restoration & Returning to My Center Vault
  privateSelfRestoration: {
    fields: ['title', 'situationOrContext', 'whatFeltOutOfBalanceOrDepleted', 'howIRestoredMyself', 'typeOfRestoration', 'intensityBeforeAfter', 'whatHelpedRestore', 'barriersOrResistance', 'bodySensations', 'emotionsPresent', 'afterEffectOrReturnToCenter', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Wholeness & Embracing My Fullness Vault
  privateSelfWholeness: {
    fields: ['title', 'situationOrContext', 'whatFeltFragmentedOrIncomplete', 'howIEmbracedWholeness', 'partsOrAspectsIncluded', 'intensityBeforeAfter', 'whatHelpedFeelWhole', 'barriersOrResistance', 'bodySensations', 'emotionsPresent', 'afterEffectOrSenseOfWholeness', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Grace & Meeting Myself with Mercy Vault
  privateSelfGrace: {
    fields: ['title', 'situationOrContext', 'whatFeltHarshOrJudgmentalTowardMyself', 'howIExtendedGraceToMyself', 'whatGraceLookedLikeOrSaid', 'intensityBeforeAfter', 'whatHelpedReceiveGrace', 'barriersOrResistance', 'bodySensations', 'emotionsPresent', 'afterEffectOrSoftening', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Loyalty & Remaining Faithful to My Own Well-Being Vault
  privateSelfLoyalty: {
    fields: ['title', 'situationOrContext', 'howIStayedLoyalToMyWellBeing', 'whatLoyaltyLookedLike', 'pressureOrTemptationToAbandonMyself', 'intensityOfLoyaltyOrCommitment', 'whatHelpedRemainLoyal', 'barriersOrInternalConflict', 'bodySensations', 'emotionsPresent', 'afterEffectOrSenseOfSelfTrust', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Sovereignty & Claiming My Inner Authority Vault
  privateSelfSovereignty: {
    fields: ['title', 'situationOrContext', 'howIClaimedOrExercisedMySovereignty', 'whatSovereigntyLookedLike', 'externalOrInternalPressure', 'intensityOfSovereignty', 'whatHelpedClaimOrHoldIt', 'barriersOrInternalConflict', 'bodySensations', 'emotionsPresent', 'afterEffectOrSenseOfAgency', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Stewardship & Taking Care of My Inner Life Vault
  privateSelfStewardship: {
    fields: ['title', 'situationOrContext', 'howIPracticedStewardship', 'whatStewardshipLookedLike', 'areasOfInnerLifeAttended', 'intensityOfCare', 'whatHelpedPracticeStewardship', 'barriersOrResistance', 'bodySensations', 'emotionsPresent', 'afterEffectOrSenseOfCare', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Nourishment & Filling My Cup Vault
  privateSelfNourishment: {
    fields: ['title', 'situationOrContext', 'whatFeltDepletedOrEmpty', 'howINourishedMyself', 'typeOfNourishment', 'intensityOfDepletionBeforeAfter', 'whatHelpedReceiveNourishment', 'barriersOrGuilt', 'bodySensations', 'emotionsPresent', 'afterEffectOrReplenishment', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Forgiveness & Releasing Self-Blame Vault
  privateSelfForgivenessPractice: {
    fields: ['title', 'situationOrContext', 'whatIAmForgivingMyselfFor', 'selfBlameOrHarshNarrative', 'intensityOfShameOrGuilt', 'compassionatePerspective', 'whatINeedToHearOrOfferMyself', 'stepsTowardRelease', 'bodySensations', 'emotionsPresent', 'afterEffectOrRelief', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Advocacy & Honoring My Voice Vault
  privateSelfAdvocacy: {
    fields: ['title', 'situationOrContext', 'whatINeededOrWanted', 'howIAdvocatedForMyself', 'whatISaidOrDid', 'intensityOfAdvocacyOrCourage', 'bodySensations', 'emotionsPresent', 'whatHelpedMeSpeakUpOrAct', 'barriersOrSelfSilencing', 'outcomeOrResponse', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Curiosity & Gentle Inquiry into My Experience Vault
  privateSelfCuriosity: {
    fields: ['title', 'situationOrContext', 'whatIBecameCuriousAbout', 'howIInquiredOrExplored', 'whatCuriosityLookedLike', 'judgmentsOrResistanceToCuriosity', 'intensityOfCuriosity', 'whatHelpedStayCurious', 'barriersOrInternalConflict', 'bodySensations', 'emotionsPresent', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Inquiry & Honest Looking into My Experience Vault
  privateSelfInquiry: {
    fields: ['title', 'situationOrContext', 'whatIBecameCuriousAbout', 'howIInquiredOrExplored', 'whatCuriosityLookedLike', 'judgmentsOrResistanceToCuriosity', 'intensityOfCuriosity', 'whatHelpedStayCurious', 'barriersOrInternalConflict', 'bodySensations', 'emotionsPresent', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Witnessing & Being Present with My Experience Vault
  privateSelfWitnessing: {
    fields: ['title', 'situationOrContext', 'whatIWitnessedOrWasWith', 'howIStayedPresentOrWitnessed', 'whatWitnessingLookedOrFeltLike', 'resistanceOrUrgeToEscapeOrFix', 'intensityOfPresenceOrWitnessing', 'whatHelpedStayPresent', 'barriersOrInternalConflict', 'bodySensations', 'emotionsPresent', 'afterEffectOrSenseOfBeingWith', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },



  // Private Moments of Self-Soothing Response & Offering Comfort When I Need It Most Vault
  privateSelfSoothingResponse: {
    fields: ['title', 'situationOrContext', 'whatFeltDifficultOrNeededSoothing', 'howIOfferedSoothingOrComfort', 'whatSoothingLookedOrFeltLike', 'resistanceOrUrgeToPushThrough', 'intensityOfSoothingOrComfort', 'whatHelpedOfferSoothing', 'barriersOrInternalConflict', 'bodySensations', 'emotionsPresent', 'afterEffectOrSenseOfBeingComforted', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Tenderness & Softening Toward My Own Experience Vault
  privateSelfTenderness: {
    fields: ['title', 'situationOrContext', 'whatFeltHardOrTender', 'howIOfferedTendernessOrSoftening', 'whatTendernessLookedOrFeltLike', 'resistanceOrUrgeToHarden', 'intensityOfTendernessOrSoftening', 'whatHelpedOfferTenderness', 'barriersOrInternalConflict', 'bodySensations', 'emotionsPresent', 'afterEffectOrSenseOfBeingSoftenedToward', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Holding & Staying With Myself in Difficulty Vault
  privateSelfHolding: {
    fields: ['title', 'situationOrContext', 'whatFeltDifficultOrNeededHolding', 'howIHeldOrStayedWithMyself', 'whatHoldingLookedOrFeltLike', 'resistanceOrUrgeToAbandonOrEscape', 'intensityOfHoldingOrPresence', 'whatHelpedStayWithMyself', 'barriersOrInternalConflict', 'bodySensations', 'emotionsPresent', 'afterEffectOrSenseOfBeingHeld', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Compassion Response & Meeting What I Witness with Kindness Vault
  privateSelfCompassionResponse: {
    fields: ['title', 'situationOrContext', 'whatIWitnessedOrNoticed', 'howIRespondedWithCompassion', 'whatCompassionResponseLookedOrFeltLike', 'resistanceOrUrgeToSelfCriticism', 'intensityOfCompassionOrKindness', 'whatHelpedOfferCompassion', 'barriersOrInternalConflict', 'bodySensations', 'emotionsPresent', 'afterEffectOrSenseOfBeingMet', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Permission & Full Allowance for My Needs and Desires Vault
  privateSelfPermission: {
    fields: ['title', 'situationOrContext', 'whatIWantedOrNeededPermissionFor', 'howIGaveMyselfPermission', 'whatPermissionLookedOrFeltLike', 'resistanceOrUrgeToDenyOrRestrict', 'intensityOfPermissionOrAllowance', 'whatHelpedGivePermission', 'barriersOrInternalConflict', 'bodySensations', 'emotionsPresent', 'afterEffectOrSenseOfBeingAllowed', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Honoring & Treating Myself with Honor, Dignity, and Respect Vault
  privateSelfHonoring: {
    fields: ['title', 'situationOrContext', 'whatIHonoredOrChoseToTreatWithHonor', 'howIHonoredMyself', 'whatHonoringLookedOrFeltLike', 'resistanceOrUrgeToDisrespectOrDiminish', 'intensityOfHonoringOrDignity', 'whatHelpedOfferHonor', 'barriersOrInternalConflict', 'bodySensations', 'emotionsPresent', 'afterEffectOrSenseOfBeingHonored', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Cherishing & Holding Myself as Precious Vault
  privateSelfCherishing: {
    fields: ['title', 'situationOrContext', 'whatICherishedOrHeldAsPrecious', 'howICherishedMyself', 'whatCherishingLookedOrFeltLike', 'resistanceOrUrgeToDismissOrDevalue', 'intensityOfCherishingOrPreciousness', 'whatHelpedOfferCherishing', 'barriersOrInternalConflict', 'bodySensations', 'emotionsPresent', 'afterEffectOrSenseOfBeingCherished', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Private Moments of Self-Protection & Honoring My Need for Safety and Care Vault
  privateSelfProtection: {
    fields: ['title', 'situationOrContext', 'whatNeededProtectionOrSafety', 'howIProtectedMyself', 'whatProtectionLookedOrFeltLike', 'resistanceOrUrgeToOverrideOrMinimize', 'intensityOfSafetyOrProtection', 'whatHelpedOfferProtection', 'barriersOrInternalConflict', 'bodySensations', 'emotionsPresent', 'afterEffectOrSenseOfBeingProtected', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Sufficiency & Trusting My Own Capacity to Meet My Needs Vault
  privateSelfSufficiency: {
    fields: ['title', 'situationOrContext', 'whatINeededOrWanted', 'howIMetItMyself', 'resourcesIDrewOn', 'whatSufficiencyFeltLike', 'intensityOfSelfReliance', 'whatHelpedTrustMyCapacity', 'barriersOrDoubt', 'bodySensations', 'emotionsPresent', 'afterEffectOrSenseOfSufficiency', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Healing & Supporting My Innate Capacity to Recover and Restore Vault
  privateSelfHealing: {
    fields: ['title', 'situationOrContext', 'whatNeededHealingOrRecovery', 'howISupportedMyHealing', 'whatHealingLookedOrFeltLike', 'resistanceOrUrgeToPushThrough', 'intensityOfNeedOrHealing', 'whatHelpedAllowHealing', 'barriersOrInternalConflict', 'bodySensations', 'emotionsPresent', 'afterEffectOrSenseOfHealing', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Stabilization & Returning to Ground When the Nervous System is Activated Vault
  privateSelfStabilization: {
    fields: ['title', 'situationOrContext', 'whatActivatedOrNeededStabilizing', 'howIStabilizedOrReturnedToGround', 'whatStabilizationLookedOrFeltLike', 'resistanceOrUrgeToStayActivated', 'intensityOfActivationOrNeed', 'whatHelpedStabilize', 'barriersOrInternalConflict', 'bodySensations', 'emotionsPresent', 'afterEffectOrSenseOfGroundedness', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },

  // Private Moments of Self-Attunement & Gently Tuning Into My Inner Signals, Needs, and Body Wisdom Vault
  privateSelfAttunement: {
    fields: ['title', 'situationOrContext', 'whatInnerSignalOrNeedINoticed', 'howITunedInOrListened', 'bodySensationsOrSomaticCues', 'emotionsPresent', 'intensityOfSignalOrNeed', 'whatTheSignalSeemedToBeAskingFor', 'howIRespondedOrAttended', 'barriersOrDistractionFromListening', 'whatHelpedMeAttune', 'afterEffectOrInsight', 'selfCompassionNote', 'reflection', 'notes'] as const,
    storage: 'localStorage-encrypted',
    encryption: 'client-side-passphrase',
    alwaysFree: true,
    privacy: 'device-only',
  },


  // Dashboard Sanctuary Hub
  dashboard: {
    privacyComponent: true,
    quickAccess: true,
    privacyAssurance: true,
    featuresLinked: ['guardian', 'journal', 'eternity', 'wall', 'connect', 'improvement', 'toolkit', 'safety-plan', 'checkin', 'notes', 'recovery', 'gratitude', 'triggers', 'insights', 'meditation', 'regulation', 'values', 'boundaries', 'compassion', 'sleep', 'network', 'selfcare', 'goals', 'habits', 'thoughts', 'strengths', 'coping', 'sensations', 'relapse', 'forgiveness', 'activation', 'exposure', 'anger', 'grief', 'identity', 'selftalk', 'bodyimage', 'relationships', 'communication', 'trauma', 'narrative', 'hope', 'letters', 'problems', 'capacity', 'evening', 'tolerance', 'parts', 'act', 'experiments', 'beliefs', 'modes', 'healthy-adult', 'chain', 'resourcing', 'weekly', 'morning', 'worry', 'acceptance', 'opposite-action', 'interpersonal', 'distress', 'wisemind', 'checkfacts', 'validation', 'abc', 'soothing', 'metta', 'bodyscan', 'rain', 'breath', 'pmr', 'imagery', 'aftercare', 'movement', 'sessions', 'anchors', 'urgesurfing', 'monitoring', 'emotions', 'defusion', 'shame', 'appreciation', 'bestself', 'savoring', 'curiosity', 'awe', 'flow', 'nature', 'creativity', 'play', 'music', 'humor', 'kindness', 'meaning', 'legacy', 'dreams', 'shadow', 'innercritic', 'innerchild', 'futureself', 'pastself', 'intuition', 'selftrust', 'leadership', 'efficacy', 'dialectical', 'compassion-break', 'self-letter', 'self-kindness', 'mantra', 'joy', 'courage', 'connection', 'stillness', 'presence', 'delight', 'contentment', 'agency', 'growth', 'clarity', 'lettinggo', 'integration', 'rest', 'wonder', 'openness', 'authenticity', 'vitality', 'enoughness', 'peace', 'freedom', 'belonging', 'safety-moments', 'resilience', 'hope-moments', 'selftrust', 'selfcompassion', 'selfvalidation', 'selfforgiveness', 'selfworth', 'selflove', 'selfacceptance', 'selfrespect', 'selfconnection', 'selfdiscovery', 'selfintegration', 'selfalignment', 'selfawareness', 'selfexpression', 'selfcelebration', 'selfempowerment', 'selfnurturing', 'selfpresence', 'selfpatience', 'selfreassurance', 'selfjoy', 'selfallowance', 'selfgentleness', 'selfencouragement', 'selfgratitude', 'selfsupport', 'selfadvocacy', 'selfintegrity', 'selfconfidence', 'selfcourage', 'selfpride', 'selfwisdom', 'selfnourishment', 'selfforgiveness-practice', 'selfwholeness', 'selfgrace', 'selfloyalty', 'selfsovereignty', 'selfstewardship', 'selfdevotion', 'selfcuriosity', 'selfinquiry', 'selfwitnessing', 'selfcompassionresponse', 'selfcomforting', 'selfsoothingresponse', 'selftenderness', 'selfholding', 'selfpermission', 'selfhonoring', 'selfcherishing', 'selfprotection', 'selfsufficiency', 'selfhealing', 'selfrest', 'selfstabilization', 'selfattunement', 'selfregulation', 'settings'] as const,
  },
  
  // Privacy Architecture
  privacy: {
    surveillance: 'structurally-impossible',
    dataOwnership: 'user-controlled',
    encryption: 'client-side',
    deletion: 'instant-permanent',
    accountWidePurge: true, // authenticated full data deletion via /api/account/delete
  },
} as const;

export type CrisisTier = typeof NXX_FEATURES.crisisDetection.tiers[number];
export type Persona = typeof NXX_FEATURES.confessionEngine.personas[number];
export type GuardianModel = typeof NXX_FEATURES.guardian.multiModel.options[number];
