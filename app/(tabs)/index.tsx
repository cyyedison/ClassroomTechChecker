import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { router } from 'expo-router';
import { Swipeable } from 'react-native-gesture-handler';
import { useRef, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useApp } from '@/context/AppContext';

export default function RoomsScreen() {
  const { rooms, addRoom, deleteRoom, getRoomStatus, showToast, colorScheme } = useApp();
  const C = Colors[colorScheme ?? 'light'];

  const [search, setSearch] = useState('');
  const [showIssuesOnly, setShowIssuesOnly] = useState(false);
  const [confirmDeleteRoom, setConfirmDeleteRoom] = useState<string | null>(null);
  const swipeableRefs = useRef<Map<string, Swipeable | null>>(new Map());

  const openIssueRooms = rooms.filter(r => getRoomStatus(r) === 'issue');

  const filtered = (showIssuesOnly ? openIssueRooms : rooms)
    .filter(r => r.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => a.localeCompare(b));

  const handleDeletePress = (roomName: string) => {
    swipeableRefs.current.get(roomName)?.close();
    setConfirmDeleteRoom(roomName);
  };

  const handleConfirmDelete = () => {
    if (!confirmDeleteRoom) return;
    const result = deleteRoom(confirmDeleteRoom);
    if (!result.success) showToast(result.error!, 'error');
    setConfirmDeleteRoom(null);
  };

  const handleAddRoom = () => {
    const name = search.trim();
    if (!name) return;
    addRoom(name);
    setSearch('');
    router.push(`/report?room=${encodeURIComponent(name)}`);
  };

  const renderDeleteAction = (roomName: string) => (
    <Pressable style={styles.deleteAction} onPress={() => handleDeletePress(roomName)}>
      <MaterialIcons name="delete" size={22} color="#fff" />
      <Text style={styles.deleteText}>Delete</Text>
    </Pressable>
  );

  const renderItem = ({ item }: { item: string }) => {
    const status = getRoomStatus(item);
    return (
      <Swipeable
        ref={ref => swipeableRefs.current.set(item, ref)}
        renderRightActions={() => renderDeleteAction(item)}
        overshootRight={false}
      >
        <Pressable
          style={[styles.card, { backgroundColor: C.card }]}
          onPress={() => router.push(`/report?room=${encodeURIComponent(item)}`)}
        >
          <View style={[styles.statusDot, { backgroundColor: status === 'ok' ? '#22c55e' : '#ef4444' }]} />
          <Text style={[styles.roomName, { color: C.text }]}>{item}</Text>
          <MaterialIcons name="chevron-right" size={20} color={C.icon} />
        </Pressable>
      </Swipeable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      <View style={[styles.searchRow, { backgroundColor: C.card, borderColor: C.border }]}>
        <MaterialIcons name="search" size={20} color={C.placeholder} style={styles.searchIcon} />
        <TextInput
          style={[styles.searchInput, { color: C.inputText }]}
          placeholder="Search rooms..."
          placeholderTextColor={C.placeholder}
          value={search}
          onChangeText={setSearch}
          autoCorrect={false}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')} style={styles.clearBtn}>
            <MaterialIcons name="close" size={18} color={C.placeholder} />
          </Pressable>
        )}
      </View>

      <View style={[styles.filterBar, { backgroundColor: C.card, borderBottomColor: C.border }]}>
        <Pressable
          style={[styles.filterBtn, { backgroundColor: C.filterBg, borderColor: C.border }, !showIssuesOnly && { backgroundColor: C.tint, borderColor: C.tint }]}
          onPress={() => setShowIssuesOnly(false)}
        >
          <Text style={[styles.filterBtnText, { color: C.filterText }, !showIssuesOnly && styles.filterBtnTextActive]}>
            All ({rooms.length})
          </Text>
        </Pressable>
        <Pressable
          style={[styles.filterBtn, { backgroundColor: C.filterBg, borderColor: C.border }, showIssuesOnly && { backgroundColor: C.tint, borderColor: C.tint }]}
          onPress={() => setShowIssuesOnly(true)}
        >
          <Text style={[styles.filterBtnText, { color: C.filterText }, showIssuesOnly && styles.filterBtnTextActive]}>
            Has Issues ({openIssueRooms.length})
          </Text>
        </Pressable>
      </View>

      <Text style={[styles.subtitle, { color: C.placeholder }]}>
        Tap a room to report an issue. Swipe left to delete room.
      </Text>

      {filtered.length === 0 && search.trim().length > 0 ? (
        <View style={styles.noResultContainer}>
          <Text style={[styles.noResultText, { color: C.subtext }]}>
            No rooms found for "{search.trim()}"
          </Text>
          <Pressable style={[styles.addRoomBtn, { backgroundColor: C.tint }]} onPress={handleAddRoom}>
            <MaterialIcons name="add" size={18} color="#fff" />
            <Text style={styles.addRoomText}>Add "{search.trim()}" as a new room</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList data={filtered} keyExtractor={item => item} renderItem={renderItem} />
      )}

      <Modal transparent visible={!!confirmDeleteRoom} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={[styles.modalCard, { backgroundColor: C.card }]}>
            <Text style={[styles.modalTitle, { color: C.text }]}>Delete Room</Text>
            <Text style={[styles.modalBody, { color: C.subtext }]}>
              Are you sure you want to delete "{confirmDeleteRoom}"?
            </Text>
            <View style={styles.modalButtons}>
              <Pressable
                style={[styles.modalBtn, { backgroundColor: C.filterBg, borderColor: C.border }]}
                onPress={() => setConfirmDeleteRoom(null)}
              >
                <Text style={[styles.modalBtnText, { color: C.text }]}>Cancel</Text>
              </Pressable>
              <Pressable style={[styles.modalBtn, styles.modalDeleteBtn]} onPress={handleConfirmDelete}>
                <Text style={[styles.modalBtnText, { color: '#fff' }]}>Delete</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginTop: 12,
    marginBottom: 4,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 10,
  },
  searchIcon: { marginRight: 6 },
  searchInput: { flex: 1, fontSize: 15, paddingVertical: 10 },
  clearBtn: { padding: 4 },
  filterBar: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: 1,
  },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  filterBtnText: { fontSize: 13, fontWeight: '500' },
  filterBtnTextActive: { color: '#fff', fontWeight: '600' },
  subtitle: { paddingHorizontal: 16, paddingVertical: 8, fontSize: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 10,
    padding: 16,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statusDot: { width: 12, height: 12, borderRadius: 6, marginRight: 12 },
  roomName: { flex: 1, fontSize: 16, fontWeight: '500' },
  deleteAction: {
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    marginRight: 16,
    marginBottom: 10,
    borderRadius: 10,
    gap: 2,
  },
  deleteText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  noResultContainer: { flex: 1, alignItems: 'center', paddingTop: 48, paddingHorizontal: 24 },
  noResultText: { fontSize: 14, marginBottom: 16, textAlign: 'center' },
  addRoomBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
    gap: 6,
  },
  addRoomText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  modalTitle: { fontSize: 18, fontWeight: '700', marginBottom: 10 },
  modalBody: { fontSize: 14, marginBottom: 24, lineHeight: 20 },
  modalButtons: { flexDirection: 'row', gap: 12 },
  modalBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
  },
  modalDeleteBtn: { backgroundColor: '#ef4444', borderColor: '#ef4444' },
  modalBtnText: { fontWeight: '600', fontSize: 15 },
});
