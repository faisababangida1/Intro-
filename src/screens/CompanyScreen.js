import React from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert, ScrollView } from 'react-native';
import { useGameState } from '../context/GameStateContext';

export default function CompanyScreen() {
  const { inventory, removeInventoryItem, companies, addCompany, updateCompany, profile, updateProfile } = useGameState();

  const handleCreateCompany = (asset) => {
    Alert.alert(
      "Found Company",
      `Create a new company based on ${asset.name}? This will remove the asset from your inventory and require an initial investment of $5,000.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Found Company",
          onPress: () => {
            if (profile.money < 5000) {
              Alert.alert("Insufficient Funds", "You need $5,000 to found a company.");
              return;
            }
            updateProfile({ money: profile.money - 5000, influence: profile.influence + 5 });
            removeInventoryItem(asset.id);
            addCompany({
              id: Date.now().toString(),
              name: `${asset.name} Corp`,
              baseAsset: asset,
              valuation: asset.baseValue * 1.5, // Initial bump in valuation
              equityOwned: 100, // Player owns 100% initially
              cash: 5000,
            });
          }
        }
      ]
    );
  };

  const handleRaiseCapital = (company) => {
    // Simulate finding an investor
    const investorValuation = company.valuation * (0.8 + Math.random() * 0.4);
    const equityToSell = 10; // Sell 10%
    const investmentAmount = investorValuation * (equityToSell / 100);

    if (company.equityOwned < equityToSell) {
      Alert.alert("Error", "Not enough equity left to sell.");
      return;
    }

    Alert.alert(
      "Investor Offer",
      `An AI investor is offering $${Math.floor(investmentAmount).toLocaleString()} for ${equityToSell}% equity based on a $${Math.floor(investorValuation).toLocaleString()} valuation.`,
      [
        { text: "Reject", style: "cancel" },
        {
          text: "Accept",
          onPress: () => {
            updateCompany(company.id, {
              equityOwned: company.equityOwned - equityToSell,
              cash: company.cash + investmentAmount,
              valuation: investorValuation // New valuation post-money
            });
            updateProfile({ influence: profile.influence + 2 });
          }
        }
      ]
    );
  };

  const handleExpandOperations = (company) => {
    const expansionCost = company.cash * 0.5; // Spend 50% of cash

    if (expansionCost < 1000) {
       Alert.alert("Insufficient Funds", "Company needs more cash to expand operations.");
       return;
    }

    Alert.alert(
      "Expand Operations",
      `Spend $${Math.floor(expansionCost).toLocaleString()} of company cash to expand operations? This will increase valuation but use up liquid assets.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Expand",
          onPress: () => {
             // 20-50% bump in valuation
             const newValuation = company.valuation * (1.2 + Math.random() * 0.3);
             updateCompany(company.id, {
                cash: company.cash - expansionCost,
                valuation: newValuation
             });
             Alert.alert("Expansion Successful", "Company valuation has increased!");
          }
        }
      ]
    );
  };

  const handleTakeDividends = (company) => {
    const dividendAmount = company.cash * 0.2; // Take 20% of cash as dividend

    if (dividendAmount < 100) {
       Alert.alert("No Cash", "Company doesn't have enough cash to pay meaningful dividends.");
       return;
    }

    // Only get dividend proportional to equity owned
    const playerShare = dividendAmount * (company.equityOwned / 100);

    Alert.alert(
      "Take Dividends",
      `Withdraw $${Math.floor(playerShare).toLocaleString()} to your personal funds?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Withdraw",
          onPress: () => {
             updateCompany(company.id, {
                cash: company.cash - dividendAmount
             });
             updateProfile({ money: profile.money + playerShare });
          }
        }
      ]
    );
  };

  const renderAsset = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardContent}>
        <Text style={styles.itemName}>{item.name}</Text>
        <Text style={styles.itemDetails}>Est. Value: ${item.baseValue.toLocaleString()}</Text>
      </View>
      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => handleCreateCompany(item)}
      >
        <Text style={styles.actionButtonText}>Found Corp</Text>
      </TouchableOpacity>
    </View>
  );

  const renderCompany = ({ item }) => (
    <View style={styles.companyCard}>
      <Text style={styles.companyName}>{item.name}</Text>
      <Text style={styles.companyDetails}>Valuation: ${Math.floor(item.valuation).toLocaleString()}</Text>
      <Text style={styles.companyDetails}>Your Equity: {item.equityOwned}%</Text>
      <Text style={styles.companyDetails}>Company Cash: ${Math.floor(item.cash).toLocaleString()}</Text>

      <View style={styles.companyActions}>
        <TouchableOpacity
          style={styles.investButton}
          onPress={() => handleRaiseCapital(item)}
        >
          <Text style={styles.investButtonText}>Raise Cap</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.expandButton}
          onPress={() => handleExpandOperations(item)}
        >
          <Text style={styles.investButtonText}>Expand</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.dividendButton}
          onPress={() => handleTakeDividends(item)}
        >
          <Text style={styles.investButtonText}>Dividends</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const eligibleAssets = inventory.filter(i => i.status === 'Breakthrough' || i.status === 'Prototype Created' || i.baseValue > 50000);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerText}>Corporate Holdings</Text>
        <Text style={styles.statsText}>Influence: {profile.influence}</Text>
      </View>

      <Text style={styles.sectionTitle}>Active Companies</Text>
      {companies.length === 0 ? (
        <Text style={styles.emptyText}>You haven't founded any companies yet.</Text>
      ) : (
        <FlatList
          data={companies}
          keyExtractor={(item) => item.id}
          renderItem={renderCompany}
          scrollEnabled={false}
          contentContainerStyle={styles.list}
        />
      )}

      <Text style={styles.sectionTitle}>Eligible Assets for Incorporation</Text>
      <Text style={styles.subtitle}>Only high-value assets or successful prototypes can be incorporated.</Text>
      {eligibleAssets.length === 0 ? (
        <Text style={styles.emptyText}>No eligible assets in inventory. Go to R&D.</Text>
      ) : (
        <FlatList
          data={eligibleAssets}
          keyExtractor={(item) => item.id}
          renderItem={renderAsset}
          scrollEnabled={false}
          contentContainerStyle={styles.list}
        />
      )}
    </ScrollView>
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
  headerText: {
    color: '#00ffcc',
    fontSize: 18,
    fontWeight: 'bold',
  },
  statsText: {
    color: '#aaa',
    fontSize: 14,
  },
  sectionTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 'bold',
    marginHorizontal: 16,
    marginTop: 20,
    marginBottom: 4,
  },
  subtitle: {
    color: '#aaa',
    fontSize: 12,
    marginHorizontal: 16,
    marginBottom: 12,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 20,
  },
  card: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#333',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 12,
  },
  companyCard: {
    backgroundColor: '#112233',
    borderRadius: 8,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#00ffcc',
    padding: 16,
  },
  cardContent: {
    flex: 1,
  },
  itemName: {
    color: '#ccc',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  itemDetails: {
    color: '#888',
    fontSize: 12,
  },
  companyName: {
    color: '#00ffcc',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  companyDetails: {
    color: '#ddd',
    fontSize: 14,
    marginBottom: 4,
  },
  actionButton: {
    backgroundColor: '#0077ff',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 4,
    marginLeft: 12,
  },
  actionButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  companyActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#334455',
    paddingTop: 12,
  },
  investButton: {
    backgroundColor: '#00ffcc',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 4,
    flex: 1,
    marginRight: 4,
    alignItems: 'center'
  },
  expandButton: {
    backgroundColor: '#ff9800',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 4,
    flex: 1,
    marginHorizontal: 4,
    alignItems: 'center'
  },
  dividendButton: {
    backgroundColor: '#4caf50',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 4,
    flex: 1,
    marginLeft: 4,
    alignItems: 'center'
  },
  investButtonText: {
    color: '#000',
    fontWeight: 'bold',
    fontSize: 12,
  },
  emptyText: {
    color: '#888',
    fontStyle: 'italic',
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 20,
  }
});
