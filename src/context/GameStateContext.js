import React, { createContext, useState, useContext, useEffect } from 'react';
import { generateRandomItem } from '../utils/mockAI';

const GameStateContext = createContext();

export const useGameState = () => useContext(GameStateContext);

export const GameStateProvider = ({ children }) => {
  const [profile, setProfile] = useState({
    money: 10000, // Starting money
    influence: 10,
    reputation: 50,
  });

  const [inventory, setInventory] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [marketplaceItems, setMarketplaceItems] = useState([]);

  // Populate initial market
  useEffect(() => {
    const initialItems = Array.from({ length: 6 }, () => generateRandomItem());
    setMarketplaceItems(initialItems);
  }, []);

  const refreshMarket = () => {
    // Keeps some items, adds new ones
    setMarketplaceItems(prev => {
      const keptItems = prev.slice(0, 3);
      const newItems = Array.from({ length: 4 }, () => generateRandomItem());
      return [...keptItems, ...newItems];
    });
  };

  const updateProfile = (updates) => {
    setProfile(prev => ({ ...prev, ...updates }));
  };

  const addItemToInventory = (item) => {
    setInventory(prev => [...prev, item]);
    setMarketplaceItems(prev => prev.filter(i => i.id !== item.id));
  };

  const updateInventoryItem = (id, updates) => {
    setInventory(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
  };

  const removeInventoryItem = (id) => {
    setInventory(prev => prev.filter(item => item.id !== id));
  };

  const addCompany = (company) => {
    setCompanies(prev => [...prev, company]);
  };

  const updateCompany = (id, updates) => {
    setCompanies(prev => prev.map(company => company.id === id ? { ...company, ...updates } : company));
  };

  return (
    <GameStateContext.Provider
      value={{
        profile,
        updateProfile,
        inventory,
        addItemToInventory,
        updateInventoryItem,
        removeInventoryItem,
        companies,
        addCompany,
        updateCompany,
        marketplaceItems,
        setMarketplaceItems,
        refreshMarket
      }}
    >
      {children}
    </GameStateContext.Provider>
  );
};
