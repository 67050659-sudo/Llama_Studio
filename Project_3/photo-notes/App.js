import React, { useState, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  StatusBar,
  Platform,
  Animated,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Dice3D from './Dice3D';

export default function App() {
  const [currentRoll, setCurrentRoll] = useState(null);
  const [history, setHistory] = useState([]);
  const spinAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // The list of standard DnD dice types
  const diceTypes = [
    { label: 'D4', sides: 4 },
    { label: 'D6', sides: 6 },
    { label: 'D8', sides: 8 },
    { label: 'D10', sides: 10 },
    { label: 'D12', sides: 12 },
    { label: 'D20', sides: 20 },
    { label: 'D100', sides: 100 },
  ];

  // Generates a random number based on the die sides and updates state
  const rollDie = (die) => {
    const result = Math.floor(Math.random() * die.sides) + 1;
    const rollEntry = {
      id: Date.now().toString(),
      label: die.label,
      result: result,
      timestamp: new Date().toLocaleTimeString(),
    };

    setCurrentRoll(rollEntry);
    setHistory((prev) => [rollEntry, ...prev].slice(0, 50));

    spinAnim.setValue(0);
    scaleAnim.setValue(0.6);
    Animated.parallel([
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 450,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 4,
        tension: 80,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  // Renders a single die button in the grid
  const renderDieButton = (die) => (
    <TouchableOpacity
      key={die.label}
      style={styles.dieButton}
      onPress={() => rollDie(die)}
    >
      <Dice3D type={die.label} size={42} />
      <Text style={styles.dieButtonText}>{die.label}</Text>
    </TouchableOpacity>
  );

  // Renders a historical roll entry in the list
  const renderHistoryItem = ({ item }) => (
    <View style={styles.historyItem}>
      <Text style={styles.historyText}>
        {item.label}: <Text style={styles.historyResult}>{item.result}</Text>
      </Text>
      <Text style={styles.historyTime}>{item.timestamp}</Text>
    </View>
  );

  return (
    <LinearGradient
      colors={['#3d2b1f', '#1a120b', '#000000']}
      style={styles.background}
    >
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" />
        
        <View style={styles.header}>
          <Text style={styles.title}>Elder's Dice</Text>
          <Text style={styles.subtitle}>Touch a die to cast your fate</Text>
        </View>

        <View style={styles.resultContainer}>
          {currentRoll ? (
            <Animated.View
              style={[
                styles.resultBox,
                { transform: [{ rotate: spin }, { scale: scaleAnim }] },
              ]}
            >
              <Dice3D
                type={currentRoll.label}
                size={112}
                value={currentRoll.result}
              />
              <Text style={styles.resultLabel}>{currentRoll.label}</Text>
            </Animated.View>
          ) : (
            <Text style={styles.placeholderText}>Roll to begin</Text>
          )}
        </View>

        <View style={styles.diceGrid}>
          {diceTypes.map(renderDieButton)}
        </View>

        <View style={styles.historySection}>
          <Text style={styles.historyTitle}>Scroll of History</Text>
          <FlatList
            data={history}
            keyExtractor={(item) => item.id}
            renderItem={renderHistoryItem}
            contentContainerStyle={styles.historyList}
            ListEmptyComponent={
              <Text style={styles.emptyHistory}>No rolls recorded yet.</Text>
            }
          />
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    marginTop: 20,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#d4af37', // Gold
    textShadowColor: 'rgba(0, 0, 0, 0.75)',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 5,
    fontFamily: Platform.OS === 'ios' ? 'Papyrus' : 'serif',
  },
  subtitle: {
    fontSize: 14,
    color: '#a68a56',
    marginTop: 5,
    fontStyle: 'italic',
  },
  resultContainer: {
    height: 180,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 20,
  },
  resultBox: {
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 240, 0.1)', // Translucent Ivory
    padding: 30,
    borderRadius: 100,
    borderWidth: 2,
    borderColor: '#d4af37',
    width: 160,
    height: 160,
    justifyContent: 'center',
  },
  resultLabel: {
    fontSize: 18,
    color: '#a68a56',
    fontWeight: '600',
  },
  resultValue: {
    fontSize: 64,
    fontWeight: 'bold',
    color: '#fffff0', // Ivory
  },
  placeholderText: {
    fontSize: 20,
    color: '#4a3728',
    fontStyle: 'italic',
  },
  diceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    paddingHorizontal: 20,
    gap: 15,
  },
  dieButton: {
    backgroundColor: '#4a3728',
    width: 70,
    height: 70,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#d4af37',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  dieButtonText: {
    color: '#d4af37',
    fontSize: 18,
    fontWeight: 'bold',
  },
  historySection: {
    flex: 1,
    marginTop: 30,
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    padding: 20,
  },
  historyTitle: {
    fontSize: 20,
    color: '#d4af37',
    marginBottom: 15,
    textAlign: 'center',
    fontWeight: 'bold',
    fontFamily: Platform.OS === 'ios' ? 'Papyrus' : 'serif',
  },
  historyList: {
    paddingBottom: 20,
  },
  historyItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212, 175, 55, 0.2)',
  },
  historyText: {
    color: '#a68a56',
    fontSize: 16,
  },
  historyResult: {
    color: '#fffff0',
    fontWeight: 'bold',
  },
  historyTime: {
    color: '#4a3728',
    fontSize: 12,
  },
  emptyHistory: {
    textAlign: 'center',
    color: '#4a3728',
    marginTop: 20,
    fontStyle: 'italic',
  },
});
