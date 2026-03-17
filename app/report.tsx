import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { DEVICES, useApp } from '@/context/AppContext';

export default function ReportScreen() {
  const { room } = useLocalSearchParams<{ room: string }>();
  const { issues, addIssue, showToast, colorScheme } = useApp();
  const C = Colors[colorScheme ?? 'light'];

  const [selectedRoom, setSelectedRoom] = useState(room || '');
  const [selectedDevice, setSelectedDevice] = useState('');
  const [note, setNote] = useState('');
  const [reportedBy, setReportedBy] = useState('');
  const [ticketNumber, setTicketNumber] = useState('');
  const [error, setError] = useState('');
  const [duplicateWarning, setDuplicateWarning] = useState(false);

  const isOther = selectedDevice === 'Other';

  const handleSubmit = () => {
    if (!selectedDevice) {
      setError('Please select a device type before submitting.');
      return;
    }
    if (isOther && !note.trim()) {
      setError('Please describe the issue in the note field when selecting "Other".');
      return;
    }
    const duplicate = issues.find(
      i => i.roomName === selectedRoom && i.device === selectedDevice && i.status === 'open'
    );
    if (duplicate && !duplicateWarning) {
      setDuplicateWarning(true);
      return;
    }
    setError('');
    setDuplicateWarning(false);
    addIssue(selectedRoom, selectedDevice, note, reportedBy, ticketNumber);
    showToast(`Issue reported for ${selectedRoom}`);
    router.back();
  };

  const inputStyle = [styles.textInput, { backgroundColor: C.inputBg, borderColor: C.border, color: C.inputText }];

  return (
    <ScrollView style={[styles.container, { backgroundColor: C.background }]} contentContainerStyle={styles.content}>

      <View style={[styles.roomBanner, { backgroundColor: C.tint }]}>
        <Text style={styles.roomBannerLabel}>Reporting for</Text>
        <Text style={styles.roomBannerName}>{selectedRoom}</Text>
      </View>

      <Text style={[styles.label, { color: C.text }]}>Device / Equipment</Text>
      <View style={styles.optionsGrid}>
        {DEVICES.map(d => (
          <Pressable
            key={d}
            style={[
              styles.option,
              { backgroundColor: C.inputBg, borderColor: C.border },
              selectedDevice === d && { backgroundColor: C.tint, borderColor: C.tint },
            ]}
            onPress={() => { setSelectedDevice(d); setError(''); setDuplicateWarning(false); }}
          >
            <Text style={[styles.optionText, { color: C.text }, selectedDevice === d && styles.optionTextSelected]}>
              {d}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={[styles.label, { color: C.text }]}>Ticket # (optional)</Text>
      <TextInput
        style={inputStyle}
        placeholder="e.g. 1042"
        placeholderTextColor={C.placeholder}
        value={ticketNumber}
        onChangeText={t => setTicketNumber(t.replace(/[^0-9]/g, ''))}
        keyboardType="numeric"
      />

      <Text style={[styles.label, { color: C.text }]}>Reported By (optional)</Text>
      <TextInput
        style={inputStyle}
        placeholder="Enter your name or staff ID..."
        placeholderTextColor={C.placeholder}
        value={reportedBy}
        onChangeText={setReportedBy}
      />

      <Text style={[styles.label, { color: C.text }]}>
        {isOther ? 'Description (required)' : 'Additional Note (optional)'}
      </Text>
      <TextInput
        style={[
          inputStyle,
          styles.textArea,
          isOther && { borderColor: '#f59e0b', borderWidth: 1.5 },
        ]}
        placeholder={isOther ? 'Please describe the issue...' : 'Describe the issue...'}
        placeholderTextColor={C.placeholder}
        value={note}
        onChangeText={text => { setNote(text); setError(''); }}
        multiline
        numberOfLines={3}
      />

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {duplicateWarning && (
        <View style={styles.warningBox}>
          <Text style={styles.warningText}>
            An open issue for "{selectedDevice}" in {selectedRoom} already exists. Submit anyway?
          </Text>
        </View>
      )}

      <Pressable style={[styles.submitBtn, { backgroundColor: duplicateWarning ? '#f59e0b' : C.tint }]} onPress={handleSubmit}>
        <Text style={styles.submitBtnText}>Submit Report</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  label: { fontSize: 15, fontWeight: '600', marginBottom: 10, marginTop: 16 },
  optionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  optionText: { fontSize: 13 },
  optionTextSelected: { color: '#fff', fontWeight: '600' },
  textInput: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    fontSize: 14,
  },
  textArea: {
    textAlignVertical: 'top',
    minHeight: 80,
  },
  submitBtn: {
    marginTop: 24,
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  submitBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  roomBanner: {
    borderRadius: 10,
    padding: 14,
    marginTop: 16,
    alignItems: 'center',
  },
  roomBannerLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 12, marginBottom: 2 },
  roomBannerName: { color: '#fff', fontSize: 20, fontWeight: '700' },
  errorText: {
    marginTop: 12,
    color: '#ef4444',
    fontSize: 14,
    fontWeight: '500',
    textAlign: 'center',
  },
  warningBox: {
    marginTop: 12,
    backgroundColor: '#fffbeb',
    borderWidth: 1,
    borderColor: '#f59e0b',
    borderRadius: 8,
    padding: 12,
  },
  warningText: {
    color: '#92400e',
    fontSize: 13,
    lineHeight: 18,
  },
});
