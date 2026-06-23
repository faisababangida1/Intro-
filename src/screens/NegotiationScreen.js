import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useGameState } from '../context/GameStateContext';
import { processOffer, generateAnalysis } from '../utils/mockAI';

export default function NegotiationScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { profile, updateProfile, addItemToInventory, removeInventoryItem } = useGameState();
  const { item, aiProfile, playerBriefing, isSelling } = route.params;

  const [messages, setMessages] = useState([]);
  const [offerInput, setOfferInput] = useState('');
  const [round, setRound] = useState(0);
  const maxRounds = 5;
  const [negotiationEnded, setNegotiationEnded] = useState(false);
  const [analysis, setAnalysis] = useState(null);

  useEffect(() => {
    // Initial greeting
    if (isSelling) {
       setMessages([
         { sender: 'AI', text: `I'm interested in buying ${item.name}. How much are you asking?` }
       ]);
    } else {
       setMessages([
         { sender: 'AI', text: `I am selling ${item.name}. What is your initial offer?` }
       ]);
    }
  }, [item, isSelling]);

  const handleSendOffer = () => {
    if (negotiationEnded || !offerInput.trim() || isNaN(offerInput)) return;

    const playerOffer = parseInt(offerInput, 10);

    if (!isSelling && playerOffer > profile.money) {
      Alert.alert("Insufficient Funds", "You don't have enough money for this offer.");
      return;
    }

    const newMessages = [...messages, { sender: 'Player', text: `I offer $${playerOffer.toLocaleString()}` }];
    setMessages(newMessages);
    setOfferInput('');

    const currentRound = round + 1;
    setRound(currentRound);

    const aiResponse = processOffer(playerOffer, aiProfile, currentRound, maxRounds);

    setTimeout(() => {
      setMessages(prev => [...prev, { sender: 'AI', text: aiResponse.responseText }]);

      if (aiResponse.accepted || aiResponse.rejected) {
        setNegotiationEnded(true);
        const resultAnalysis = generateAnalysis(playerOffer, playerBriefing, aiProfile, item);
        setAnalysis(resultAnalysis);

        if (aiResponse.accepted) {
          if (isSelling) {
            updateProfile({ money: profile.money + playerOffer });
            removeInventoryItem(item.id);
          } else {
            updateProfile({ money: profile.money - playerOffer });
            addItemToInventory({ ...item, acquiredPrice: playerOffer });
          }
        }
      }
    }, 1000);
  };

  const renderAnalysis = () => {
    if (!analysis) return null;
    return (
      <View style={styles.analysisContainer}>
        <Text style={styles.analysisTitle}>Post-Negotiation Analysis</Text>
        <Text style={styles.analysisText}>Verdict: {analysis.verdict}</Text>
        <Text style={styles.analysisText}>Your Value Captured: ${analysis.playerValueCaptured.toLocaleString()}</Text>
        <Text style={styles.analysisText}>AI Value Captured: ${Math.floor(analysis.aiValueCaptured).toLocaleString()}</Text>

        <Text style={styles.analysisSubtitle}>AI Hidden Profile Revealed:</Text>
        <Text style={styles.analysisText}>True Valuation: ${Math.floor(analysis.aiHiddenProfile.privateValuation).toLocaleString()}</Text>
        <Text style={styles.analysisText}>Urgency: {analysis.aiHiddenProfile.urgency}</Text>
        <Text style={styles.analysisText}>Greed: {analysis.aiHiddenProfile.greedLevel}</Text>
        <Text style={styles.analysisText}>Tactic: {analysis.tacticsUsed}</Text>

        <TouchableOpacity
          style={styles.doneButton}
          onPress={() => navigation.navigate('MarketplaceList')}
        >
          <Text style={styles.doneButtonText}>Return to Marketplace</Text>
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.briefingContainer}>
        <Text style={styles.briefingTitle}>CONFIDENTIAL BRIEFING</Text>
        <Text style={styles.briefingText}>Asset: {item.name}</Text>
        <Text style={styles.briefingText}>Estimated Value: ${Math.floor(playerBriefing.valuation).toLocaleString()}</Text>
        {isSelling ? (
           <Text style={styles.briefingText}>Min Target: ${Math.floor(playerBriefing.minTargetPrice).toLocaleString()}</Text>
        ) : (
           <Text style={styles.briefingText}>Max Target: ${Math.floor(playerBriefing.maxTargetPrice).toLocaleString()}</Text>
        )}
        <Text style={styles.briefingText}>Urgency: {playerBriefing.urgency}</Text>
        <Text style={styles.briefingNotes}>{playerBriefing.notes}</Text>
      </View>

      <ScrollView style={styles.chatContainer}>
        {messages.map((msg, idx) => (
          <View key={idx} style={[styles.messageBubble, msg.sender === 'Player' ? styles.playerBubble : styles.aiBubble]}>
            <Text style={styles.messageText}>{msg.text}</Text>
          </View>
        ))}
        {analysis && renderAnalysis()}
      </ScrollView>

      {!negotiationEnded && (
        <View style={styles.inputContainer}>
          <Text style={styles.roundText}>Round {round}/{maxRounds}</Text>
          <View style={styles.inputRow}>
            <Text style={styles.currencySymbol}>$</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter your offer..."
              placeholderTextColor="#888"
              keyboardType="numeric"
              value={offerInput}
              onChangeText={setOfferInput}
            />
            <TouchableOpacity style={styles.sendButton} onPress={handleSendOffer}>
              <Text style={styles.sendButtonText}>Offer</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  briefingContainer: {
    padding: 16,
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
  },
  briefingTitle: {
    color: '#ff4444',
    fontWeight: 'bold',
    marginBottom: 8,
    letterSpacing: 1,
  },
  briefingText: {
    color: '#fff',
    fontSize: 14,
    marginBottom: 4,
  },
  briefingNotes: {
    color: '#aaa',
    fontStyle: 'italic',
    marginTop: 8,
    fontSize: 12,
  },
  chatContainer: {
    flex: 1,
    padding: 16,
  },
  messageBubble: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    maxWidth: '80%',
  },
  playerBubble: {
    backgroundColor: '#004d40',
    alignSelf: 'flex-end',
  },
  aiBubble: {
    backgroundColor: '#333',
    alignSelf: 'flex-start',
  },
  messageText: {
    color: '#fff',
    fontSize: 16,
  },
  inputContainer: {
    padding: 16,
    backgroundColor: '#1a1a1a',
    borderTopWidth: 1,
    borderTopColor: '#333',
  },
  roundText: {
    color: '#aaa',
    fontSize: 12,
    marginBottom: 8,
    textAlign: 'center',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  currencySymbol: {
    color: '#fff',
    fontSize: 18,
    marginRight: 8,
  },
  input: {
    flex: 1,
    height: 40,
    backgroundColor: '#222',
    color: '#fff',
    borderRadius: 4,
    paddingHorizontal: 12,
    marginRight: 12,
  },
  sendButton: {
    backgroundColor: '#00ffcc',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 4,
  },
  sendButtonText: {
    color: '#000',
    fontWeight: 'bold',
  },
  analysisContainer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#222',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#444',
  },
  analysisTitle: {
    color: '#00ffcc',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  analysisSubtitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
  },
  analysisText: {
    color: '#ccc',
    fontSize: 14,
    marginBottom: 4,
  },
  doneButton: {
    backgroundColor: '#00ffcc',
    padding: 12,
    borderRadius: 4,
    alignItems: 'center',
    marginTop: 16,
  },
  doneButtonText: {
    color: '#000',
    fontWeight: 'bold',
  }
});
