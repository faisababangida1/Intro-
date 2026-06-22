// Utility to simulate AI for negotiations, research paths, and analysis

// Dictionary of parts to generate random items
const ITEM_ADJECTIVES = ['Abandoned', 'Efficient', 'Suspicious', 'Alpha-stage', 'Experimental', 'Quantum', 'Automated', 'Bio-engineered', 'Cybernetic', 'Next-Gen', 'Dilapidated', 'Uncharted'];
const ITEM_NOUNS = ['Warehouse', 'Battery', 'Mineral Rights', 'Social App', 'Drone', 'Algorithm', 'Microchip', 'Satellite', 'Data Center', 'Patent', 'Blueprint', 'Formula'];
const ITEM_TYPES = ['Real Estate', 'Patent', 'Mineral Rights', 'Software', 'Hardware', 'Data', 'Biotech', 'Speculative'];

// Helper to get random image URL
const getRandomImage = (keyword) => `https://picsum.photos/seed/${Math.random().toString(36).substring(7)}/200/300`;

export const generateRandomItem = () => {
  const name = `${ITEM_ADJECTIVES[Math.floor(Math.random() * ITEM_ADJECTIVES.length)]} ${ITEM_NOUNS[Math.floor(Math.random() * ITEM_NOUNS.length)]}`;
  const type = ITEM_TYPES[Math.floor(Math.random() * ITEM_TYPES.length)];
  const baseValue = Math.floor(Math.random() * 100000) + 1000;

  return {
    id: Date.now().toString() + Math.random().toString(36).substring(7),
    name,
    type,
    description: `A highly speculative asset in the ${type} sector. Opportunities and risks are both present.`,
    image: getRandomImage(type),
    baseValue
  };
};

// Generate hidden profile for an AI seller/buyer
export const generateAIProfile = (itemBaseValue, isBuyer = false) => {
  const desperation = Math.random(); // 0 to 1
  const greed = Math.random();
  const confidence = Math.random();

  // Base valuation can deviate by up to 30% from the actual base value
  const valuationModifier = 0.7 + (Math.random() * 0.6);
  const privateValuation = itemBaseValue * valuationModifier;

  let targetPrice;
  if (isBuyer) {
     // AI wants to buy it low. The more desperate they are, the more they will pay.
     targetPrice = privateValuation * (1 - (greed * 0.5) + (desperation * 0.3));
  } else {
     // AI wants to sell it high. The more desperate they are, the less they will take.
     targetPrice = privateValuation * (1 + (greed * 0.5) - (desperation * 0.3));
  }

  return {
    isBuyer,
    desperation,
    greed,
    confidence,
    privateValuation,
    targetPrice,
    urgency: desperation > 0.7 ? 'High' : desperation > 0.3 ? 'Medium' : 'Low',
    stubbornness: confidence > 0.7 ? 'High' : 'Low'
  };
};

// Generate private briefing for the player
export const generatePlayerBriefing = (item, isSelling = false) => {
  const playerValuation = item.baseValue * (0.8 + (Math.random() * 0.4));
  let maxTargetPrice, minTargetPrice;

  if (isSelling) {
    minTargetPrice = playerValuation * 0.8;
    return {
      valuation: playerValuation,
      urgency: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
      minTargetPrice,
      notes: `Our analysts estimate the true market value of ${item.name} could be around $${playerValuation.toLocaleString()}. Try to get at least $${Math.floor(minTargetPrice).toLocaleString()}.`
    };
  } else {
    maxTargetPrice = playerValuation * 1.2;
    return {
      valuation: playerValuation,
      urgency: ['Low', 'Medium', 'High'][Math.floor(Math.random() * 3)],
      maxTargetPrice,
      notes: `Our analysts estimate the true market value of ${item.name} could be around $${playerValuation.toLocaleString()}. Try not to exceed $${Math.floor(maxTargetPrice).toLocaleString()}.`
    };
  }
};

