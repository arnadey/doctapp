import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTheme } from '@/hooks/use-theme';
import type { Appointment } from '@/types/domain';
import { formatFee, formatLocalDate, formatLocalTime } from '@/utils/domain';
import { StatusBadge } from '@/components/status-badge';

function nameOfDoctor(value: Appointment['doctor']): string {
  if (typeof value === 'string') return 'Doctor';
  return value.professional_name || 'Doctor';
}

function nameOfChamber(value: Appointment['chamber']): string {
  if (typeof value === 'string') return 'Chamber';
  return value.chamber_name || (typeof value.hospital === 'object' ? value.hospital?.name : value.address) || 'Chamber';
}

export function AppointmentCard({ appointment, onPress }: { appointment: Appointment; onPress: () => void }) {
  const theme = useTheme();
  const patient = typeof appointment.patient === 'object' ? appointment.patient : null;
  const fee = appointment.fee_snapshot ?? appointment.consultation_fee;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}>
      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: theme.text }]}>{nameOfDoctor(appointment.doctor)}</Text>
          {patient && <Text style={[styles.sub, { color: theme.textSecondary }]}>{[patient.first_name, patient.last_name].filter(Boolean).join(' ') || patient.email || 'Patient'}</Text>}
        </View>
        <StatusBadge status={appointment.status} />
      </View>
      <Text style={[styles.sub, { color: theme.textSecondary }]}>{nameOfChamber(appointment.chamber)}</Text>
      <Text style={[styles.time, { color: theme.text }]}>{formatLocalDate(appointment.start_at)} at {formatLocalTime(appointment.start_at)}</Text>
      <Text style={[styles.sub, { color: theme.textSecondary }]}>{appointment.duration_minutes ? `${appointment.duration_minutes} minutes` : 'Duration not listed'} · Fee: {formatFee(fee)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 16, padding: 16, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  title: { fontSize: 16, fontWeight: '700' },
  sub: { fontSize: 13 },
  time: { fontWeight: '600' },
});
