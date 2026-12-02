import { useLocalSearchParams, Stack, router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Image } from 'expo-image';
import { domainApi } from '@/api/domain';
import { mediaUrl } from '@/config/api';
import { Brand } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import type { Doctor } from '@/types/domain';
import { errorMessage, formatDate, formatFee, formatLanguages, normalizeSpecializationName } from '@/utils/domain';

export default function DoctorDetailScreen() {
  const theme = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [doctor, setDoctor] = useState<Doctor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!id) return;
    const timer = setTimeout(() => {
      setLoading(true);
      setError('');
      domainApi.doctor(id)
        .then(setDoctor)
        .catch((reason) => setError(errorMessage(reason, 'Unable to load doctor.')))
        .finally(() => setLoading(false));
    }, 0);
    return () => clearTimeout(timer);
  }, [id]);
<<<<<<< Updated upstream
  if (loading) return <View style={styles.center}><ActivityIndicator /><Text>Loading doctor...</Text></View>;
  const specialty = doctor?.specialty || normalizeSpecializationName(doctor?.specialization);
=======
  if (loading) return <View style={[styles.center, { backgroundColor: theme.background }]}><ActivityIndicator color={Brand.primary} /><Text style={{ color: theme.textSecondary }}>Loading doctor...</Text></View>;
  const specialties = formatSpecialties(doctor?.specialties);
