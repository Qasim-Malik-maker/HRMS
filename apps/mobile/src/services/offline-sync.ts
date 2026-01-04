import { getOfflineQueue, removeFromOfflineQueue, clearOfflineQueue } from '../utils/offline-storage';
import { attendanceApi } from '../lib/api/attendance';
import NetInfo from '@react-native-community/netinfo';

export async function syncOfflineQueue(): Promise<void> {
  const isConnected = await NetInfo.fetch().then((state) => state.isConnected);
  
  if (!isConnected) {
    console.log('No internet connection, skipping sync');
    return;
  }

  const queue = await getOfflineQueue();
  if (queue.length === 0) {
    return;
  }

  console.log(`Syncing ${queue.length} offline actions...`);

  const syncPromises = queue.map(async (action) => {
    try {
      if (action.type === 'clock_in') {
        await attendanceApi.clockIn(action.data);
      } else if (action.type === 'clock_out') {
        await attendanceApi.clockOut(action.data);
      }
      
      // Remove from queue on success
      await removeFromOfflineQueue(action.id);
      console.log(`Synced action ${action.id}`);
    } catch (error) {
      console.error(`Failed to sync action ${action.id}:`, error);
      // Keep in queue for retry
    }
  });

  await Promise.allSettled(syncPromises);
}

// Set up automatic sync when coming online
export function setupOfflineSync(): () => void {
  const unsubscribe = NetInfo.addEventListener((state) => {
    if (state.isConnected) {
      // Sync when connection is restored
      syncOfflineQueue();
    }
  });

  // Also sync on app start if online
  NetInfo.fetch().then((state) => {
    if (state.isConnected) {
      syncOfflineQueue();
    }
  });

  return unsubscribe;
}

