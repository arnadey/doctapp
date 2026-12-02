import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, RefreshControl, StyleSheet, Text, TextInput, View } from 'react-native';
import { domainApi } from '@/api/domain';
import type { Hospital } from '@/types/domain';
import { errorMessage } from '@/utils/domain';
import { Brand, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function HospitalsScreen() {
  const theme = useTheme();
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      const page = await domainApi.hospitals({ search: search || undefined, active: 'true' });
      setHospitals(page.results);
    } catch (reason) { setError(errorMessage(reason, 'Unable to load hospitals.')); }
    finally { setLoading(false); setRefreshing(false); }
  };
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { void load(); }, []);
  return <View style={[styles.container, { backgroundColor: theme.background }]}>
    <Text style={[styles.title, { color: theme.text }]}>Hospitals</Text>
    <View style={[styles.searchBox, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}>
      <TextInput
        style={[styles.input, { color: theme.text }]}
        value={search}
        onChangeText={setSearch}
        placeholder="Search hospitals"
        placeholderTextColor={theme.textSecondary}
        returnKeyType="search"
        onSubmitEditing={() => void load()}
      />
      <Pressable onPress={() => void load()} accessibilityRole="button" style={styles.searchAction}>
        <Text style={styles.searchActionText}>Search</Text>
      </Pressable>
    </View>
    {!!error && <Text style={styles.error}>{error}</Text>}
    {loading ? <View style={styles.center}><ActivityIndicator color={Brand.primary} /><Text style={{ color: theme.textSecondary }}>Loading hospitals...</Text></View> : <FlatList
      data={hospitals}
      keyExtractor={(item) => item.id}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void load(true)} tintColor={Brand.primary} />}
      contentContainerStyle={styles.list}
      ListEmptyComponent={<Text style={{ color: theme.textSecondary }}>No hospitals found.</Text>}
      renderItem={({ item }) => <View style={[styles.card, { backgroundColor: theme.backgroundElement, borderColor: theme.backgroundSelected }]}>
        <View style={styles.hospitalIcon}><Text style={styles.hospitalIconText}>+</Text></View>
        <View style={styles.hospitalInfo}>
          <Text style={[styles.name, { color: theme.text }]}>{item.name}</Text>
          <Text style={[styles.detail, { color: theme.textSecondary }]}>{item.address || 'Address not listed'}</Text>
          {!!item.contact_number && <Text style={[styles.detail, { color: theme.textSecondary }]}>{item.contact_number}</Text>}
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push({
              pathname: '/(app)/(tabs)/explore',
              params: { hospital: item.id },
            } as never)}>
            <Text style={styles.doctorLink}>Browse doctors</Text>
          </Pressable>
        </View>
      </View>}
    />}
  </View>;
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: Spacing.three, paddingTop: Spacing.four },
  title: { fontSize: 26, fontWeight: '700', marginBottom: Spacing.three },
  searchBox: { minHeight: 52, borderWidth: 1, borderRadius: 15, paddingLeft: 14, paddingRight: 6, flexDirection: 'row', alignItems: 'center', marginBottom: Spacing.two },
  input: { flex: 1, minHeight: 48, paddingVertical: 0 },
  searchAction: { minHeight: 40, borderRadius: 12, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: Brand.primary },
  searchActionText: { color: '#fff', fontWeight: '700' },
  list: { flexGrow: 1, paddingTop: Spacing.two, paddingBottom: Spacing.four, gap: Spacing.two },
  card: { minHeight: 100, borderWidth: 1, borderRadius: 16, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 12 },
  hospitalIcon: { width: 54, height: 54, borderRadius: 15, backgroundColor: Brand.primary, alignItems: 'center', justifyContent: 'center' },
  hospitalIconText: { color: '#fff', fontSize: 30, fontWeight: '400', lineHeight: 34 },
  hospitalInfo: { flex: 1, gap: 4 },
  name: { fontSize: 15, fontWeight: '700' },
  detail: { fontSize: 12 },
  doctorLink: { color: Brand.primary, fontSize: 12, fontWeight: '700', marginTop: 3 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8 },
  error: { color: Brand.danger },
});
