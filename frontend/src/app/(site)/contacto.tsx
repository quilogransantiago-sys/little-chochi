import { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View, StyleSheet, Linking, Pressable } from 'react-native';
import { useLocalSearchParams, Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ErrorBanner, Loading } from '@/components/ui/Feedback';
import { Footer } from '@/components/Footer';
import { spacing, fontSize, radius } from '@/styles/theme';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { contactApi } from '@/modules/api/contact';
import { formatDate } from '@/modules/format';
import type { MensajeContacto } from '@/modules/types';

const WHATSAPP = process.env.EXPO_PUBLIC_WHATSAPP_NUMBER;

type Seccion = 'nueva' | 'mis';

export default function ContactoScreen() {
  const { producto } = useLocalSearchParams<{ producto?: string }>();
  const { usuario } = useAuth();

  const [seccion, setSeccion] = useState<Seccion>('nueva');
  const [asunto, setAsunto] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [errors, setErrors] = useState<{ asunto?: string; mensaje?: string }>({});
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [consultas, setConsultas] = useState<MensajeContacto[]>([]);
  const [cargandoConsultas, setCargandoConsultas] = useState(false);
  const [respondiendoId, setRespondiendoId] = useState<number | null>(null);
  const [respuestaTexto, setRespuestaTexto] = useState('');
  const [enviandoRespuesta, setEnviandoRespuesta] = useState(false);

  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  // Cargar las consultas propias (y refrescar cada 8s para ver respuestas nuevas).
  useEffect(() => {
    let active = true;
    async function cargar() {
      try {
        const res = await contactApi.listMine();
        if (active) setConsultas(res.data);
      } catch {
        // sin backend, se muestra vacío
      } finally {
        if (active) setCargandoConsultas(false);
      }
    }
    cargar();
    const timer = setInterval(cargar, 8000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  function validar() {
    const next: typeof errors = {};
    if (asunto.trim().length < 3) next.asunto = 'El asunto debe tener al menos 3 caracteres';
    if (mensaje.trim().length < 5) next.mensaje = 'El mensaje debe tener al menos 5 caracteres';
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function enviar() {
    if (!validar()) return;
    setEnviando(true);
    setError(null);
    try {
      await contactApi.send({
        asunto: asunto.trim(),
        mensaje: mensaje.trim(),
        producto_id: producto ? Number(producto) : undefined,
      });
      setEnviado(true);
      setAsunto('');
      setMensaje('');
    } catch (e: any) {
      setError(e?.message || 'No se pudo enviar la consulta. Intentalo de nuevo.');
    } finally {
      setEnviando(false);
    }
  }

  async function enviarRespuesta(id: number) {
    if (respuestaTexto.trim().length < 2) return;
    setEnviandoRespuesta(true);
    setError(null);
    try {
      await contactApi.reply(id, respuestaTexto.trim());
      setRespuestaTexto('');
      setRespondiendoId(null);
      const res = await contactApi.listMine();
      setConsultas(res.data);
    } catch (e: any) {
      setError(e?.message || 'No se pudo enviar tu mensaje');
    } finally {
      setEnviandoRespuesta(false);
    }
  }

  if (!usuario) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.centerContainer}>
        <View style={styles.loginCard}>
          <View style={styles.successIcon}>
            <Ionicons name="lock-closed-outline" size={34} color={colors.primary} />
          </View>
          <Text style={styles.loginTitle}>Iniciá sesión para consultar</Text>
          <Text style={styles.loginText}>
            Necesitás iniciar sesión para enviar una consulta. Así podemos asociarla a tu
            cuenta y responderte.
          </Text>
          <Link href="/login" asChild>
            <Button title="Iniciar sesión" icon="log-in-outline" />
          </Link>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.title}>Contactanos</Text>
        <Text style={styles.subtitle}>
          Dejanos tu consulta y te respondemos a la brevedad.
          {producto ? ' (consulta sobre un producto)' : ''}
        </Text>

        {/* Tabs: nueva consulta / mis consultas */}
        <View style={styles.tabs}>
          <Pressable
            accessibilityRole="button"
            onPress={() => setSeccion('nueva')}
            style={[styles.tab, seccion === 'nueva' && styles.tabActive]}
          >
            <Text style={[styles.tabText, seccion === 'nueva' && styles.tabTextActive]}>
              Nueva consulta
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            onPress={() => setSeccion('mis')}
            style={[styles.tab, seccion === 'mis' && styles.tabActive]}
          >
            <Text style={[styles.tabText, seccion === 'mis' && styles.tabTextActive]}>
              Mis consultas{consultas.length > 0 ? ` (${consultas.length})` : ''}
            </Text>
          </Pressable>
        </View>

        {error ? <ErrorBanner mensaje={error} /> : null}

        {seccion === 'nueva' ? (
          enviado ? (
            <View style={styles.successCard}>
              <View style={styles.successIcon}>
                <Ionicons name="checkmark" size={30} color={colors.success} />
              </View>
              <Text style={styles.successTitle}>¡Consulta enviada!</Text>
              <Text style={styles.successText}>
                Gracias por escribirnos. Vas a poder ver la respuesta en {'"Mis consultas"'}.
              </Text>
              <Button title="Enviar otra consulta" variant="outline" onPress={() => setEnviado(false)} />
            </View>
          ) : (
            <View style={styles.form}>
              <Text style={styles.accountNote}>
                Consultando como <Text style={styles.accountEmail}>{usuario.email}</Text>
              </Text>

              <Input
                label="Asunto"
                value={asunto}
                onChangeText={setAsunto}
                placeholder="Ej: Consulta por mayorista"
                error={errors.asunto}
              />
              <Input
                label="Mensaje"
                value={mensaje}
                onChangeText={setMensaje}
                placeholder="Contanos qué necesitás…"
                multiline
                error={errors.mensaje}
              />
              <Button title="Enviar consulta" onPress={enviar} loading={enviando} icon="send-outline" />
            </View>
          )
        ) : cargandoConsultas && consultas.length === 0 ? (
          <Loading mensaje="Cargando tus consultas…" />
        ) : consultas.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="chatbubbles-outline" size={28} color={colors.textMuted} />
            <Text style={styles.emptyText}>Todavía no hiciste consultas.</Text>
            <Button title="Hacer una consulta" variant="outline" onPress={() => setSeccion('nueva')} icon="chatbubble-ellipses-outline" />
          </View>
        ) : (
          <View style={styles.consultasList}>
            {consultas.map((c) => (
              <View key={c.id} style={styles.consultaCard}>
                <View style={styles.consultaHeader}>
                  <Text style={styles.consultaAsunto} numberOfLines={1}>
                    {c.asunto}
                  </Text>
                  <Badge
                    text={c.estado === 'respondida' ? 'Respondida' : 'Pendiente'}
                    color={c.estado === 'respondida' ? colors.success : colors.primaryDark}
                    bg={c.estado === 'respondida' ? colors.successSoft : colors.primarySoft}
                  />
                </View>

                {c.producto ? <Text style={styles.consultaProducto}>Producto: {c.producto}</Text> : null}

                <View style={styles.mensajeBurbuja}>
                  <Text style={styles.burbujaLabel}>Tu consulta</Text>
                  <Text style={styles.burbujaTexto}>{c.mensaje}</Text>
                </View>

                {c.respuesta ? (
                  <View style={styles.respuestaBox}>
                    <Text style={styles.respuestaLabel}>Respuesta de Little Chochi</Text>
                    <Text style={styles.respuestaTexto}>{c.respuesta}</Text>
                  </View>
                ) : null}

                {c.respuesta_usuario ? (
                  <View style={styles.mensajeBurbuja}>
                    <Text style={styles.burbujaLabel}>Tu respuesta</Text>
                    <Text style={styles.burbujaTexto}>{c.respuesta_usuario}</Text>
                  </View>
                ) : null}

                {respondiendoId === c.id ? (
                  <View style={styles.replyForm}>
                    <Input
                      label="Responder"
                      value={respuestaTexto}
                      onChangeText={setRespuestaTexto}
                      placeholder="Escribí tu mensaje…"
                      multiline
                    />
                    <View style={styles.replyActions}>
                      <Button
                        title="Enviar"
                        icon="send-outline"
                        loading={enviandoRespuesta}
                        onPress={() => enviarRespuesta(c.id)}
                      />
                      <Button
                        title="Cancelar"
                        variant="ghost"
                        onPress={() => {
                          setRespondiendoId(null);
                          setRespuestaTexto('');
                        }}
                      />
                    </View>
                  </View>
                ) : (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      setRespondiendoId(c.id);
                      setRespuestaTexto('');
                    }}
                    style={styles.replyBtn}
                  >
                    <Ionicons name="chatbubble-ellipses-outline" size={16} color={colors.primary} />
                    <Text style={styles.replyBtnText}>Responder</Text>
                  </Pressable>
                )}

                <Text style={styles.consultaFecha}>{formatDate(c.creado_en)}</Text>
              </View>
            ))}
          </View>
        )}

        {WHATSAPP ? (
          <View style={styles.whatsappBox}>
            <Ionicons name="logo-whatsapp" size={22} color={colors.success} />
            <Text style={styles.whatsappText}>¿Preferís escribir por WhatsApp?</Text>
            <Pressable
              onPress={() =>
                Linking.openURL(
                  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hola Little Chochi, quiero hacer una consulta')}`,
                )
              }
            >
              <Text style={styles.whatsappLink}>Abrir WhatsApp</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      <Footer />
    </ScrollView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1 },
  centerContainer: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  inner: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  title: { fontSize: fontSize.xxl, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: fontSize.md, color: colors.textMuted },
  tabs: { flexDirection: 'row', gap: spacing.sm },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  tabActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  tabText: { color: colors.textMuted, fontWeight: '600', fontSize: fontSize.sm },
  tabTextActive: { color: colors.textOnPrimary },
  form: {
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  accountNote: { fontSize: fontSize.sm, color: colors.textMuted },
  accountEmail: { color: colors.primaryDark, fontWeight: '700' },
  successCard: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
  },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: { fontSize: fontSize.lg, fontWeight: '800', color: colors.text },
  successText: { fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center' },
  empty: {
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  emptyText: { fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center' },
  consultasList: { gap: spacing.md },
  consultaCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  consultaHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  consultaAsunto: { fontSize: fontSize.md, fontWeight: '700', color: colors.text, flex: 1 },
  consultaProducto: { fontSize: fontSize.xs, color: colors.textMuted },
  mensajeBurbuja: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 4,
  },
  burbujaLabel: { fontSize: fontSize.xs, fontWeight: '700', color: colors.primaryDark },
  burbujaTexto: { fontSize: fontSize.sm, color: colors.text, lineHeight: 20 },
  respuestaBox: {
    backgroundColor: colors.successSoft,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 4,
  },
  respuestaLabel: { fontSize: fontSize.xs, fontWeight: '700', color: colors.success },
  respuestaTexto: { fontSize: fontSize.sm, color: colors.text, lineHeight: 20 },
  replyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    paddingVertical: 6,
  },
  replyBtnText: { color: colors.primary, fontWeight: '700', fontSize: fontSize.sm },
  replyForm: { gap: spacing.sm, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm },
  replyActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  consultaFecha: { fontSize: fontSize.xs, color: colors.textMuted },
  loginCard: {
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    maxWidth: 440,
    alignSelf: 'center',
  },
  loginTitle: { fontSize: fontSize.lg, fontWeight: '800', color: colors.text, textAlign: 'center' },
  loginText: { fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
  whatsappBox: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: spacing.sm,
    backgroundColor: colors.successSoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  whatsappText: { color: colors.text, fontSize: fontSize.sm, flex: 1 },
  whatsappLink: { color: colors.success, fontWeight: '700', fontSize: fontSize.sm },
});
