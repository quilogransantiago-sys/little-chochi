import { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Loading, EmptyState, ErrorBanner } from '@/components/ui/Feedback';
import { spacing, fontSize, radius, maxContentWidth } from '@/styles/theme';
import { useTheme } from '@/context/ThemeContext';
import { contactApi } from '@/modules/api/contact';
import { formatDate } from '@/modules/format';
import type { MensajeContacto } from '@/modules/types';

type Filtro = 'todas' | 'nueva' | 'respondida';

export default function AdminConsultas() {
  const [consultas, setConsultas] = useState<MensajeContacto[]>([]);
  const [filtro, setFiltro] = useState<Filtro>('todas');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [respondiendo, setRespondiendo] = useState<number | null>(null);
  const [respuesta, setRespuesta] = useState('');

  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  useEffect(() => {
    let active = true;
    async function cargar() {
      try {
        const res = await contactApi.list(filtro === 'todas' ? undefined : filtro);
        if (active) {
          setConsultas(res.data);
          setError(null);
        }
      } catch (e: any) {
        if (active) setError(e?.message || 'No se pudieron cargar las consultas');
      } finally {
        if (active) setCargando(false);
      }
    }
    cargar();
    // Auto-refresh: las consultas nuevas aparecen sin recargar la página.
    const timer = setInterval(cargar, 8000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [filtro]);

  async function marcar(id: number, estado: 'nueva' | 'respondida') {
    try {
      await contactApi.updateEstado(id, estado);
      setConsultas((prev) => prev.map((c) => (c.id === id ? { ...c, estado } : c)));
    } catch (e: any) {
      setError(e?.message || 'No se pudo actualizar la consulta');
    }
  }

  async function enviarRespuesta(id: number) {
    if (!respuesta.trim()) return;
    try {
      await contactApi.respond(id, respuesta.trim());
      setConsultas((prev) =>
        prev.map((c) => (c.id === id ? { ...c, respuesta: respuesta.trim(), estado: 'respondida' } : c)),
      );
      setRespuesta('');
      setRespondiendo(null);
    } catch (e: any) {
      setError(e?.message || 'No se pudo enviar la respuesta');
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.inner}>
          <View style={styles.header}>
            <Text style={styles.title}>Consultas</Text>
          </View>

          <View style={styles.filters}>
            {(['todas', 'nueva', 'respondida'] as Filtro[]).map((f) => (
              <Pressable
                key={f}
                accessibilityRole="button"
                onPress={() => setFiltro(f)}
                style={[styles.filterChip, filtro === f && styles.filterChipActive]}
              >
                <Text style={[styles.filterText, filtro === f && styles.filterTextActive]}>
                  {f === 'todas' ? 'Todas' : f === 'nueva' ? 'Nuevas' : 'Respondidas'}
                </Text>
              </Pressable>
            ))}
          </View>

          {error ? <ErrorBanner mensaje={error} /> : null}

          {cargando ? (
            <Loading />
          ) : consultas.length === 0 ? (
            <EmptyState title="No hay consultas" mensaje="Cuando lleguen consultas las vas a ver acá." icon="chatbubbles-outline" />
          ) : (
            <View style={styles.list}>
              {consultas.map((c) => (
                <View key={c.id} style={styles.card}>
                  <View style={styles.cardHeader}>
                    <Text style={styles.asunto}>{c.asunto}</Text>
                    <Badge
                      text={c.estado === 'nueva' ? 'Nueva' : 'Respondida'}
                      color={c.estado === 'nueva' ? colors.primaryDark : colors.success}
                      bg={c.estado === 'nueva' ? colors.primarySoft : colors.successSoft}
                    />
                  </View>
                  <Text style={styles.meta}>
                    {c.nombre} · {c.email}
                    {c.producto ? ` · Producto: ${c.producto}` : ''}
                    {c.usuario ? ` · Usuario: ${c.usuario}` : ''}
                  </Text>
                  <Text style={styles.mensaje}>{c.mensaje}</Text>
                  {c.respuesta ? (
                    <View style={styles.respuestaBox}>
                      <Text style={styles.respuestaLabel}>Respuesta enviada</Text>
                      <Text style={styles.respuestaTexto}>{c.respuesta}</Text>
                    </View>
                  ) : null}
                  {respondiendo === c.id ? (
                    <View style={styles.respondForm}>
                      <Input
                        label="Tu respuesta"
                        value={respuesta}
                        onChangeText={setRespuesta}
                        placeholder="Escribí la respuesta…"
                        multiline
                      />
                      <View style={styles.respondActions}>
                        <Button
                          title="Enviar respuesta"
                          onPress={() => enviarRespuesta(c.id)}
                          icon="send-outline"
                        />
                        <Button
                          title="Cancelar"
                          variant="ghost"
                          onPress={() => {
                            setRespondiendo(null);
                            setRespuesta('');
                          }}
                        />
                      </View>
                    </View>
                  ) : null}
                  <View style={styles.cardFooter}>
                    <Text style={styles.fecha}>{formatDate(c.creado_en)}</Text>
                    <View style={styles.footerActions}>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => {
                          setRespuesta('');
                          setRespondiendo(c.id);
                        }}
                        style={styles.actionBtn}
                      >
                        <Ionicons name="chatbubble-ellipses-outline" size={16} color={colors.primary} />
                        <Text style={styles.actionText}>Responder</Text>
                      </Pressable>
                      <Pressable
                        accessibilityRole="button"
                        onPress={() => marcar(c.id, c.estado === 'nueva' ? 'respondida' : 'nueva')}
                        style={styles.actionBtn}
                      >
                        <Ionicons
                          name={c.estado === 'nueva' ? 'checkmark-done-outline' : 'arrow-undo-outline'}
                          size={16}
                          color={colors.primary}
                        />
                        <Text style={styles.actionText}>
                          {c.estado === 'nueva' ? 'Marcar respondida' : 'Marcar nueva'}
                        </Text>
                      </Pressable>
                    </View>
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const createStyles = (colors: any) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: colors.background },
    container: { flexGrow: 1 },
    inner: {
      width: '100%',
      maxWidth: maxContentWidth,
      alignSelf: 'center',
      padding: spacing.lg,
      gap: spacing.lg,
    },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.sm },
    title: { fontSize: fontSize.xxl, fontWeight: '800', color: colors.text },
    filters: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
    filterChip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
    },
    filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    filterText: { color: colors.textMuted, fontWeight: '600', fontSize: fontSize.sm },
    filterTextActive: { color: colors.textOnPrimary },
    list: { gap: spacing.md },
    card: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
      gap: spacing.sm,
    },
    cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' },
    asunto: { fontSize: fontSize.md, fontWeight: '700', color: colors.text, flex: 1 },
    meta: { fontSize: fontSize.xs, color: colors.textMuted },
    mensaje: { fontSize: fontSize.sm, color: colors.text, lineHeight: 20 },
    cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.sm },
    fecha: { fontSize: fontSize.xs, color: colors.textMuted },
    actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 6 },
    actionText: { color: colors.primary, fontWeight: '600', fontSize: fontSize.xs },
    footerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flexWrap: 'wrap' },
    respuestaBox: {
      backgroundColor: colors.successSoft,
      borderRadius: radius.md,
      padding: spacing.md,
      gap: 4,
    },
    respuestaLabel: { fontSize: fontSize.xs, fontWeight: '700', color: colors.success },
    respuestaTexto: { fontSize: fontSize.sm, color: colors.text, lineHeight: 20 },
    respondForm: { gap: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm },
    respondActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  });
