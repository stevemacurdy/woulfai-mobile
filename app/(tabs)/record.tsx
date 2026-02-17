import React, { useState, useRef, useEffect } from 'react'
import { View, Text, ScrollView, TouchableOpacity, TextInput, StyleSheet, Alert } from 'react-native'
import { Audio } from 'expo-av'
import { Ionicons } from '@expo/vector-icons'
import { useApp } from '@/context/AppState'
import Card from '@/components/Card'
import SectionLabel from '@/components/SectionLabel'
import { colors, font, spacing, radius } from '@/theme'

export default function RecordScreen() {
  const { openProjects, contacts, getContact, addRecording, addMentorNote } = useApp()
  const [status, setStatus] = useState<'idle' | 'recording' | 'paused' | 'stopped'>('idle')
  const [duration, setDuration] = useState(0)
  const [projectId, setProjectId] = useState<string | null>(null)
  const [transcript, setTranscript] = useState('')
  const [audioUri, setAudioUri] = useState<string | null>(null)

  const recordingRef = useRef<Audio.Recording | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const soundRef = useRef<Audio.Sound | null>(null)
  const [playing, setPlaying] = useState(false)

  const fmtTime = (s: number) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0')

  useEffect(() => {
    if (status === 'recording') {
      timerRef.current = setInterval(() => setDuration(d => d + 1), 1000)
    } else {
      if (timerRef.current) clearInterval(timerRef.current)
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [status])

  const startRecording = async () => {
    try {
      const perm = await Audio.requestPermissionsAsync()
      if (!perm.granted) { Alert.alert('Permission Required', 'Microphone access is needed to record meetings.'); return }

      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true })
      const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY)
      recordingRef.current = recording
      setStatus('recording')
      setDuration(0)
      setTranscript('')
      setAudioUri(null)
    } catch (err) {
      Alert.alert('Error', 'Failed to start recording')
    }
  }

  const stopRecording = async () => {
    if (!recordingRef.current) return
    try {
      await recordingRef.current.stopAndUnloadAsync()
      const uri = recordingRef.current.getURI()
      setAudioUri(uri)
      recordingRef.current = null
      setStatus('stopped')
      await Audio.setAudioModeAsync({ allowsRecordingIOS: false })
      // In production: send audio to Deepgram/Whisper for transcription
      setTranscript('[Recording captured — ' + fmtTime(duration) + ']\n\nTo enable live transcription:\n1. Connect Deepgram or Whisper API\n2. Audio file saved locally for upload\n\nYou can manually enter notes below, or the AI will transcribe when connected.')
    } catch (err) {
      Alert.alert('Error', 'Failed to stop recording')
    }
  }

  const playAudio = async () => {
    if (!audioUri) return
    if (playing && soundRef.current) {
      await soundRef.current.stopAsync()
      setPlaying(false)
      return
    }
    const { sound } = await Audio.Sound.createAsync({ uri: audioUri })
    soundRef.current = sound
    sound.setOnPlaybackStatusUpdate((s: any) => { if (s.didJustFinish) setPlaying(false) })
    await sound.playAsync()
    setPlaying(true)
  }

  const finalize = () => {
    addRecording({
      id: 'rec-' + Date.now(), date: new Date().toISOString().slice(0, 10),
      duration, transcript, audioUri: audioUri || undefined,
      projectId: projectId || undefined, status: 'finalized',
    })
    Alert.alert('Saved', 'Recording finalized and stored.')
    setStatus('idle')
    setTranscript('')
    setAudioUri(null)
    setDuration(0)
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Project selector */}
      <Card>
        <SectionLabel>Link to Project (optional)</SectionLabel>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.chipRow}>
            <TouchableOpacity onPress={() => setProjectId(null)} style={[styles.chip, !projectId && styles.chipActive]}>
              <Text style={[styles.chipText, !projectId && { color: colors.text }]}>None</Text>
            </TouchableOpacity>
            {openProjects.map(p => (
              <TouchableOpacity key={p.id} onPress={() => setProjectId(p.id)}
                style={[styles.chip, projectId === p.id && styles.chipActive]}>
                <Text style={[styles.chipText, projectId === p.id && { color: colors.text }]}>{p.name.split(' ')[0]}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </Card>

      {/* Recorder */}
      <Card highlight={status === 'recording' ? colors.rose : undefined}>
        <View style={styles.recorderCenter}>
          {status === 'idle' ? (
            <TouchableOpacity onPress={startRecording} style={styles.recordBtn}>
              <View style={styles.recordDot} />
              <Text style={styles.recordLabel}>Record Meeting</Text>
            </TouchableOpacity>
          ) : status === 'recording' ? (
            <>
              <View style={styles.liveRow}>
                <View style={styles.pulseDot} />
                <Text style={styles.timer}>{fmtTime(duration)}</Text>
                <Text style={styles.liveLabel}>RECORDING</Text>
              </View>
              {/* Waveform placeholder */}
              <View style={styles.waveRow}>
                {Array.from({ length: 30 }).map((_, i) => (
                  <View key={i} style={[styles.waveBar, { height: 8 + Math.random() * 32, opacity: 0.5 + Math.random() * 0.5 }]} />
                ))}
              </View>
              <TouchableOpacity onPress={stopRecording} style={styles.stopBtn}>
                <Ionicons name="stop" size={20} color={colors.text} />
                <Text style={styles.stopLabel}>Stop & Analyze</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <View style={styles.liveRow}>
                <Ionicons name="checkmark-circle" size={20} color={colors.emerald} />
                <Text style={styles.timer}>{fmtTime(duration)}</Text>
                <Text style={[styles.liveLabel, { color: colors.emerald }]}>CAPTURED</Text>
              </View>
              {audioUri && (
                <TouchableOpacity onPress={playAudio} style={styles.playBtn}>
                  <Ionicons name={playing ? 'pause' : 'play'} size={18} color={colors.blue} />
                  <Text style={styles.playLabel}>{playing ? 'Pause' : 'Play Recording'}</Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
      </Card>

      {/* Transcript / Notes */}
      {status === 'stopped' && (
        <>
          <Card>
            <SectionLabel>Transcript / Notes</SectionLabel>
            <TextInput
              value={transcript}
              onChangeText={setTranscript}
              multiline
              style={styles.transcriptInput}
              placeholderTextColor={colors.textTiny}
              placeholder="Enter or paste meeting notes here..."
            />
          </Card>

          <View style={styles.actionRow}>
            <TouchableOpacity onPress={finalize} style={styles.finalizeBtn}>
              <Ionicons name="checkmark" size={18} color="#fff" />
              <Text style={styles.finalizeBtnText}>Finalize & Store</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => { setStatus('idle'); setTranscript(''); setAudioUri(null) }} style={styles.discardBtn}>
              <Text style={styles.discardText}>Discard</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, gap: spacing.md },
  chipRow: { flexDirection: 'row', gap: spacing.sm },
  chip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: radius.sm, backgroundColor: 'rgba(255,255,255,0.05)' },
  chipActive: { backgroundColor: colors.blue },
  chipText: { fontSize: font.sm, fontWeight: '600', color: colors.textMuted },
  recorderCenter: { alignItems: 'center', paddingVertical: 8 },
  recordBtn: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: colors.rose, paddingHorizontal: 28, paddingVertical: 16, borderRadius: radius.xl },
  recordDot: { width: 14, height: 14, borderRadius: 7, backgroundColor: '#fff' },
  recordLabel: { fontSize: font.md, fontWeight: '700', color: '#fff' },
  liveRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 16 },
  pulseDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.rose },
  timer: { fontSize: font.xxl, fontWeight: '700', fontFamily: 'monospace', color: colors.text },
  liveLabel: { fontSize: font.xs, fontWeight: '700', color: colors.rose, letterSpacing: 1 },
  waveRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 2, height: 48, marginBottom: 16 },
  waveBar: { width: 4, backgroundColor: colors.rose, borderRadius: 2 },
  stopBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.1)', paddingHorizontal: 20, paddingVertical: 12, borderRadius: radius.md },
  stopLabel: { fontSize: font.sm, fontWeight: '600', color: colors.text },
  playBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.blueDim, paddingHorizontal: 20, paddingVertical: 10, borderRadius: radius.md, marginTop: 8 },
  playLabel: { fontSize: font.sm, fontWeight: '600', color: colors.blue },
  transcriptInput: { color: colors.textSecondary, fontSize: font.sm, lineHeight: 22, minHeight: 160, textAlignVertical: 'top', backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1, borderColor: colors.border, borderRadius: radius.md, padding: 12 },
  actionRow: { flexDirection: 'row', gap: spacing.sm },
  finalizeBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: colors.emerald, paddingVertical: 14, borderRadius: radius.md },
  finalizeBtnText: { fontSize: font.sm, fontWeight: '700', color: '#fff' },
  discardBtn: { paddingHorizontal: 20, paddingVertical: 14, borderRadius: radius.md, backgroundColor: 'rgba(255,255,255,0.05)' },
  discardText: { fontSize: font.sm, color: colors.textMuted, fontWeight: '600' },
})
