import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { httpsCallable } from 'firebase/functions';
import { ActivityCard } from '../../components/ActivityCard';
import { FilterIcon, GridIcon, ListIcon, SearchIcon, SortIcon } from '../../components/FigmaIcons';
import { functions } from '../../lib/firebase';
import { useArchive } from '../../lib/data';
import { AI_ENABLED } from '../../lib/config';
import { useI18n } from '../../lib/i18n';
import { toneFor } from '../../lib/palette';
import { searchItems } from '../../lib/search';
import { INBOX, Item } from '../../lib/types';
import { ItemRow, PageTop, TAB_BAR_SPACE, useCategoryName, useTheme } from '../../lib/ui';

type Sort = 'newest' | 'due' | 'az';
interface Answer { answer: string; sources: string[] }

/** Rough card heights, to balance the two columns of the grid. */
const weight = (i: Item) => (i.type === 'image' && i.fileUrl ? 176 : 250);

/** Searching: waiting list as a two-column card grid. Sort, filter by group (none selected = everything). */
export default function Search() {
  const th = useTheme();
  const { t, lang } = useI18n();
  const catName = useCategoryName();
  const { items, categories } = useArchive();
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<Sort>('newest');
  const [groups, setGroups] = useState<string[]>([]);
  const [grid, setGrid] = useState(true);
  const [panel, setPanel] = useState<'sort' | 'filter' | null>(null);
  const [ask, setAsk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<Answer | null>(null);
  const [err, setErr] = useState('');

  async function runAsk() {
    if (!q.trim()) return;
    setBusy(true); setErr(''); setRes(null);
    try {
      const call = httpsCallable<{ question: string; lang: string; today: string }, Answer>(functions, 'askArchive');
      const n = new Date();
      const today = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`;
      setRes((await call({ question: q, lang, today })).data);
    } catch (e: any) {
      setErr(e?.message ?? t('error'));
    } finally {
      setBusy(false);
    }
  }

  const shown = useMemo(() => {
    let list = q.trim() && !ask ? searchItems(items, q) : items;
    if (groups.length) list = list.filter((i) => groups.includes(i.category));
    const s = [...list];
    if (sort === 'newest') s.sort((a, b) => b.createdAt - a.createdAt);
    if (sort === 'due') s.sort((a, b) => (a.dueDate ?? '9999').localeCompare(b.dueDate ?? '9999'));
    if (sort === 'az') s.sort((a, b) => (a.title || a.text).localeCompare(b.title || b.text));
    return s;
  }, [items, q, groups, sort, ask]);

  const card = (i: Item, compact: boolean) => {
    const idx = categories.findIndex((c) => c.id === i.category);
    return <ActivityCard key={i.id} item={i} category={categories[idx]} tone={toneFor(categories[idx], idx)} compact={compact} />;
  };

  // Two columns, each new card goes under the shorter column (masonry look).
  const cols: Item[][] = [[], []];
  const heights = [0, 0];
  if (grid) shown.forEach((i) => { const k = heights[0] <= heights[1] ? 0 : 1; cols[k].push(i); heights[k] += weight(i); });

  const sources = (res?.sources ?? []).map((id) => items.find((i) => i.id === id)).filter(Boolean) as Item[];
  const sortName = sort === 'newest' ? t('sortNewest') : sort === 'due' ? t('sortDue') : t('sortAz');
  const chip = (on: boolean) => ({
    paddingVertical: 8, paddingHorizontal: 14, borderRadius: 100, borderWidth: 1,
    backgroundColor: on ? th.hero : th.card, borderColor: on ? th.hero : th.border,
  });

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }} keyboardShouldPersistTaps="handled">
        <PageTop>
          <View style={{ gap: 28, paddingTop: 22 }}>
            <Text style={{ color: '#171717', fontSize: 33, lineHeight: 38, fontWeight: '700', letterSpacing: -1.25 }}>{t('searchTitle')}</Text>
            {AI_ENABLED && (
              <View style={{ flexDirection: 'row', gap: 8, marginTop: -12 }}>
                {[false, true].map((a) => (
                  <Pressable key={String(a)} onPress={() => { setAsk(a); setRes(null); }} style={chip(ask === a)}>
                    <Text style={{ fontWeight: '700', color: ask === a ? '#fff' : th.text }}>{a ? `✨ ${t('askTab')}` : t('searchTab')}</Text>
                  </Pressable>
                ))}
              </View>
            )}
            {/* Search field: boxy white input with a black square button, as in the design */}
            <View style={{ flexDirection: 'row', alignItems: 'stretch', backgroundColor: '#fff', borderWidth: 1, borderColor: '#e2e2e2' }}>
              <TextInput
                value={q} onChangeText={setQ} placeholder={ask ? t('askPlaceholder') : t('searchPh')} placeholderTextColor="#676767"
                autoCapitalize="none" onSubmitEditing={ask ? runAsk : undefined}
                style={[{ flex: 1, minWidth: 0, paddingLeft: 15, fontSize: 14, color: '#171717', height: 52 }, { outlineStyle: 'none' } as object]}
              />
              <Pressable
                onPress={ask ? runAsk : () => {}} accessibilityLabel={t('searchPh')}
                style={{ width: 55, height: 52, backgroundColor: '#000', alignItems: 'center', justifyContent: 'center' }}
              >
                <SearchIcon />
              </Pressable>
            </View>
          </View>
        </PageTop>

        <View style={{ paddingHorizontal: 20 }}>
          {/* Results toolbar */}
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 22, paddingBottom: 12 }}>
            <Pressable onPress={() => setPanel(panel === 'sort' ? null : 'sort')} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, height: 44 }}>
              <SortIcon />
              <Text style={{ color: '#676767', fontWeight: '500', fontSize: 13 }}>{panel === 'sort' ? t('sortLabel') : sortName}</Text>
            </Pressable>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Pressable onPress={() => setGrid(!grid)} accessibilityLabel={grid ? t('listView') : t('gridView')} style={{ width: 40, height: 44, alignItems: 'flex-end', justifyContent: 'center' }}>
                {grid ? <GridIcon /> : <ListIcon />}
              </Pressable>
              <Pressable onPress={() => setPanel(panel === 'filter' ? null : 'filter')} accessibilityLabel={t('filterGroups')} style={{ width: 40, height: 44, alignItems: 'flex-end', justifyContent: 'center' }}>
                <FilterIcon color={groups.length ? th.text : '#676767'} />
                {groups.length > 0 && (
                  <View style={{ position: 'absolute', top: 4, right: -4, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: th.hero, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: '#fff', fontSize: 10, fontWeight: '700' }}>{groups.length}</Text>
                  </View>
                )}
              </Pressable>
            </View>
          </View>

          {panel === 'sort' && (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
              {(['newest', 'due', 'az'] as const).map((k) => (
                <Pressable key={k} onPress={() => { setSort(k); setPanel(null); }} style={chip(sort === k)}>
                  <Text style={{ fontWeight: '600', color: sort === k ? '#fff' : th.text }}>{k === 'newest' ? t('sortNewest') : k === 'due' ? t('sortDue') : t('sortAz')}</Text>
                </Pressable>
              ))}
            </View>
          )}
          {panel === 'filter' && (
            <View style={{ marginBottom: 14, gap: 10 }}>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {[...categories, { id: INBOX, icon: '📥' } as any].map((c) => {
                  const on = groups.includes(c.id);
                  return (
                    <Pressable key={c.id} onPress={() => setGroups(on ? groups.filter((g) => g !== c.id) : [...groups, c.id])} style={chip(on)}>
                      <Text style={{ fontWeight: '600', color: on ? '#fff' : th.text }}>{c.icon} {c.id === INBOX ? t('inbox') : catName(c)}</Text>
                    </Pressable>
                  );
                })}
              </View>
              {groups.length > 0 && (
                <Pressable onPress={() => setGroups([])}><Text style={{ color: th.primary, fontWeight: '700' }}>{t('clearFilter')}</Text></Pressable>
              )}
            </View>
          )}

          {ask && (busy || res || err) ? (
            <View style={{ gap: 10, marginBottom: 14 }}>
              {busy && <Text style={{ color: th.sub }}>{t('asking')}</Text>}
              {err !== '' && <Text style={{ color: '#dc2626' }}>{err}</Text>}
              {res && (
                <View style={{ backgroundColor: th.card, borderRadius: 20, borderWidth: 1, borderColor: th.border, padding: 16 }}>
                  <Text style={{ color: th.sub, fontWeight: '600', marginBottom: 4 }}>{t('answer')}</Text>
                  <Text style={{ color: th.text, fontSize: 16, lineHeight: 22 }}>{res.answer}</Text>
                </View>
              )}
              {sources.map((i) => <ItemRow key={i.id} item={i} categories={categories} />)}
            </View>
          ) : null}

          {/* Waiting list */}
          {shown.length === 0 ? (
            <Text style={{ color: th.sub, textAlign: 'center', paddingVertical: 36 }}>{t('noResults')}</Text>
          ) : grid ? (
            <View style={{ flexDirection: 'row', gap: 12, alignItems: 'flex-start' }}>
              {cols.map((col, k) => (
                <View key={k} style={{ flex: 1, gap: 12 }}>{col.map((i) => card(i, true))}</View>
              ))}
            </View>
          ) : (
            <View style={{ gap: 14 }}>{shown.map((i) => card(i, false))}</View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
