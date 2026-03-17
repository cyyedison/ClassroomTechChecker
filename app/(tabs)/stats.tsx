import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

export default function StatsScreen() {
  const { issues, colorScheme } = useApp();
  const C = Colors[colorScheme ?? 'light'];

  const total = issues.length;
  const open = issues.filter(i => i.status === 'open').length;
  const resolved = issues.filter(i => i.status === 'resolved').length;

  // Most problematic rooms: rooms sorted by open issue count (desc), then total
  const roomCounts = issues.reduce<Record<string, { open: number; total: number }>>((acc, i) => {
    if (!acc[i.roomName]) acc[i.roomName] = { open: 0, total: 0 };
    acc[i.roomName].total += 1;
    if (i.status === 'open') acc[i.roomName].open += 1;
    return acc;
  }, {});

  const topRooms = Object.entries(roomCounts)
    .sort((a, b) => b[1].open - a[1].open || b[1].total - a[1].total)
    .slice(0, 5);

  const maxRoomCount = topRooms[0]?.[1].total ?? 1;

  // Most reported devices
  const deviceCounts = issues.reduce<Record<string, number>>((acc, i) => {
    acc[i.device] = (acc[i.device] ?? 0) + 1;
    return acc;
  }, {});

  const topDevices = Object.entries(deviceCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const maxDeviceCount = topDevices[0]?.[1] ?? 1;

  return (
    <ScrollView style={[styles.container, { backgroundColor: C.background }]} contentContainerStyle={styles.content}>

      {/* Summary */}
      <View style={styles.summaryRow}>
        <View style={[styles.summaryCard, { backgroundColor: C.card }]}>
          <Text style={[styles.summaryNumber, { color: C.text }]}>{total}</Text>
          <Text style={[styles.summaryLabel, { color: C.subtext }]}>Total</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: C.card }]}>
          <Text style={[styles.summaryNumber, { color: '#ef4444' }]}>{open}</Text>
          <Text style={[styles.summaryLabel, { color: C.subtext }]}>Open</Text>
        </View>
        <View style={[styles.summaryCard, { backgroundColor: C.card }]}>
          <Text style={[styles.summaryNumber, { color: '#22c55e' }]}>{resolved}</Text>
          <Text style={[styles.summaryLabel, { color: C.subtext }]}>Resolved</Text>
        </View>
      </View>

      {total === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: C.subtext }]}>No data yet. Submit an issue to see stats.</Text>
        </View>
      ) : (
        <>
          {/* Most Problematic Rooms */}
          <Text style={[styles.sectionTitle, { color: C.text }]}>Most Problematic Rooms</Text>
          <View style={[styles.section, { backgroundColor: C.card }]}>
            {topRooms.length === 0 ? (
              <Text style={[styles.emptyText, { color: C.subtext }]}>No data</Text>
            ) : (
              topRooms.map(([room, counts], idx) => (
                <View key={room} style={[styles.barRow, idx < topRooms.length - 1 && { marginBottom: 14 }]}>
                  <View style={styles.barLabelRow}>
                    <Text style={[styles.barLabel, { color: C.text }]} numberOfLines={1}>{room}</Text>
                    <Text style={[styles.barCount, { color: C.subtext }]}>
                      {counts.open} open / {counts.total} total
                    </Text>
                  </View>
                  <View style={[styles.barTrack, { backgroundColor: C.filterBg }]}>
                    <View
                      style={[
                        styles.barFill,
                        { width: `${(counts.total / maxRoomCount) * 100}%`, backgroundColor: counts.open > 0 ? '#ef4444' : '#22c55e' },
                      ]}
                    />
                  </View>
                </View>
              ))
            )}
          </View>

          {/* Most Reported Devices */}
          <Text style={[styles.sectionTitle, { color: C.text }]}>Most Reported Devices</Text>
          <View style={[styles.section, { backgroundColor: C.card }]}>
            {topDevices.length === 0 ? (
              <Text style={[styles.emptyText, { color: C.subtext }]}>No data</Text>
            ) : (
              topDevices.map(([device, count], idx) => (
                <View key={device} style={[styles.barRow, idx < topDevices.length - 1 && { marginBottom: 14 }]}>
                  <View style={styles.barLabelRow}>
                    <Text style={[styles.barLabel, { color: C.text }]}>{device}</Text>
                    <Text style={[styles.barCount, { color: C.subtext }]}>{count} {count === 1 ? 'report' : 'reports'}</Text>
                  </View>
                  <View style={[styles.barTrack, { backgroundColor: C.filterBg }]}>
                    <View
                      style={[styles.barFill, { width: `${(count / maxDeviceCount) * 100}%`, backgroundColor: C.tint }]}
                    />
                  </View>
                </View>
              ))
            )}
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  summaryRow: { flexDirection: 'row', gap: 10, marginBottom: 24 },
  summaryCard: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  summaryNumber: { fontSize: 32, fontWeight: '700' },
  summaryLabel: { fontSize: 13, marginTop: 4 },
  sectionTitle: { fontSize: 15, fontWeight: '700', marginBottom: 10 },
  section: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  barRow: {},
  barLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  barLabel: { fontSize: 13, fontWeight: '500', flex: 1 },
  barCount: { fontSize: 12 },
  barTrack: { height: 10, borderRadius: 5, overflow: 'hidden' },
  barFill: { height: 10, borderRadius: 5 },
  emptyContainer: { marginTop: 24, alignItems: 'center' },
  emptyText: { fontSize: 14, textAlign: 'center' },
});