// Simulate AI response to a player offer
export const processOffer = (playerOffer, aiProfile, currentRound, maxRounds) => {
  let responseText = '';
  let accepted = false;
  let rejected = false;
  let counterOffer = 0;

  const dealIsGood = aiProfile.isBuyer ? (playerOffer <= aiProfile.targetPrice) : (playerOffer >= aiProfile.targetPrice);

  if (dealIsGood) {
    accepted = true;
    const acceptPhrases = [
      "That's a deal I can agree to. Pleasure doing business.",
      "Excellent. We have an agreement.",
      "You've got yourself a deal. I'll send the paperwork over."
    ];
    responseText = acceptPhrases[Math.floor(Math.random() * acceptPhrases.length)];
  } else if (currentRound >= maxRounds) {
    rejected = true;
    const rejectPhrases = [
      "We're too far apart, and I don't have time for this. Deal's off.",
      "This is a waste of my time. I'm withdrawing my interest.",
      "I think we are done here. Good day."
    ];
    responseText = rejectPhrases[Math.floor(Math.random() * rejectPhrases.length)];
  } else {
    // Determine counter offer
    const flexibility = aiProfile.desperation * 0.5;

    // Simple counter logic: halfway between current target and offer, influenced by flexibility
    counterOffer = aiProfile.targetPrice + ((playerOffer - aiProfile.targetPrice) * flexibility);

    // Ensure counter offer isn't worse than their target (unless desperate)
    if (aiProfile.isBuyer) {
        if (counterOffer > aiProfile.targetPrice && aiProfile.desperation < 0.8) {
            counterOffer = aiProfile.targetPrice * (1 - (Math.random() * 0.1));
        }
    } else {
        if (counterOffer < aiProfile.targetPrice && aiProfile.desperation < 0.8) {
            counterOffer = aiProfile.targetPrice * (1 + (Math.random() * 0.1));
        }
    }

    const aiBetterDeal = aiProfile.isBuyer ? (counterOffer > playerOffer) : (counterOffer < playerOffer);

    if (aiBetterDeal) {
        // Edge case: AI accidentally calculated a lower/higher counter than player offer, just accept
        accepted = true;
        const acceptPhrases = [
          "You drive a hard bargain. I accept.",
          "Fine, let's just get this done. Agreed.",
          "I can live with that. Deal."
        ];
        responseText = acceptPhrases[Math.floor(Math.random() * acceptPhrases.length)];
    } else {
        const counterPhrases = aiProfile.isBuyer ? [
            `That's too high. I can offer $${Math.floor(counterOffer).toLocaleString()}. Take it or leave it.`,
            `My budget is strict. Best I can do is $${Math.floor(counterOffer).toLocaleString()}.`,
            `I'm looking for a better deal. Let's say $${Math.floor(counterOffer).toLocaleString()}.`
        ] : [
            `That's too low. Based on my valuation, I need $${Math.floor(counterOffer).toLocaleString()}.`,
            `I can't let it go for that. How about $${Math.floor(counterOffer).toLocaleString()}?`,
            `The asset is worth more. My counter is $${Math.floor(counterOffer).toLocaleString()}.`
        ];
        responseText = counterPhrases[Math.floor(Math.random() * counterPhrases.length)];
    }
  }

  return {
    accepted,
    rejected,
    responseText,
    counterOffer: Math.floor(counterOffer)
  };
};

// Generate post-negotiation analysis
export const generateAnalysis = (finalPrice, playerBriefing, aiProfile, item) => {
  let playerValueCaptured, aiValueCaptured;

  if (aiProfile.isBuyer) { // Player is selling
    playerValueCaptured = finalPrice - playerBriefing.valuation;
    aiValueCaptured = aiProfile.privateValuation - finalPrice;
  } else { // Player is buying
    playerValueCaptured = playerBriefing.valuation - finalPrice;
    aiValueCaptured = finalPrice - aiProfile.privateValuation;
  }

  let verdict = '';
  if (playerValueCaptured > 0 && playerValueCaptured > aiValueCaptured) {
    verdict = "Excellent deal. You captured significant value.";
  } else if (playerValueCaptured > 0) {
    verdict = "Good deal. Both sides walked away happy, but the AI got a slightly better margin.";
  } else {
    verdict = "Poor deal. You overpaid/undersold compared to your own valuation.";
  }

  return {
    verdict,
    playerValueCaptured,
    aiValueCaptured,
    aiHiddenProfile: {
      privateValuation: aiProfile.privateValuation,
      urgency: aiProfile.urgency,
      greedLevel: (aiProfile.greed * 100).toFixed(0) + '%'
    },
    tacticsUsed: "The AI leveraged their " + (aiProfile.confidence > 0.6 ? "confidence" : "desperation") + " to influence the final price."
  };
};

// Workflow: Generate research outcomes based on path
export const generateResearchOutcomes = (item, path = 'Standard') => {
  let roll = Math.random();

  // Modify roll based on path
  if (path === 'Aggressive') {
    // Higher chance of breakthrough, but also higher chance of total loss
    roll = roll > 0.5 ? roll + 0.2 : roll - 0.2;
  } else if (path === 'Cautious') {
    // Lower chance of breakthrough, but safer
    roll = roll * 0.6 + 0.3; // Constrain between 0.3 and 0.9
  }

  let resultType = 'Validation';
  let newValueMultiplier = 1.1;
  let message = 'Research completed smoothly.';

  if (roll > 0.9) {
    resultType = 'Breakthrough';
    newValueMultiplier = 2.5;
    message = 'Incredible discovery! We found hidden potential.';
  } else if (roll > 0.6) {
    resultType = 'Prototype Created';
    newValueMultiplier = 1.5;
    message = 'Successfully developed a working prototype.';
  } else if (roll > 0.3) {
    resultType = 'Validation';
    newValueMultiplier = 1.2;
    message = 'The asset has been validated, increasing its market value slightly.';
  } else if (roll > 0.1) {
    resultType = 'Partial Failure';
    newValueMultiplier = 0.8;
    message = 'Research hit a dead end. Some value was lost.';
  } else {
    resultType = 'Total Loss';
    newValueMultiplier = 0.2;
    message = 'Catastrophic failure during research. Asset severely devalued.';
  }

  return {
    resultType,
    newValue: Math.floor(item.baseValue * newValueMultiplier),
    message
  };
};
