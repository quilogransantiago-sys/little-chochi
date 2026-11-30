import { useMemo, useState } from 'react';
import { ScrollView, Text, View, StyleSheet, Linking, Pressable } from 'react-native';
import { useLocalSearchParams, Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/Feedback';
import { Footer } from '@/components/Footer';
import { spacing, fontSize, radius } from '@/styles/theme';
import { useTheme } from '@/context/ThemeContext';
import { useAuth } from '@/context/AuthContext';
import { contactApi } from '@/modules/api/contact';

const WHATSAPP = process.env.EXPO_PUBLIC_WHATSAPP_NUMBER;

export default function ContactoScreen() {
  const { producto } = useLocalSearchParams<{ producto?: string }>();
  const { usuario } = useAuth();
  const [asunto, setAsunto] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [errors, setErrors] = useState<{ asunto?: string; mensaje?: string }>({});
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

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

        {enviado ? (
          <View style={styles.successCard}>
            <View style={styles.successIcon}>
              <Ionicons name="checkmark" size={30} color={colors.success} />
            </View>
            <Text style={styles.successTitle}>¡Consulta enviada!</Text>
            <Text style={styles.successText}>
              Gracias por escribirnos. Vas a poder ver la respuesta en tu cuenta.
            </Text>
            <Button title="Enviar otra consulta" variant="outline" onPress={() => setEnviado(false)} />
          </View>
        ) : (
          <View style={styles.form}>
            {error ? <ErrorBanner mensaje={error} /> : null}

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
