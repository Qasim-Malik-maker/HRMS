import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

export default function LeavesScreen() {
  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Leaves</Text>
        <Text style={styles.subtitle}>Apply for leave and view balance</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.placeholder}>Leave management features coming soon...</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  content: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 400,
  },
  placeholder: {
    fontSize: 16,
    color: '#6b7280',
  },
});

