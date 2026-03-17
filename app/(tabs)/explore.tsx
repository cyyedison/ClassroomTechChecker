import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { Issue, useApp } from '@/context/AppContext';

export default function IssuesScreen() {
  const { issues, resolveIssue, reopenIssue, addUpdate, showToast, colorScheme } = useApp();
  const C = Colors[colorScheme ?? 'light'];

  const [activeUpdateId, setActiveUpdateId] = useState<string | null>(null);
  const [updateText, setUpdateText] = useState('');
  const [showOpenOnly, setShowOpenOnly] = useState(false);

  const handleResolve = (id: string, roomName: string) => {
    resolveIssue(id);
    showToast(`${roomName} marked as resolved`);
  };

  const handleReopen = (id: string, roomName: string) => {
    reopenIssue(id);
    showToast(`${roomName} reopened`);
  };

  const handleAddUpdate = (id: string) => {
    if (!updateText.trim()) return;
    addUpdate(id, updateText.trim());
    setUpdateText('');
    setActiveUpdateId(null);
  };

  const filtered = showOpenOnly ? issues.filter(i => i.status === 'open') : issues;
  const sorted = [...filtered].sort((a, b) => Number(b.id) - Number(a.id));

  const renderIssue = ({ item }: { item: Issue }) => {
    const isExpanded = activeUpdateId === item.id;

    return (
      <View style={[styles.card, { backgroundColor: C.card }, item.status === 'resolved' && styles.resolvedCard]}>
        <View style={styles.cardHeader}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.roomText, { color: C.text }]}>{item.roomName}</Text>
            {item.ticketNumber ? (
              <Text style={[styles.ticketText, { color: C.tint }]}>Ticket #{item.ticketNumber}</Text>
            ) : null}
          </View>
          <View style={[styles.badge, { backgroundColor: item.status === 'open' ? '#fef2f2' : '#f0fdf4' }]}>
            <Text style={[styles.badgeText, { color: item.status === 'open' ? '#ef4444' : '#22c55e' }]}>
              {item.status === 'open' ? 'Open' : 'Resolved'}
            </Text>
          </View>
        </View>

        <Text style={[styles.deviceText, { color: C.subtext }]}>{item.device}</Text>
        {item.note ? <Text style={[styles.noteText, { color: C.subtext }]}>{item.note}</Text> : null}
        {item.reportedBy ? (
          <Text style={[styles.metaText, { color: C.placeholder }]}>Reported by: {item.reportedBy}</Text>
        ) : null}
        <Text style={[styles.metaText, { color: C.placeholder }]}>{item.createdAt}</Text>

        {item.updates.length > 0 && (
          <View style={[styles.updatesSection, { borderTopColor: C.divider }]}>
            <Text style={[styles.updatesLabel, { color: C.placeholder }]}>Updates</Text>
            {item.updates.map((u, i) => (
              <View key={i} style={styles.updateItem}>
                <Text style={[styles.updateText, { color: C.text }]}>{u.text}</Text>
                <Text style={[styles.updateTime, { color: C.placeholder }]}>{u.createdAt}</Text>
              </View>
            ))}
          </View>
        )}

        {isExpanded && (
          <View style={styles.updateInputRow}>
            <TextInput
              style={[styles.updateInput, { backgroundColor: C.updateInputBg, borderColor: C.border, color: C.inputText }]}
              placeholder="Type an update..."
              placeholderTextColor={C.placeholder}
              value={updateText}
              onChangeText={setUpdateText}
              autoFocus
            />
            <Pressable style={[styles.updateSubmitBtn, { backgroundColor: C.tint }]} onPress={() => handleAddUpdate(item.id)}>
              <Text style={styles.updateSubmitText}>Post</Text>
            </Pressable>
            <Pressable
              style={[styles.updateCancelBtn, { backgroundColor: C.updateCancelBg }]}
              onPress={() => { setActiveUpdateId(null); setUpdateText(''); }}
            >
              <Text style={[styles.updateCancelText, { color: C.updateCancelText }]}>Cancel</Text>
            </Pressable>
          </View>
        )}

        <View style={styles.actionRow}>
          {item.status === 'open' ? (
            <Pressable
              style={[styles.actionBtn, { backgroundColor: C.tint }]}
              onPress={() => handleResolve(item.id, item.roomName)}
            >
              <Text style={styles.actionBtnText}>Mark Resolved</Text>
            </Pressable>
          ) : (
            <Pressable
              style={[styles.actionBtn, styles.reopenBtn]}
              onPress={() => handleReopen(item.id, item.roomName)}
            >
              <Text style={styles.actionBtnText}>Reopen</Text>
            </Pressable>
          )}
          {!isExpanded && (
            <Pressable
              style={[styles.actionBtn, styles.updateBtn]}
              onPress={() => { setActiveUpdateId(item.id); setUpdateText(''); }}
            >
              <Text style={styles.actionBtnText}>Add Update</Text>
            </Pressable>
          )}
        </View>
      </View>
    );
  };

  return (
    <View style={[styles.wrapper, { backgroundColor: C.background }]}>
      <View style={[styles.filterBar, { backgroundColor: C.card, borderBottomColor: C.border }]}>
        <Text style={[styles.filterLabel, { color: C.subtext }]}>Filter:</Text>
        <Pressable
          style={[styles.filterBtn, { backgroundColor: C.filterBg, borderColor: C.border }, !showOpenOnly && { backgroundColor: C.tint, borderColor: C.tint }]}
          onPress={() => setShowOpenOnly(false)}
        >
          <Text style={[styles.filterBtnText, { color: C.filterText }, !showOpenOnly && styles.filterBtnTextActive]}>
            All ({issues.length})
          </Text>
        </Pressable>
        <Pressable
          style={[styles.filterBtn, { backgroundColor: C.filterBg, borderColor: C.border }, showOpenOnly && { backgroundColor: C.tint, borderColor: C.tint }]}
          onPress={() => setShowOpenOnly(true)}
        >
          <Text style={[styles.filterBtnText, { color: C.filterText }, showOpenOnly && styles.filterBtnTextActive]}>
            Open ({issues.filter(i => i.status === 'open').length})
          </Text>
        </Pressable>
      </View>

      {sorted.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>&#10003;</Text>
          <Text style={[styles.emptyText, { color: C.subtext }]}>
            {showOpenOnly ? 'No open issues' : 'No issues reported'}
          </Text>
        </View>
      ) : (
        <FlatList style={styles.container} data={sorted} keyExtractor={item => item.id} renderItem={renderIssue} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { flex: 1 },
  filterBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    borderBottomWidth: 1,
  },
  filterLabel: { fontSize: 13, marginRight: 4 },
  filterBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
  },
  filterBtnText: { fontSize: 13, fontWeight: '500' },
  filterBtnTextActive: { color: '#fff', fontWeight: '600' },
  container: { flex: 1, paddingTop: 8 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 16 },
  card: {
    marginHorizontal: 16,
    marginBottom: 10,
    padding: 16,
    borderRadius: 10,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  resolvedCard: { opacity: 0.6 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 6 },
  roomText: { fontSize: 16, fontWeight: '600' },
  ticketText: { fontSize: 12, fontWeight: '500', marginTop: 2 },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  badgeText: { fontSize: 12, fontWeight: '600' },
  deviceText: { fontSize: 14, marginBottom: 4 },
  noteText: { fontSize: 13, fontStyle: 'italic', marginBottom: 4 },
  metaText: { fontSize: 11, marginBottom: 2 },
  updatesSection: { borderTopWidth: 1, marginTop: 8, paddingTop: 8, marginBottom: 8 },
  updatesLabel: { fontSize: 12, fontWeight: '600', marginBottom: 4 },
  updateItem: { marginBottom: 6 },
  updateText: { fontSize: 13 },
  updateTime: { fontSize: 11 },
  updateInputRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 8, marginBottom: 4 },
  updateInput: { flex: 1, borderRadius: 8, borderWidth: 1, padding: 8, fontSize: 13 },
  updateSubmitBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  updateCancelBtn: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  updateSubmitText: { color: '#fff', fontWeight: '600', fontSize: 13 },
  updateCancelText: { fontWeight: '600', fontSize: 13 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  actionBtn: { flex: 1, padding: 10, borderRadius: 8, alignItems: 'center' },
  reopenBtn: { backgroundColor: '#6b7280' },
  updateBtn: { backgroundColor: '#6b7280' },
  actionBtnText: { color: '#fff', fontWeight: '600', fontSize: 13 },
});
