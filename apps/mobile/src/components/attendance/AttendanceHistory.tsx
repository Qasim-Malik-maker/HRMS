import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { useAttendanceHistory } from '../../hooks/use-attendance';
import { format } from 'date-fns';

export default function AttendanceHistory() {
  const [startDate, setStartDate] = useState(
    format(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd')
  );
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const { data, isLoading } = useAttendanceHistory({
    startDate,
    endDate,
  });

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'present':
        return '#10b981';
      case 'absent':
        return '#ef4444';
      case 'half-day':
        return '#f59e0b';
      case 'leave':
        return '#3b82f6';
      default:
        return '#6b7280';
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <Text style={styles.loadingText}>Loading history...</Text>
      </View>
    );
  }

  const records = data?.data || [];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Attendance History</Text>
      {records.length === 0 ? (
        <Text style={styles.emptyText}>No attendance records found</Text>
      ) : (
        <FlatList
          data={records}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.recordCard}>
              <View style={styles.recordHeader}>
                <Text style={styles.recordDate}>
                  {format(new Date(item.date), 'MMM dd, yyyy')}
                </Text>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: getStatusColor(item.status) + '20' },
                  ]}
                >
                  <Text
                    style={[
                      styles.statusText,
                      { color: getStatusColor(item.status) },
                    ]}
                  >
                    {item.status}
                  </Text>
                </View>
              </View>
              <View style={styles.recordDetails}>
                {item.clockIn && (
                  <Text style={styles.detailText}>
                    In: {format(new Date(item.clockIn), 'HH:mm')}
                  </Text>
                )}
                {item.clockOut && (
                  <Text style={styles.detailText}>
                    Out: {format(new Date(item.clockOut), 'HH:mm')}
                  </Text>
                )}
                {item.workHours > 0 && (
                  <Text style={styles.detailText}>
                    Hours: {item.workHours.toFixed(2)}h
                  </Text>
                )}
              </View>
              {item.isLate && (
                <Text style={styles.warningText}>⚠️ Late Arrival</Text>
              )}
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    backgroundColor: '#fff',
    marginTop: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 16,
  },
  loadingText: {
    textAlign: 'center',
    color: '#6b7280',
    padding: 20,
  },
  emptyText: {
    textAlign: 'center',
    color: '#6b7280',
    padding: 20,
  },
  recordCard: {
    padding: 16,
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    marginBottom: 12,
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  recordDate: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  recordDetails: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#6b7280',
  },
  warningText: {
    fontSize: 12,
    color: '#f59e0b',
    marginTop: 8,
  },
});

