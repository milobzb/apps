import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, Linking } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { loadState, saveState, resetState } from './storage';
import { Image } from 'react-native';
import { usePrefs, THEMES, THEME_ORDER } from './PrefsContext';
import { STYLES, STYLE_ORDER, previewImage, stylePoseList } from './styles';
import { useCouple } from './CoupleContext';
import { CLINGY_LEVELS } from './turtleNotifications';
import { SpecialDaysCard } from './specialDays';
import Tour from './Tour';

export default function SettingsScreen({ navigation }) {
  const prefs = usePrefs();
  const T = prefs.T;
  const couple = useCouple();
  const [s, setS] = useState(null);
  const [name, setName] = useState('');
  const [tour, setTour] = useState(false);

  useFocusEffect(
    useCallback(() => {
      loadState().then((st) => {
        setS(st);
        setName(st.name || '');
      });
    }, [])
  );

  const saveName = async () => {
    const nm = name.trim();
    if (!nm) {
      Alert.alert('Name needed', 'Give your turtle a name first.');
      return;
    }
    const next = { ...s, name: nm };
    await saveState(next);
    setS(next);
    Alert.alert('Saved', `Your turtle is now ${nm}. Restart the app to hear it.`);
  };

  const reset = () => {
    Alert.alert('Start over?', 'This puts your turtle back in the egg and clears the album and streak.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Start over', style: 'destructive', onPress: async () => { await resetState(); Alert.alert('Done', 'Close and reopen the app to hatch again.'); } },
    ]);
  };

  // Deletes the pairing, everything shared in it, the account, and all data on this phone
  const deleteAll = () => {
    Alert.alert(
      'Delete all my data?',
      couple.code
        ? 'This deletes your pairing and everything you two shared (letters, notes, moments, countdowns) from both phones, plus your turtle and everything saved on this phone. It cannot be undone.'
        : 'This deletes your turtle and everything saved on this phone. It cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete everything', style: 'destructive', onPress: async () => {
          await couple.deleteEverything();
          Alert.alert('Deleted', 'Everything is gone. Close and reopen the app to start fresh.');
        } },
      ],
    );
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: T.cream }]} contentContainerStyle={styles.content}>
      <View style={[styles.hero, { backgroundColor: T.green }]}>
        <Text style={styles.heroTitle}>Me</Text>
        <Text style={styles.heroSubtitle}>Made with love, just for you</Text>
      </View>

      <TouchableOpacity style={[styles.card, { flexDirection: 'row', alignItems: 'center', borderColor: T.line }]} onPress={() => navigation.navigate('Album')}>
        <Text style={{ fontSize: 30, marginRight: 12 }}></Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.cardTitle, { color: T.dark }]}>Turtle Album</Text>
          <Text style={styles.stat}>See every pose you've found</Text>
        </View>
        <Text style={{ fontSize: 22, color: T.green }}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity style={[styles.card, { flexDirection: 'row', alignItems: 'center', borderColor: T.line }]} onPress={() => setTour(true)}>
        <Text style={{ fontSize: 30, marginRight: 12 }}></Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.cardTitle, { color: T.dark }]}>Show the tour</Text>
          <Text style={styles.stat}>A quick look at everything the app can do</Text>
        </View>
        <Text style={{ fontSize: 22, color: T.green }}>›</Text>
      </TouchableOpacity>
      <Tour visible={tour} onClose={() => setTour(false)} name={s && s.name} />

      <SpecialDaysCard cardStyle={styles.card} titleStyle={styles.cardTitle} statStyle={styles.stat} />

      <View style={[styles.card, { borderColor: T.line }]}>
        <Text style={[styles.cardTitle, { color: T.dark }]}>Your turtle</Text>
        {STYLE_ORDER.map((id) => {
          const st = STYLES[id];
          const on = (prefs.style || 'classic') === id;
          return (
            <TouchableOpacity key={id} onPress={() => { prefs.setStyle(id); couple.setRole && couple.role && couple.setRole(id); }} style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: on ? T.green : T.line, backgroundColor: on ? T.soft : '#fff', borderRadius: 14, padding: 10, marginBottom: 8 }}>
              <Image source={previewImage(id)} style={{ width: 54, height: 54 }} resizeMode="contain" />
              <View style={{ flex: 1, marginLeft: 10 }}>
                <Text style={{ fontWeight: '900', fontSize: 16, color: T.dark }}>{st.name}</Text>
                <Text style={{ fontSize: 12, color: '#777' }}>{stylePoseList(id).length} poses</Text>
              </View>
              {on ? <Text style={{ fontSize: 20, color: T.green }}>✓</Text> : null}
            </TouchableOpacity>
          );
        })}
        <Text style={{ fontSize: 12, color: '#999' }}>Switching takes effect next time your turtle moves.</Text>
      </View>

      <View style={[styles.card, { borderColor: T.line }]}>
        <Text style={[styles.cardTitle, { color: T.dark }]}>Colors</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
          {THEME_ORDER.map((id) => {
            const th = THEMES[id];
            const on = prefs.theme === id;
            return (
              <TouchableOpacity key={id} onPress={() => prefs.setTheme(id)} style={{ width: '31%', alignItems: 'center', borderWidth: 2.5, borderColor: on ? th.green : '#eee', backgroundColor: th.cream, borderRadius: 14, paddingVertical: 10, marginBottom: 8 }}>
                <View style={{ flexDirection: 'row' }}>
                  <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: th.green, borderWidth: 2, borderColor: '#fff' }} />
                  <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: th.pink, borderWidth: 2, borderColor: '#fff', marginLeft: -7 }} />
                </View>
                <Text style={{ fontWeight: '800', color: th.dark, marginTop: 5, fontSize: 13 }}>{th.name}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      <View style={[styles.card, { borderColor: T.line }]}>
        <Text style={[styles.cardTitle, { color: T.dark }]}>Turtle texts</Text>
        <Text style={[styles.stat, { marginBottom: 8 }]}>How often your turtle sends you notifications.</Text>
        {CLINGY_LEVELS.map((lv) => {
          const on = (prefs.clingy || 'clingy') === lv.id;
          return (
            <TouchableOpacity key={lv.id} onPress={() => prefs.setClingy(lv.id)} style={{ flexDirection: 'row', alignItems: 'center', borderWidth: 2, borderColor: on ? T.green : T.line, backgroundColor: on ? T.soft : '#fff', borderRadius: 12, padding: 10, marginBottom: 6 }}>
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '800', color: T.dark }}>{lv.label}</Text>
                <Text style={{ fontSize: 12, color: '#777' }}>{lv.desc}</Text>
              </View>
              {on ? <Text style={{ fontSize: 18, color: T.green }}>✓</Text> : null}
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={[styles.card, { borderColor: T.line }]}>
        <Text style={[styles.cardTitle, { color: T.dark }]}>Turtle name</Text>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Shelly" maxLength={16} />
        <TouchableOpacity style={[styles.btn, { backgroundColor: T.green }]} onPress={saveName}><Text style={styles.btnText}>Save name</Text></TouchableOpacity>
      </View>

      {s ? (
        <View style={[styles.card, { borderColor: T.line }]}>
          <Text style={[styles.cardTitle, { color: T.dark }]}>Your stats</Text>
          <Text style={styles.stat}>Current streak: {s.streak} {s.streak === 1 ? 'day' : 'days'}</Text>
          <Text style={styles.stat}>Best streak: {s.bestStreak} {s.bestStreak === 1 ? 'day' : 'days'}</Text>
          <Text style={styles.stat}>Boops given: {s.boopsTotal}</Text>
          <Text style={styles.stat}>Snacks served: {s.feeds}</Text>
          <Text style={styles.stat}>Poses found: {stylePoseList(prefs.style || 'classic').filter((n) => s.discovered.includes(n)).length} of {stylePoseList(prefs.style || 'classic').length}</Text>
          <Text style={styles.stat}>Letters read: {s.noteIndex}</Text>
        </View>
      ) : null}

      <View style={[styles.card, { borderColor: T.line }]}>
        <Text style={[styles.cardTitle, { color: T.dark }]}>Widgets</Text>
        <Text style={styles.stat}>Long press your Home Screen, tap +, and search for SnuggleShell to add your turtle to your Home Screen or Lock Screen.</Text>
      </View>

      <TouchableOpacity style={[styles.btn, styles.danger]} onPress={reset}><Text style={styles.btnText}>Start over</Text></TouchableOpacity>
      <TouchableOpacity style={[styles.btn, styles.danger, { marginTop: 10, backgroundColor: '#fff', borderWidth: 1.5, borderColor: '#D9534F' }]} onPress={deleteAll}><Text style={[styles.btnText, { color: '#D9534F' }]}>Delete all my data</Text></TouchableOpacity>
      <TouchableOpacity onPress={() => Linking.openURL('https://www.emanuelbotros.com/apps/snuggleshell/')} style={{ alignItems: 'center', marginTop: 14 }}><Text style={{ color: '#888', fontSize: 13, textDecorationLine: 'underline' }}>Privacy policy and support</Text></TouchableOpacity>
      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF9F0' },
  content: { paddingBottom: 40 },
  hero: { paddingTop: 70, paddingBottom: 30, paddingHorizontal: 24, borderBottomLeftRadius: 32, borderBottomRightRadius: 32, marginBottom: 16, backgroundColor: '#5E9E36' },
  heroTitle: { fontSize: 32, fontWeight: '900', color: '#fff' },
  heroSubtitle: { fontSize: 14, color: 'rgba(255,255,255,0.85)', marginTop: 4, fontStyle: 'italic' },
  card: { backgroundColor: '#fff', borderRadius: 18, padding: 16, marginHorizontal: 16, marginBottom: 14, borderWidth: 1.5, borderColor: '#E3EFDB' },
  cardTitle: { fontSize: 17, fontWeight: '800', color: '#2F6B2A', marginBottom: 10 },
  input: { backgroundColor: '#FFF9F0', borderRadius: 12, borderWidth: 1.5, borderColor: '#CFE7C2', padding: 12, fontSize: 16, marginBottom: 10 },
  btn: { backgroundColor: '#5E9E36', borderRadius: 14, paddingVertical: 13, alignItems: 'center', marginHorizontal: 16 },
  danger: { backgroundColor: '#D9534F' },
  btnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  stat: { fontSize: 15, color: '#444', marginBottom: 6, lineHeight: 21 },
});