>>>>>>> Stashed changes
  const profilePicture = typeof doctor?.profile_picture === 'string'
    ? mediaUrl(doctor.profile_picture)
    : null;
  const validProfilePicture = profilePicture && /^https?:\/\//i.test(profilePicture)
    ? profilePicture
    : null;
  return <><Stack.Screen options={{ title: doctor?.professional_name ?? 'Doctor' }} /><ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.container}>
    {!!error && <View style={styles.errorState}>
      <Text style={styles.error}>{error}</Text>
      <Pressable
        accessibilityRole="button"
        style={styles.retry}
        onPress={() => {
          if (id) {
            setLoading(true);
            setError('');
            domainApi.doctor(id)
              .then(setDoctor)
              .catch((reason) => setError(errorMessage(reason, 'Unable to load doctor.')))
              .finally(() => setLoading(false));
          }
        }}>
        <Text style={styles.retryText}>Retry</Text>
      </Pressable>
    </View>}
    {doctor && <>
<<<<<<< Updated upstream
      <Image
        source={validProfilePicture ? { uri: validProfilePicture } : require('@/assets/images/icon.png')}
        style={styles.image}
        contentFit="cover"
      />
      <Text style={styles.title}>{doctor.professional_name || 'Doctor name unavailable'}</Text>
      <Text style={styles.specialty}>{specialty || 'Specialty not listed'}</Text>
      <Text>{doctor.bio || 'No biography provided.'}</Text>
      <Text>Qualifications: {doctor.qualifications || 'Not listed'}</Text>
      <Text>Experience: {typeof doctor.experience_years === 'number' ? `${doctor.experience_years} years` : 'Not listed'}</Text>
      <Text>Consultation fee: {formatFee(doctor.consultation_fee)}</Text>
      <Text>Languages: {formatLanguages(doctor.languages)}</Text>
      {doctor.hospitals?.length ? <Text>Hospitals: {doctor.hospitals.map((hospital) => hospital.name).join(', ')}</Text> : null}
      {doctor.chambers?.length ? <Text>Chambers: {doctor.chambers.map((chamber) => chamber.chamber_name || chamber.address).filter(Boolean).join(', ')}</Text> : null}
=======
      <View style={[styles.profileCard, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}>
        <Image
          source={validProfilePicture ? { uri: validProfilePicture } : require('@/assets/images/icon.png')}
          style={styles.image}
          contentFit="cover"
        />
        <Text style={[styles.title, { color: theme.text }]}>{doctor.professional_name || 'Doctor name unavailable'}</Text>
        <Text style={styles.specialty}>{specialties}</Text>
      </View>
      <View style={styles.metrics}>
        <View style={[styles.metric, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}>
          <Text style={[styles.metricValue, { color: theme.text }]}>{typeof doctor.experience_years === 'number' ? `${doctor.experience_years} yrs` : '—'}</Text>
          <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Experience</Text>
        </View>
        <View style={[styles.metric, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}>
          <Text style={styles.metricValueAccent}>{formatFee(doctor.consultation_fee)}</Text>
          <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Consultation fee</Text>
        </View>
      </View>
      <View style={[styles.infoCard, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}>
        <Text style={[styles.sectionTitle, { color: theme.text }]}>About</Text>
        <Text style={[styles.body, { color: theme.textSecondary }]}>{doctor.bio || 'No biography provided.'}</Text>
        <Text style={[styles.label, { color: theme.textSecondary }]}>Qualifications</Text>
        <Text style={[styles.body, { color: theme.text }]}>{doctor.qualifications || 'Not listed'}</Text>
        <Text style={[styles.label, { color: theme.textSecondary }]}>Languages</Text>
        <Text style={[styles.body, { color: theme.text }]}>{formatLanguages(doctor.languages)}</Text>
      </View>
      {doctor.hospitals?.length ? <View style={[styles.infoCard, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}><Text style={[styles.sectionTitle, { color: theme.text }]}>Hospitals</Text>{doctor.hospitals.map((hospital) => <Text key={hospital.id} style={[styles.body, { color: theme.textSecondary }]}>{hospital.name}</Text>)}</View> : null}
      {doctor.chambers?.length ? <View style={[styles.infoCard, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}><Text style={[styles.sectionTitle, { color: theme.text }]}>Chambers</Text>{doctor.chambers.map((chamber) => <Text key={chamber.id} style={[styles.body, { color: theme.textSecondary }]}>{chamber.chamber_name || chamber.address}</Text>)}</View> : null}
>>>>>>> Stashed changes
      {doctor.verification_status ? <Text>Verification: {doctor.verification_status}</Text> : null}
      {doctor.updated_at ? <Text style={[styles.updated, { color: theme.textSecondary }]}>Profile updated {formatDate(doctor.updated_at)}</Text> : null}
      {doctor.verification_status === 'APPROVED' && doctor.chambers?.some((chamber) => chamber.active !== false) && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Book appointment"
          style={styles.bookButton}
          onPress={() => router.push({
            pathname: '/(app)/book/availability',
            params: { doctorId: String(doctor.id) },
          } as never)}>
          <Text style={styles.bookText}>Book Appointment</Text>
        </Pressable>
      )}
    </>}
  </ScrollView></>;
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, gap: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  profileCard: { alignItems: 'center', borderWidth: 1, borderRadius: 18, padding: 18, gap: 8 },
  image: { width: 88, height: 88, borderRadius: 24, alignSelf: 'center', backgroundColor: Brand.mint },
  title: { fontSize: 23, fontWeight: '700', textAlign: 'center' },
  specialty: { textAlign: 'center', color: Brand.primary, fontWeight: '700' },
  metrics: { flexDirection: 'row', gap: 10 },
  metric: { flex: 1, minHeight: 76, borderWidth: 1, borderRadius: 15, padding: 12, justifyContent: 'center', gap: 4 },
  metricValue: { fontSize: 17, fontWeight: '700' },
  metricValueAccent: { color: Brand.primary, fontSize: 15, fontWeight: '700' },
  metricLabel: { fontSize: 11 },
  infoCard: { borderWidth: 1, borderRadius: 16, padding: 15, gap: 8 },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  body: { fontSize: 14, lineHeight: 20 },
  label: { fontSize: 12, marginTop: 5 },
  updated: { fontSize: 12 },
  error: { color: Brand.danger },
  errorState: { alignItems: 'center', gap: 8 },
  retry: { minHeight: 48, borderRadius: 14, backgroundColor: Brand.primary, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  retryText: { color: '#fff', fontWeight: '700' },
  bookButton: { minHeight: 52, marginTop: 8, borderRadius: 14, backgroundColor: Brand.primary, alignItems: 'center', justifyContent: 'center' },
  bookText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
