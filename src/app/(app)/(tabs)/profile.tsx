import { Link } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Button, Image, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/context/auth';
import { mediaUrl } from '@/config/api';
import { domainApi } from '@/api/domain';
import type { PatientProfile } from '@/types/domain';
import { errorMessage, formatDate, roleName } from '@/utils/domain';
import { Brand } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function ProfileScreen() {
  const theme = useTheme();
  const { user, signOut } = useAuth();
  const [patient, setPatient] = useState<PatientProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const load = async (refresh = false) => {
    if (!user) return;
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      if (roleName(user.role) === 'patient') setPatient(await domainApi.patientMe());
    } catch (reason) {
      setError(errorMessage(reason, 'Unable to load your profile.'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, [user?.id]);
<<<<<<< Updated upstream
  if (!user) return null;
=======
  if (!user) return <View style={[styles.center, { backgroundColor: theme.background }]}>
    <Text style={styles.title}>Welcome to DocTapp</Text>
    <Link href="/(auth)/login" style={styles.signInLink}>Sign in</Link>
  </View>;
>>>>>>> Stashed changes
  const role = roleName(user.role);
  if (loading) return <View style={[styles.center, { backgroundColor: theme.background }]}><ActivityIndicator color={Brand.primary} /><Text style={{ color: theme.textSecondary }}>Loading profile...</Text></View>;
  const profileImageUrl = mediaUrl(role === 'patient' ? patient?.profile_picture ?? null : user.profile_image);
  const linkStyle = [styles.link, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }];
  return <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.container} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} tintColor={Brand.primary} />}>
    <View style={[styles.profileHero, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}>
      <Image source={profileImageUrl ? { uri: profileImageUrl } : require('@/assets/images/icon.png')} style={styles.image} />
      <Text style={[styles.title, { color: theme.text }]}>{user.first_name} {user.last_name}</Text>
      <Text style={{ color: theme.textSecondary }}>{user.email}</Text>
    </View>
    {!!error && <Text style={styles.error}>{error}</Text>}
    {role === 'patient' && patient && <>
      <Text style={[styles.sectionTitle, { color: theme.text }]}>Personal details</Text>
      <View style={[styles.detailsCard, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}>
        <Text style={{ color: theme.text }}>Date of birth: {formatDate(patient.date_of_birth)}</Text>
        <Text style={{ color: theme.text }}>Gender: {patient.gender || 'Not provided'}</Text>
        <Text style={{ color: theme.text }}>Address: {patient.address || 'Not provided'}</Text>
        <Text style={{ color: theme.text }}>Emergency contact: {patient.emergency_contact_name || 'Not provided'}</Text>
        <Text style={{ color: theme.text }}>Emergency phone: {patient.emergency_contact_phone || 'Not provided'}</Text>
      </View>
      <Link href="/edit-profile" style={linkStyle}>Edit patient profile</Link>
    </>}
    {role === 'doctor' && <Link href={'/(app)/doctor-profile' as never} style={linkStyle}>Manage doctor profile</Link>}
    {role === 'doctor' && <Link href={'/(app)/assistants' as never} style={linkStyle}>Manage assistants</Link>}
    {(role === 'doctor' || role === 'assistant') && <Link href={'/(app)/chambers' as never} style={linkStyle}>Manage chambers</Link>}
    {role === 'assistant' && <Link href={'/(app)/associated-doctors' as never} style={linkStyle}>Associated doctors</Link>}
    <Link href={'/(app)/hospitals' as never} style={linkStyle}>Browse hospitals</Link>
    {role === 'patient' && <Link href="/change-password" style={linkStyle}>Change password</Link>}
    {role === 'patient' && <Link href={'/(app)/appointment' as never} style={linkStyle}>My appointments</Link>}
    {role === 'doctor' && <Link href={'/(app)/schedules' as never} style={linkStyle}>Manage schedules</Link>}
    {role === 'doctor' && <Link href={'/(app)/schedule-exceptions' as never} style={linkStyle}>Schedule exceptions</Link>}
    {(role === 'doctor' || role === 'assistant') && <Link href={'/(app)/doctor-appointments' as never} style={linkStyle}>Manage appointments</Link>}
    <Button title="Sign out" onPress={() => void signOut()} />
  </ScrollView>;
}
const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: 20, gap: 12 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  profileHero: { alignItems: 'center', borderWidth: 1, borderRadius: 18, padding: 20, gap: 8 },
  image: { width: 80, height: 80, borderRadius: 40, alignSelf: 'center', backgroundColor: '#BFE3DE' },
  title: { fontSize: 28, fontWeight: '700', textAlign: 'center' },
<<<<<<< Updated upstream
  link: { color: '#1769aa', paddingVertical: 10 },
  error: { color: '#b00020' },
=======
  sectionTitle: { fontSize: 18, fontWeight: '700', marginTop: 4 },
  detailsCard: { borderWidth: 1, borderRadius: 16, padding: 14, gap: 10 },
  link: { color: Brand.primary, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 14, fontWeight: '600' },
  signInLink: { color: Brand.primary, fontSize: 16, fontWeight: '700', paddingVertical: 12 },
  error: { color: Brand.danger },
>>>>>>> Stashed changes
});
