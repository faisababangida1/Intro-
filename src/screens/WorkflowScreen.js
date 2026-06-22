import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { useGameState } from '../context/GameStateContext';
import { generateResearchOutcomes } from '../utils/mockAI';

export default function WorkflowScreen() {
  const { inventory, updateInventoryItem, removeInventoryItem, updateProfile, profile } = useGameState();
  const [researchingId, setResearchingId] = useState(null);

  const handleResearch = (item, path = 'Standard') => {
    const costMultiplier = path === 'Aggressive' ? 0.2 : (path === 'Cautious' ? 0.05 : 0.1);
    const researchCost = Math.floor(item.baseValue * costMultiplier);

    if (profile.money < researchCost) {
      Alert.alert("Insufficient Funds", `Research requires $${researchCost.toLocaleString()}.`);
      return;
    }

    Alert.alert(
      `Confirm ${path} Research`,
      `Initiate ${path} R&D for $${researchCost.toLocaleString()}?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Proceed",
          onPress: () => processResearch(item, researchCost, path)
        }
      ]
    );
  };

  const processResearch = (item, cost, path) => {
    updateProfile({ money: profile.money - cost });
    setResearchingId(item.id);

    // Simulate time taken
    setTimeout(() => {
      const outcome = generateResearchOutcomes(item, path);

      Alert.alert(
        "Research Complete",
        `${outcome.message}\n\nOutcome: ${outcome.resultType}\nNew Estimated Value: $${outcome.newValue.toLocaleString()}`,
        [{ text: "OK" }]
      );

      if (outcome.resultType === 'Total Loss') {
        removeInventoryItem(item.id);
      } else {
        updateInventoryItem(item.id, {
          baseValue: outcome.newValue,
          status: outcome.resultType,
          name: outcome.resultType === 'Prototype Created' ? `${item.name} (Prototype)` : item.name
        });
      }
      setResearchingId(null);
    }, 2000);
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemDetails}>Type: {item.type}</Text>
        <Text style={styles.itemDetails}>Est. Value: ${item.baseValue.toLocaleString()}</Text>
        <Text style={styles.itemDetails}>Status: {item.status || 'Raw Asset'}</Text>
      </View>
      {researchingId === item.id ? (
        <View style={[styles.researchButton, styles.researchingButton]}>
           <Text style={styles.researchButtonText}>Researching...</Text>
        </View>
      ) : (
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.researchButton, { backgroundColor: '#4caf50' }]}
            onPress={() => handleResearch(item, 'Cautious')}
            disabled={researchingId !== null}
          >
            <Text style={styles.researchButtonText}>Cautious</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.researchButton, { backgroundColor: '#ff9800' }]}
            onPress={() => handleResearch(item, 'Standard')}
            disabled={researchingId !== null}
          >
            <Text style={styles.researchButtonText}>Standard</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.researchButton, { backgroundColor: '#f44336' }]}
            onPress={() => handleResearch(item, 'Aggressive')}
            disabled={researchingId !== null}
          >
            <Text style={styles.researchButtonText}>Aggressive</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>R&D Workshop (Inventory)</Text>
      <Text style={styles.subtitle}>Select an asset to develop, validate, or prototype.</Text>

      {inventory.length === 0 ? (
        <Text style={styles.emptyText}>Your inventory is empty. Acquire assets in the Marketplace first.</Text>
      ) : (
        <FlatList
          data={inventory}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginTop: 16,
    marginBottom: 4,
  },
  subtitle: {
    color: '#aaa',
    fontSize: 14,
    marginHorizontal: 16,
    marginBottom: 16,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#333',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  cardContent: {
    flex: 1,
  },
  itemName: {
    color: '#00ffcc',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  itemDetails: {
    color: '#ccc',
    fontSize: 12,
    marginBottom: 2,
  },
  actionRow: {
    flexDirection: 'column',
    gap: 8,
    marginLeft: 12,
  },
  researchButton: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  researchingButton: {
    backgroundColor: '#555',
  },
  researchButtonText: {
    color: '#000',
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#888',
    textAlign: 'center',
    marginTop: 40,
  }
});
