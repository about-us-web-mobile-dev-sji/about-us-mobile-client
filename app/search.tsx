import { useThemedStyles } from '@/services/theme';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import PdfIcon from '@/components/PdfIcon';
import ScreenHeader from '@/components/ScreenHeader';
import { Colors } from '@/constants/colors';
import { HISTORY_ITEMS, SCHOOL_DOCUMENTS } from '@/constants/mockData';

export default function SearchScreen() {
  useThemedStyles(styles);
  const router = useRouter();
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const conversations = HISTORY_ITEMS.filter(
    (item) =>
      q.length === 0 ||
      item.title.toLowerCase().includes(q) ||
      item.question.toLowerCase().includes(q),
  );
  const documents = SCHOOL_DOCUMENTS.filter(
    (doc) => q.length > 0 && doc.name.toLowerCase().includes(q),
  );

  return (
    <SafeAreaView style={styles.container}>

      <ScreenHeader title="Recherche" onBack={() => router.back()} />

      <View style={styles.searchWrap}>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color={Colors.textSecondary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Rechercher une conversation ou un document"
            placeholderTextColor={Colors.textSecondary}
            style={styles.input}
            autoFocus
          />
          {query.length > 0 && (
            <Pressable
              onPress={() => setQuery('')}
              hitSlop={10}
              accessibilityLabel="Effacer"
            >
              <Ionicons name="close-circle" size={18} color={Colors.textSecondary} />
            </Pressable>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.sectionTitle}>Conversations</Text>
        {conversations.map((item) => (
          <Pressable
            key={item.id}
            onPress={() =>
              router.push({ pathname: '/chat', params: { question: item.question } })
            }
            accessibilityRole="button"
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <Ionicons name="chatbubble-outline" size={20} color={Colors.textSecondary} />
            <View style={styles.rowText}>
              <Text style={styles.rowTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.rowMeta} numberOfLines={1}>
                {item.question}
              </Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
          </Pressable>
        ))}

        {documents.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Documents</Text>
            {documents.map((doc) => (
              <Pressable
                key={doc.id}
                onPress={() => router.push('/document')}
                accessibilityRole="button"
                style={({ pressed }) => [styles.docRow, pressed && styles.pressed]}
              >
                <PdfIcon width={28} />
                <View style={styles.rowText}>
                  <Text style={styles.rowTitle} numberOfLines={1}>
                    {doc.name}
                  </Text>
                  <Text style={styles.rowMeta}>
                    {doc.version} · {doc.size}
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color={Colors.muted} />
              </Pressable>
            ))}
          </>
        )}

        {q.length > 0 && conversations.length === 0 && documents.length === 0 && (
          <Text style={styles.empty}>Aucun résultat pour « {query.trim()} »</Text>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  searchWrap: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 8 },
  searchBar: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 10,
    borderRadius: 24,
    backgroundColor: Colors.inputBackground,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: Colors.textPrimary,
    paddingVertical: 0,
  },
  content: { paddingBottom: 32 },
  sectionTitle: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 8,
    fontSize: 13,
    color: Colors.textSecondary,
  },
  row: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 12,
  },
  docRow: {
    height: 68,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    gap: 14,
  },
  pressed: { backgroundColor: Colors.surface },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 16, color: Colors.textPrimary },
  rowMeta: { marginTop: 3, fontSize: 13, color: Colors.textSecondary },
  empty: {
    marginTop: 32,
    textAlign: 'center',
    fontSize: 14,
    color: Colors.textSecondary,
  },
});
