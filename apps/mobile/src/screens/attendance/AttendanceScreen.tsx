import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useTodayAttendance, useClockIn, useClockOut } from '../../hooks/use-attendance';
import { getCurrentLocation, LocationData } from '../../utils/location';
import { takePhoto, pickImageFromGallery, ImageResult } from '../../utils/camera';
import { addToOfflineQueue } from '../../utils/offline-storage';
import NetInfo from '@react-native-community/netinfo';
import { format } from 'date-fns';
import AttendanceHistory from '../../components/attendance/AttendanceHistory';

export default function AttendanceScreen() {
  const { data: today, isLoading } = useTodayAttendance();
  const clockIn = useClockIn();
  const clockOut = useClockOut();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [location, setLocation] = useState<LocationData | null>(null);
  const [photo, setPhoto] = useState<ImageResult | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [isGettingLocation, setIsGettingLocation] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsOnline(state.isConnected ?? false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    // Get location on mount
    handleGetLocation();
  }, []);

  const handleGetLocation = async () => {
    setIsGettingLocation(true);
    try {
      const loc = await getCurrentLocation();
      setLocation(loc);
    } catch (error: any) {
      Alert.alert('Location Error', error.message);
    } finally {
      setIsGettingLocation(false);
    }
  };

  const handleTakePhoto = async () => {
    try {
      const result = await takePhoto();
      if (result) {
        setPhoto(result);
      }
    } catch (error: any) {
      Alert.alert('Camera Error', error.message);
    }
  };

  const handlePickPhoto = async () => {
    try {
      const result = await pickImageFromGallery();
      if (result) {
        setPhoto(result);
      }
    } catch (error: any) {
      Alert.alert('Gallery Error', error.message);
    }
  };

  const handleClockIn = async () => {
    if (!location) {
      Alert.alert('Location Required', 'Please wait for location to be captured');
      return;
    }

    const clockInData: any = {
      latitude: location.latitude,
      longitude: location.longitude,
      location: location.address,
      deviceInfo: 'Mobile App',
    };

    // Add photo file if available
    if (photo) {
      clockInData.photoFile = photo;
    }

    if (isOnline) {
      try {
        await clockIn.mutateAsync(clockInData);
      } catch (error) {
        // If online request fails, add to offline queue
        // Note: For offline, we store photo URI, not the file
        await addToOfflineQueue({
          type: 'clock_in',
          data: {
            ...clockInData,
            photo: photo?.uri,
            photoFile: undefined, // Don't store file in offline queue
          },
        });
        Alert.alert(
          'Queued',
          'Clock in request has been queued and will be synced when online'
        );
      }
    } else {
      // Offline mode - add to queue
      await addToOfflineQueue({
        type: 'clock_in',
        data: {
          ...clockInData,
          photo: photo?.uri,
          photoFile: undefined, // Don't store file in offline queue
        },
      });
      Alert.alert(
        'Queued',
        'Clock in request has been queued and will be synced when online'
      );
    }
  };

  const handleClockOut = async () => {
    if (isOnline) {
      try {
        await clockOut.mutateAsync({});
      } catch (error) {
        // If online request fails, add to offline queue
        await addToOfflineQueue({
          type: 'clock_out',
          data: {},
        });
        Alert.alert(
          'Queued',
          'Clock out request has been queued and will be synced when online'
        );
      }
    } else {
      // Offline mode - add to queue
      await addToOfflineQueue({
        type: 'clock_out',
        data: {},
      });
      Alert.alert(
        'Queued',
        'Clock out request has been queued and will be synced when online'
      );
    }
  };

  const hasClockedIn = today?.clockIn;
  const hasClockedOut = today?.clockOut;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Attendance</Text>
        <Text style={styles.subtitle}>Clock in/out for today</Text>
      </View>

      {/* Connection Status */}
      <View style={[styles.statusBar, !isOnline && styles.statusBarOffline]}>
        <Text style={styles.statusText}>
          {isOnline ? '🟢 Online' : '🔴 Offline'}
        </Text>
      </View>

      {/* Current Time */}
      <View style={styles.timeContainer}>
        <Text style={styles.time}>{format(currentTime, 'HH:mm:ss')}</Text>
        <Text style={styles.date}>{format(currentTime, 'EEEE, MMMM dd, yyyy')}</Text>
      </View>

      {/* Today's Status */}
      {today && (
        <View style={styles.statusContainer}>
          {today.clockIn && (
            <View style={[styles.statusCard, styles.statusCardGreen]}>
              <Text style={styles.statusIcon}>✅</Text>
              <View style={styles.statusTextContainer}>
                <Text style={styles.statusTitle}>Clocked In</Text>
                <Text style={styles.statusTime}>
                  {format(new Date(today.clockIn), 'HH:mm')}
                </Text>
              </View>
            </View>
          )}
          {today.clockOut && (
            <View style={[styles.statusCard, styles.statusCardBlue]}>
              <Text style={styles.statusIcon}>🏁</Text>
              <View style={styles.statusTextContainer}>
                <Text style={styles.statusTitle}>Clocked Out</Text>
                <Text style={styles.statusTime}>
                  {format(new Date(today.clockOut), 'HH:mm')}
                </Text>
              </View>
            </View>
          )}
          {today.workHours > 0 && (
            <View style={styles.workHoursContainer}>
              <Text style={styles.workHoursLabel}>Work Hours:</Text>
              <Text style={styles.workHoursValue}>
                {today.workHours.toFixed(2)} hrs
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Location */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Location</Text>
          <TouchableOpacity onPress={handleGetLocation} disabled={isGettingLocation}>
            {isGettingLocation ? (
              <ActivityIndicator size="small" color="#3b82f6" />
            ) : (
              <Text style={styles.refreshButton}>🔄 Refresh</Text>
            )}
          </TouchableOpacity>
        </View>
        {location ? (
          <View style={styles.locationContainer}>
            <Text style={styles.locationText}>
              📍 {location.address || 'Location captured'}
            </Text>
            <Text style={styles.locationCoords}>
              {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
            </Text>
          </View>
        ) : (
          <Text style={styles.noLocationText}>No location available</Text>
        )}
      </View>

      {/* Photo */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Photo (Optional)</Text>
        {photo ? (
          <View style={styles.photoContainer}>
            <Image source={{ uri: photo.uri }} style={styles.photo} />
            <TouchableOpacity
              style={styles.removePhotoButton}
              onPress={() => setPhoto(null)}
            >
              <Text style={styles.removePhotoText}>Remove</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.photoButtons}>
            <TouchableOpacity
              style={styles.photoButton}
              onPress={handleTakePhoto}
            >
              <Text style={styles.photoButtonText}>📷 Take Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.photoButton}
              onPress={handlePickPhoto}
            >
              <Text style={styles.photoButtonText}>🖼️ Choose from Gallery</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Actions */}
      <View style={styles.actionsContainer}>
        {!hasClockedIn ? (
          <TouchableOpacity
            style={[styles.actionButton, styles.clockInButton]}
            onPress={handleClockIn}
            disabled={clockIn.isPending || isGettingLocation}
          >
            {clockIn.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.actionButtonText}>Clock In</Text>
            )}
          </TouchableOpacity>
        ) : !hasClockedOut ? (
          <TouchableOpacity
            style={[styles.actionButton, styles.clockOutButton]}
            onPress={handleClockOut}
            disabled={clockOut.isPending}
          >
            {clockOut.isPending ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.actionButtonText}>Clock Out</Text>
            )}
          </TouchableOpacity>
        ) : (
          <View style={styles.completedContainer}>
            <Text style={styles.completedText}>
              ✅ You have completed your attendance for today
            </Text>
          </View>
        )}
      </View>

      {/* Status Indicators */}
      {today && (
        <View style={styles.indicatorsContainer}>
          {today.isLate && (
            <View style={styles.indicator}>
              <Text style={styles.indicatorText}>⚠️ Late Arrival</Text>
            </View>
          )}
          {today.isEarlyDeparture && (
            <View style={styles.indicator}>
              <Text style={styles.indicatorText}>⚠️ Early Departure</Text>
            </View>
          )}
          {today.overtimeHours > 0 && (
            <View style={styles.indicator}>
              <Text style={styles.indicatorText}>
                ⏰ {today.overtimeHours.toFixed(1)}h Overtime
              </Text>
            </View>
          )}
        </View>
      )}

      {/* Attendance History */}
      <AttendanceHistory />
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
  statusBar: {
    padding: 12,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
  },
  statusBarOffline: {
    backgroundColor: '#fee2e2',
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#065f46',
  },
  timeContainer: {
    alignItems: 'center',
    padding: 24,
    backgroundColor: '#fff',
    marginTop: 8,
  },
  time: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 8,
  },
  date: {
    fontSize: 16,
    color: '#6b7280',
  },
  statusContainer: {
    padding: 20,
    backgroundColor: '#fff',
    marginTop: 8,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  statusCardGreen: {
    backgroundColor: '#d1fae5',
  },
  statusCardBlue: {
    backgroundColor: '#dbeafe',
  },
  statusIcon: {
    fontSize: 32,
    marginRight: 16,
  },
  statusTextContainer: {
    flex: 1,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#065f46',
    marginBottom: 4,
  },
  statusTime: {
    fontSize: 14,
    color: '#047857',
  },
  workHoursContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  workHoursLabel: {
    fontSize: 14,
    color: '#6b7280',
    marginRight: 8,
  },
  workHoursValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3b82f6',
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginTop: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  refreshButton: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '500',
  },
  locationContainer: {
    padding: 12,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
  },
  locationText: {
    fontSize: 14,
    color: '#111827',
    marginBottom: 4,
  },
  locationCoords: {
    fontSize: 12,
    color: '#6b7280',
  },
  noLocationText: {
    fontSize: 14,
    color: '#6b7280',
    fontStyle: 'italic',
  },
  photoContainer: {
    alignItems: 'center',
  },
  photo: {
    width: 200,
    height: 200,
    borderRadius: 12,
    marginBottom: 12,
  },
  removePhotoButton: {
    padding: 8,
    backgroundColor: '#fee2e2',
    borderRadius: 8,
  },
  removePhotoText: {
    color: '#dc2626',
    fontSize: 14,
    fontWeight: '500',
  },
  photoButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  photoButton: {
    flex: 1,
    padding: 16,
    backgroundColor: '#f3f4f6',
    borderRadius: 8,
    alignItems: 'center',
  },
  photoButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#111827',
  },
  actionsContainer: {
    padding: 20,
  },
  actionButton: {
    padding: 18,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 56,
  },
  clockInButton: {
    backgroundColor: '#10b981',
  },
  clockOutButton: {
    backgroundColor: '#ef4444',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  completedContainer: {
    padding: 20,
    backgroundColor: '#d1fae5',
    borderRadius: 12,
    alignItems: 'center',
  },
  completedText: {
    fontSize: 16,
    color: '#065f46',
    fontWeight: '500',
  },
  indicatorsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    padding: 20,
    paddingTop: 0,
  },
  indicator: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    backgroundColor: '#fef3c7',
    borderRadius: 16,
  },
  indicatorText: {
    fontSize: 12,
    color: '#92400e',
    fontWeight: '500',
  },
});
