import React from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useGameState } from '../context/GameStateContext';
import { useNavigation } from '@react-navigation/native';
import { generateAIProfile, generatePlayerBriefing } from '../utils/mockAI';

export default function MarketplaceScreen() {
  const { profile, marketplaceItems, inventory, refreshMarket, removeInventoryItem, updateProfile } = useGameState();
  const navigation = useNavigation();

  const handleStartNegotiation = (item, isSelling = false) => {
    // Generate AI profile and player briefing for this specific negotiation session
    const aiProfile = generateAIProfile(item.baseValue, isSelling);
    const playerBriefing = generatePlayerBriefing(item, isSelling);

    navigation.navigate('Negotiation', {
      item,
      aiProfile,
      playerBriefing,
      isSelling
    });
  };

  const renderMarketItem = ({ item }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.image }} style={styles.image} />
      <View style={styles.cardContent}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemType}>{item.type}</Text>
        <Text style={styles.itemDescription} numberOfLines={2}>{item.description}</Text>
        <Text style={styles.sellerInfo}>Seller: Unknown Entity</Text>
        <TouchableOpacity
          style={styles.negotiateButton}
          onPress={() => handleStartNegotiation(item, false)}
        >
          <Text style={styles.negotiateButtonText}>Buy (Negotiate)</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderInventoryItem = ({ item }) => (
    <View style={styles.card}>
      <Image source={{ uri: item.image }} style={styles.image} />
      <View style={styles.cardContent}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemType}>{item.type}</Text>
        <Text style={styles.itemDescription}>Status: {item.status || 'Raw Asset'}</Text>
        <Text style={styles.itemDescription}>Est. Value: ${item.baseValue.toLocaleString()}</Text>
        <TouchableOpacity
          style={[styles.negotiateButton, styles.sellButton]}
          onPress={() => handleStartNegotiation(item, true)}
        >
          <Text style={styles.negotiateButtonText}>Sell on Market</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.balanceText}>Funds: ${profile.money.toLocaleString()}</Text>
        <Text style={styles.statsText}>Influence: {profile.influence} | Rep: {profile.reputation}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Available Opportunities</Text>
          <TouchableOpacity onPress={refreshMarket} style={styles.refreshButton}>
             <Text style={styles.refreshButtonText}>Refresh Market</Text>
          </TouchableOpacity>
        </View>

        {marketplaceItems.length === 0 ? (
          <Text style={styles.emptyText}>No items available on the market right now.</Text>
        ) : (
          <FlatList
            data={marketplaceItems}
            keyExtractor={(item) => item.id}
            renderItem={renderMarketItem}
            scrollEnabled={false}
          />
        )}

        <Text style={styles.sectionTitle}>Your Inventory (Sell Assets)</Text>
        {inventory.length === 0 ? (
          <Text style={styles.emptyText}>You have no assets to sell.</Text>
        ) : (
          <FlatList
            data={inventory}
            keyExtractor={(item) => item.id}
            renderItem={renderInventoryItem}
            scrollEnabled={false}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    padding: 16,
    backgroundColor: '#1a1a1a',
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  balanceText: {
    color: '#00ffcc',
    fontSize: 18,
    fontWeight: 'bold',
  },
  statsText: {
    color: '#aaa',
    fontSize: 14,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 16,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginVertical: 16,
  },
  refreshButton: {
    backgroundColor: '#333',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 4,
  },
  refreshButtonText: {
    color: '#fff',
    fontSize: 12,
  },
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#333',
  },
  image: {
    width: '100%',
    height: 150,
  },
  cardContent: {
    padding: 12,
  },
  itemName: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  itemType: {
    color: '#00ffcc',
    fontSize: 12,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  itemDescription: {
    color: '#ccc',
    fontSize: 14,
    marginBottom: 12,
  },
  sellerInfo: {
    color: '#888',
    fontSize: 12,
    fontStyle: 'italic',
    marginBottom: 12,
  },
  negotiateButton: {
    backgroundColor: '#00ffcc',
    padding: 10,
    borderRadius: 4,
    alignItems: 'center',
  },
  sellButton: {
    backgroundColor: '#ff4444',
  },
  negotiateButtonText: {
    color: '#000',
    fontWeight: 'bold',
  },
  emptyText: {
    color: '#888',
    textAlign: 'center',
    marginTop: 20,
    marginBottom: 40,
  }
});
