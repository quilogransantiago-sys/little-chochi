import { useMemo, useState } from 'react';
import { ScrollView, Text, View, StyleSheet, Platform, KeyboardAvoidingView } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Logo } from '@/components/Logo';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/Feedback';
import { spacing, fontSize, radius } from '@/styles/theme';
import { useTheme } from '@/context/ThemeContext';
import { authApi } from '@/modules/api/auth';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [enviado, setEnviado] = useState(false);

  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  async function pedirEnlace() {
    setError(null);
    if (!email.trim()) {
      setError('Ingresá tu email');
      return;
    }
    setEnviando(true);
    try {
      await authApi.forgotPassword(email.trim());
      setEnviado(true);
    } catch (e: any) {
      setError(e?.message || 'No se pudo procesar la solicitud');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={styles.header}>
            <Logo size={56} />
            <Text style={styles.title}>Recuperar contraseña</Text>
          </View>

          {error ? <ErrorBanner mensaje={error} /> : null}

          {enviado ? (
            <View style={styles.successCard}>
              <View style={styles.successIcon}>
                <Ionicons name="mail-unread-outline" size={30} color={colors.success} />
              </View>
              <Text style={styles.successTitle}>¡Revisá tu correo!</Text>
              <Text style={styles.successText}>
                Te enviamos un email con el enlace para restablecer tu contraseña. Revisá también la
                carpeta de spam.
              </Text>
              <Button title="Entendido" variant="outline" onPress={() => setEnviado(false)} />
            </View>
          ) : (
            <View style={styles.form}>
              <Text style={styles.subtitle}>
                Ingresá tu email y te mandamos un enlace para crear una nueva contraseña.
              </Text>
              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="tucorreo@ejemplo.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
              />
              <Button title="Enviar enlace" onPress={pedirEnlace} loading={enviando} icon="mail-outline" />
            </View>
          )}

          <Text style={styles.footer}>
            ¿Recordaste tu contraseña?{' '}
            <Link href="/login" style={styles.link}>
              Iniciar sesión
            </Link>
          </Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const createStyles = (colors: any) => StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  container: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  card: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    gap: spacing.md,
  },
  header: { alignItems: 'center', gap: spacing.sm },
  title: { fontSize: fontSize.xl, fontWeight: '800', color: colors.text, textAlign: 'center' },
  subtitle: { fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
  form: { gap: spacing.md },
  successCard: { alignItems: 'center', gap: spacing.sm },
  successIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.successSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: { fontSize: fontSize.lg, fontWeight: '800', color: colors.text, textAlign: 'center' },
  successText: { fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center', lineHeight: 20 },
  footer: { textAlign: 'center', color: colors.textMuted, fontSize: fontSize.sm },
  link: { color: colors.primaryDark, fontWeight: '700' },
});
