import { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { Link, Redirect } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { FullScreenLoading, Loading } from '@/components/ui/Feedback';
import { Footer } from '@/components/Footer';
import { spacing, fontSize, radius } from '@/styles/theme';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { contactApi } from '@/modules/api/contact';
import { formatDate } from '@/modules/format';
import type { MensajeContacto } from '@/modules/types';

export default function CuentaScreen() {
  const { usuario, initializing, logout } = useAuth();
  const [consultas, setConsultas] = useState<MensajeContacto[]>([]);
  const [cargandoConsultas, setCargandoConsultas] = useState(true);

  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  useEffect(() => {
    let active = true;
    async function cargar() {
      try {
        const res = await contactApi.listMine();
        if (active) setConsultas(res.data);
      } catch {
        // sin backend, mostramos vacío
      } finally {
        if (active) setCargandoConsultas(false);
      }
    }
    cargar();
    // Auto-refresh: las respuestas nuevas aparecen sin recargar.
    const timer = setInterval(cargar, 8000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  if (initializing) return <FullScreenLoading />;
  if (!usuario) return <Redirect href="/login" />;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.inner}>
        <Text style={styles.title}>Mi cuenta</Text>

        <View style={styles.card}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color={colors.primary} />
          </View>
          <View style={styles.info}>
            <Text style={styles.name}>{usuario.nombre}</Text>
            <Text style={styles.email}>{usuario.email}</Text>
            <Badge
              text={usuario.rol}
              color={usuario.rol === 'admin' ? colors.secondaryDark : colors.primaryDark}
              bg={usuario.rol === 'admin' ? colors.secondarySoft : colors.primarySoft}
            />
          </View>
        </View>

        {(usuario.rol === 'admin' || usuario.rol === 'editor') && (
          <Link href="/admin" asChild>
            <Button title="Ir al panel de administración" icon="settings-outline" />
          </Link>
        )}

        <Button title="Cerrar sesión" variant="outline" onPress={logout} icon="log-out-outline" />

        {/* Mis consultas */}
        <Text style={styles.sectionTitle}>Mis consultas</Text>
        {cargandoConsultas ? (
          <Loading mensaje="Cargando consultas…" />
        ) : consultas.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="chatbubbles-outline" size={28} color={colors.textMuted} />
            <Text style={styles.emptyText}>Todavía no hiciste consultas.</Text>
            <Link href="/contacto" asChild>
              <Button title="Hacer una consulta" variant="outline" icon="chatbubble-ellipses-outline" />
            </Link>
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
                <Text style={styles.consultaMensaje}>{c.mensaje}</Text>
                {c.respuesta ? (
                  <View style={styles.respuestaBox}>
                    <Text style={styles.respuestaLabel}>Respuesta de Little Chochi</Text>
                    <Text style={styles.respuestaTexto}>{c.respuesta}</Text>
                  </View>
                ) : null}
                <Text style={styles.consultaFecha}>{formatDate(c.creado_en)}</Text>
              </View>
            ))}
          </View>
        )}
      </View>

      <Footer />
    </ScrollView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { flexGrow: 1 },
  inner: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    gap: spacing.md,
  },
  title: { fontSize: fontSize.xxl, fontWeight: '800', color: colors.text },
  sectionTitle: { fontSize: fontSize.lg, fontWeight: '800', color: colors.text, marginTop: spacing.md },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: { flex: 1, gap: spacing.xs },
  name: { fontSize: fontSize.lg, fontWeight: '800', color: colors.text },
  email: { fontSize: fontSize.sm, color: colors.textMuted },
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
    gap: spacing.xs,
  },
  consultaHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
  consultaAsunto: { fontSize: fontSize.md, fontWeight: '700', color: colors.text, flex: 1 },
  consultaProducto: { fontSize: fontSize.xs, color: colors.textMuted },
  consultaMensaje: { fontSize: fontSize.sm, color: colors.text, lineHeight: 20 },
  consultaFecha: { fontSize: fontSize.xs, color: colors.textMuted },
  respuestaBox: {
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 4,
    marginTop: spacing.xs,
  },
  respuestaLabel: { fontSize: fontSize.xs, fontWeight: '700', color: colors.primaryDark },
  respuestaTexto: { fontSize: fontSize.sm, color: colors.text, lineHeight: 20 },
});
