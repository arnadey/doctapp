import { Stack, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { domainApi } from '@/api/domain';
import { Brand } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Chamber, Doctor } from '@/types/domain';
import { ApiError } from '@/types/auth';
import { errorMessage, formatFee, formatLocalDate, formatLocalTime } from '@/utils/domain';

export default function BookingConfirmationScreen() {
  const theme = useTheme();
  const { doctorId, chamberId, startAt, duration } = useLocalSearchParams<{ doctorId: string; chamberId: string; startAt: string; duration: string }>();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [chamber, setChamber] = useState<Chamber | null>(null);
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const submitted = useRef(false);

  useEffect(() => {
    if (!doctorId || !chamberId) return;
    void Promise.all([domainApi.doctor(doctorId), domainApi.chamber(chamberId)])
      .then(([loadedDoctor, loadedChamber]) => { setDoctor(loadedDoctor); setChamber(loadedChamber); })
      .catch(() => undefined);
  }, [doctorId, chamberId]);

  const submit = async () => {
    if (submitted.current || !doctorId || !chamberId || !startAt) return;
    submitted.current = true;
    setSubmitting(true);
    try {
      const appointment = await domainApi.createAppointment({
        doctor: doctorId,
        chamber: chamberId,
        start_at: startAt,
        patient_notes: notes.trim() || undefined,
      });
      router.replace({ pathname: '/(app)/appointment/[id]', params: { id: appointment.id, justBooked: 'true' } } as never);
    } catch (reason) {
      submitted.current = false;
      if (reason instanceof ApiError && (reason.status === 409 || reason.status === 400)) {
        Alert.alert(
          reason.status === 409 ? 'Slot no longer available' : 'Booking needs attention',
          errorMessage(reason, 'Please choose another available slot.'),
          [
            { text: 'Choose another slot', onPress: () => router.replace({ pathname: '/(app)/book/availability', params: { doctorId } } as never) },
            { text: 'Cancel', style: 'cancel' },
          ],
        );
      } else {
        Alert.alert('Unable to book', errorMessage(reason, 'Please try again.'));
      }
    } finally {
      setSubmitting(false);
    }
  };

  const fee = chamber?.consultation_fee_override ?? doctor?.consultation_fee;
  return (
    <>
      <Stack.Screen options={{ title: 'Confirm booking' }} />
      <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.container}>
        <Text style={[styles.title, { color: theme.text }]}>Confirm appointment</Text>
        <View style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}>
          <Text style={[styles.doctorName, { color: theme.text }]}>{doctor?.professional_name || 'Doctor'}</Text>
          <Text style={[styles.label, { color: theme.textSecondary }]}>Chamber</Text><Text style={[styles.value, { color: theme.text }]}>{chamber?.chamber_name || chamber?.address || 'Loading...'}</Text>
          <Text style={[styles.label, { color: theme.textSecondary }]}>Date</Text><Text style={[styles.value, { color: theme.text }]}>{startAt ? formatLocalDate(startAt) : ''}</Text>
          <Text style={[styles.label, { color: theme.textSecondary }]}>Local time</Text><Text style={[styles.value, { color: theme.text }]}>{startAt ? formatLocalTime(startAt) : ''}</Text>
          <Text style={[styles.label, { color: theme.textSecondary }]}>Duration</Text><Text style={[styles.value, { color: theme.text }]}>{duration ? `${duration} minutes` : 'Not listed'}</Text>
          <View style={styles.feeRow}>
            <Text style={[styles.value, { color: theme.text }]}>Consultation fee</Text>
            <Text style={styles.fee}>{formatFee(fee)}</Text>
          </View>
          <Text style={[styles.timezone, { color: theme.textSecondary }]}>Times shown in your device local timezone</Text>
        </View>
        <Text style={[styles.label, { color: theme.text }]}>Patient notes (optional)</Text>
        <TextInput
          value={notes}
          onChangeText={setNotes}
          multiline
          placeholder="Add notes for the doctor"
          placeholderTextColor={theme.textSecondary}
          style={[styles.notes, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected, color: theme.text }]}
          accessibilityLabel="Patient notes"
        />
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: submitting }}
          disabled={submitting}
          onPress={() => void submit()}
          style={[styles.submit, submitting && styles.disabled]}>
          {submitting ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitText}>Confirm booking</Text>}
        </Pressable>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, gap: 12 },
  title: { fontSize: 24, fontWeight: '700' },
  card: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 5 },
  doctorName: { fontSize: 18, fontWeight: '700', marginBottom: 5 },
  label: { fontSize: 12, marginTop: 4 },
  value: { fontSize: 15, fontWeight: '600' },
  feeRow: { borderTopWidth: 1, borderTopColor: Brand.border, paddingTop: 12, marginTop: 6, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  fee: { color: Brand.primary, fontSize: 16, fontWeight: '700' },
  timezone: { fontSize: 12, marginTop: 8 },
  notes: { minHeight: 100, borderWidth: 1, borderRadius: 14, padding: 12, textAlignVertical: 'top' },
  submit: { minHeight: 52, borderRadius: 14, backgroundColor: Brand.primary, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  disabled: { opacity: 0.55 },
  submitText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
