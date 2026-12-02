import { useMemo, useState } from 'react';
import { ScrollView, Text, View, StyleSheet, Platform, KeyboardAvoidingView } from 'react-native';
import { useLocalSearchParams, useRouter, Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Logo } from '@/components/Logo';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/Feedback';
import { spacing, fontSize, radius } from '@/styles/theme';
import { useTheme } from '@/context/ThemeContext';
import { authApi } from '@/modules/api/auth';

export default function ResetPasswordScreen() {
  const { token } = useLocalSearchParams<{ token?: string }>();
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [exito, setExito] = useState(false);

  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  async function cambiar() {
    setError(null);
    if (!password || !confirm) {
      setError('Ingresá la nueva contraseña y su confirmación');
      return;
    }
    if (password !== confirm) {
      setError('Las contraseñas no coinciden');
      return;
    }
    if (!token) {
      setError('El enlace es inválido');
      return;
    }
    setGuardando(true);
    try {
      await authApi.resetPassword(token, password, confirm);
      setExito(true);
    } catch (e: any) {
      setError(e?.message || 'No se pudo cambiar la contraseña');
    } finally {
      setGuardando(false);
    }
  }

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <View style={styles.header}>
            <Logo size={56} />
            <Text style={styles.title}>Nueva contraseña</Text>
          </View>

          {error ? <ErrorBanner mensaje={error} /> : null}

          {exito ? (
            <View style={styles.successCard}>
              <View style={styles.successIcon}>
                <Ionicons name="checkmark" size={30} color={colors.success} />
              </View>
              <Text style={styles.successTitle}>¡Contraseña actualizada!</Text>
              <Text style={styles.successText}>Ya podés iniciar sesión con tu nueva contraseña.</Text>
              <Button title="Ir a iniciar sesión" onPress={() => router.replace('/login')} icon="log-in-outline" />
            </View>
          ) : (
            <View style={styles.form}>
              <Text style={styles.subtitle}>Elegí una nueva contraseña.</Text>
              <Input
                label="Nueva contraseña"
                value={password}
                onChangeText={setPassword}
                placeholder="Tu nueva contraseña"
                secureTextEntry
                autoComplete="new-password"
              />
              <Input
                label="Confirmar contraseña"
                value={confirm}
                onChangeText={setConfirm}
                placeholder="Repetí la contraseña"
                secureTextEntry
                autoComplete="new-password"
              />
              <Text style={styles.requisitos}>
                8+ caracteres, con mayúscula, minúscula, número y carácter especial.
              </Text>
              <Button title="Cambiar contraseña" onPress={cambiar} loading={guardando} icon="key-outline" />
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
  requisitos: { fontSize: fontSize.xs, color: colors.textMuted, textAlign: 'center' },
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
  successText: { fontSize: fontSize.sm, color: colors.textMuted, textAlign: 'center' },
  footer: { textAlign: 'center', color: colors.textMuted, fontSize: fontSize.sm },
  link: { color: colors.primaryDark, fontWeight: '700' },
});
