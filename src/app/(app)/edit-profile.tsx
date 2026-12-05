import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { File } from 'expo-file-system';
import DateTimePicker, { DateTimePickerChangeEvent } from '@react-native-community/datetimepicker';

import { domainApi } from '@/api/domain';
import { mediaUrl } from '@/config/api';
import { Brand, Spacing } from '@/constants/theme';
import { useAuth } from '@/context/auth';
import { useTheme } from '@/hooks/use-theme';
import type { PatientProfile } from '@/types/domain';
import { errorMessage, roleName } from '@/utils/domain';

export default function EditProfileScreen() {
  const theme = useTheme();
  const { user, refreshUser } = useAuth();
  const [profile, setProfile] = useState<PatientProfile | null>(null);
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [gender, setGender] = useState('');
  const [address, setAddress] = useState('');
  const [emergencyName, setEmergencyName] = useState('');
  const [emergencyPhone, setEmergencyPhone] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [image, setImage] = useState<ImagePicker.ImagePickerAsset | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  const parsedBirthDate = dateOfBirth
    ? new Date(`${dateOfBirth}T12:00:00`)
    : new Date(2000, 0, 1);

  const onBirthDateChange = (_event: DateTimePickerChangeEvent, selectedDate: Date) => {
    if (Platform.OS !== 'ios') setShowDatePicker(false);
    if (!selectedDate) return;
    const year = selectedDate.getFullYear();
    const month = String(selectedDate.getMonth() + 1).padStart(2, '0');
    const day = String(selectedDate.getDate()).padStart(2, '0');
    setDateOfBirth(`${year}-${month}-${day}`);
  };

  useEffect(() => {
    if (!user || roleName(user.role) !== 'patient') return;
    domainApi.patientMe().then((value) => {
      setProfile(value);
      setDateOfBirth(value.date_of_birth ?? '');
      setGender(value.gender ?? '');
      setAddress(value.address ?? '');
      setEmergencyName(value.emergency_contact_name ?? '');
      setEmergencyPhone(value.emergency_contact_phone ?? '');
    }).catch((reason) => setMessage(errorMessage(reason, 'Unable to load your profile.')))
      .finally(() => setLoading(false));
  }, [user?.id]);

  if (!user) return null;
  if (roleName(user.role) !== 'patient') return <Redirect href="/(app)/(tabs)/profile" />;

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, quality: 0.8 });
    if (!result.canceled) setImage(result.assets[0]);
  };

  const submit = async () => {
    setMessage('');
    if (emergencyPhone && emergencyPhone.replace(/\D/g, '').length < 7) {
      setMessage('Enter a valid emergency contact phone.');
      return;
    }
    setSaving(true);
    try {
      const body = new FormData();
      body.append('date_of_birth', dateOfBirth);
      body.append('gender', gender);
      body.append('address', address);
      body.append('emergency_contact_name', emergencyName);
      body.append('emergency_contact_phone', emergencyPhone);
      if (image) body.append('profile_picture', new File(image.uri) as unknown as Blob);
      await domainApi.updatePatientMe(body);
      await refreshUser();
      setMessage('Profile updated.');
    } catch (reason) {
      setMessage(errorMessage(reason, 'Unable to update your profile.'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <View style={[styles.center, { backgroundColor: theme.background }]}>
      <ActivityIndicator color={Brand.primary} />
      <Text style={{ color: theme.textSecondary }}>Loading profile...</Text>
    </View>
  );
  const picture = image?.uri || mediaUrl(profile?.profile_picture ?? null);
  const inputStyle = [
    styles.input,
    {
      color: theme.text,
      backgroundColor: theme.backgroundElement,
      borderColor: theme.backgroundSelected,
    },
  ];

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={styles.container}
      keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.text }]}>Edit profile</Text>
        <Text style={{ color: theme.textSecondary }}>
          Keep your personal details and emergency contact up to date.
        </Text>
      </View>

      <View style={[styles.profileCard, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}>
        <Image
          source={picture ? { uri: picture } : require('@/assets/images/icon.png')}
          style={styles.image}
        />
        <View style={styles.profileInfo}>
          <Text style={[styles.profileName, { color: theme.text }]}>
            {[user.first_name, user.last_name].filter(Boolean).join(' ')}
          </Text>
          <Text style={{ color: theme.textSecondary }}>{user.email}</Text>
        </View>
        <Pressable
          style={[styles.photoButton, { borderColor: theme.backgroundSelected }]}
          onPress={() => void pickImage()}
          disabled={saving}
          accessibilityRole="button"
          accessibilityLabel="Choose profile picture">
          <Text style={styles.photoButtonText}>Change photo</Text>
        </Pressable>
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>Personal details</Text>
      <View style={[styles.formCard, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}>
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.text }]}>Date of birth</Text>
          <Pressable
            style={[styles.dateButton, { borderColor: theme.backgroundSelected }]}
            onPress={() => setShowDatePicker(true)}
            accessibilityRole="button"
            accessibilityLabel="Choose date of birth">
            <Text style={{ color: dateOfBirth ? theme.text : theme.textSecondary }}>
              {dateOfBirth || 'Choose date of birth'}
            </Text>
          </Pressable>
        </View>
        {showDatePicker && <DateTimePicker
          value={Number.isNaN(parsedBirthDate.getTime()) ? new Date(2000, 0, 1) : parsedBirthDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          maximumDate={new Date()}
          onValueChange={onBirthDateChange}
          onDismiss={() => setShowDatePicker(false)}
        />}
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.text }]}>Gender</Text>
          <TextInput
            style={inputStyle}
            value={gender}
            onChangeText={setGender}
            placeholder="Enter your gender"
            placeholderTextColor={theme.textSecondary}
            accessibilityLabel="Gender"
          />
        </View>
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.text }]}>Address</Text>
          <TextInput
            style={[inputStyle, styles.multiline]}
            value={address}
            onChangeText={setAddress}
            placeholder="Enter your address"
            placeholderTextColor={theme.textSecondary}
            multiline
            accessibilityLabel="Address"
          />
        </View>
      </View>

      <Text style={[styles.sectionTitle, { color: theme.text }]}>Emergency contact</Text>
      <View style={[styles.formCard, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}>
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.text }]}>Contact name</Text>
          <TextInput
            style={inputStyle}
            value={emergencyName}
            onChangeText={setEmergencyName}
            placeholder="Enter contact name"
            placeholderTextColor={theme.textSecondary}
            accessibilityLabel="Emergency contact name"
          />
        </View>
        <View style={styles.field}>
          <Text style={[styles.label, { color: theme.text }]}>Phone number</Text>
          <TextInput
            style={inputStyle}
            value={emergencyPhone}
            onChangeText={setEmergencyPhone}
            placeholder="Enter phone number"
            placeholderTextColor={theme.textSecondary}
            keyboardType="phone-pad"
            accessibilityLabel="Emergency contact phone"
          />
        </View>
      </View>

      {!!message && (
        <Text style={message === 'Profile updated.' ? styles.success : styles.error}>
          {message}
        </Text>
      )}
      <Pressable
        style={[styles.saveButton, saving && styles.disabledButton]}
        onPress={() => void submit()}
        disabled={saving}
        accessibilityRole="button">
        {saving
          ? <ActivityIndicator color="#fff" />
          : <Text style={styles.saveButtonText}>Save changes</Text>}
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, padding: Spacing.three, paddingBottom: Spacing.five, gap: Spacing.three },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.two },
  header: { gap: Spacing.one, marginBottom: Spacing.one },
  title: { fontSize: 28, fontWeight: '700' },
  profileCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, borderWidth: 1, borderRadius: 16, padding: Spacing.three },
  image: { width: 64, height: 64, borderRadius: 20, backgroundColor: Brand.mint },
  profileInfo: { flex: 1, gap: Spacing.one },
  profileName: { fontSize: 16, fontWeight: '700' },
  photoButton: { borderWidth: 1, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  photoButtonText: { color: Brand.primary, fontSize: 12, fontWeight: '700' },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: -Spacing.two },
  formCard: { borderWidth: 1, borderRadius: 16, padding: Spacing.three, gap: Spacing.three },
  field: { gap: Spacing.one },
  label: { fontSize: 13, fontWeight: '600' },
  input: { minHeight: 48, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, fontSize: 14 },
  multiline: { minHeight: 88, paddingVertical: 12, textAlignVertical: 'top' },
  dateButton: { minHeight: 48, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, justifyContent: 'center' },
  error: { color: Brand.danger, textAlign: 'center' },
  success: { color: Brand.primaryDark, textAlign: 'center', fontWeight: '600' },
  saveButton: { minHeight: 52, borderRadius: 14, backgroundColor: Brand.primary, alignItems: 'center', justifyContent: 'center' },
  disabledButton: { opacity: 0.65 },
  saveButtonText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
