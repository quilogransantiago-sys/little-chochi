import { useMemo, useState } from 'react';
import { ScrollView, Text, View, StyleSheet, Platform, KeyboardAvoidingView } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Logo } from '@/components/Logo';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/Feedback';
import { spacing, fontSize, radius } from '@/styles/theme';
import { useTheme } from '@/context/ThemeContext';
import { authApi } from '@/modules/api/auth';

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [paso, setPaso] = useState<'email' | 'reset' | 'exito'>('email');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [nota, setNota] = useState<string | null>(null);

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
      const res = await authApi.forgotPassword(email.trim());
      if (res.token) {
        setToken(res.token);
        setNota('Se generó un enlace de recuperación. En producción se enviaría por email; acá lo usamos directo para la demo.');
      } else {
        setNota(res.mensaje);
      }
      setPaso('reset');
    } catch (e: any) {
      setError(e?.message || 'No se pudo procesar la solicitud');
    } finally {
      setEnviando(false);
    }
  }

  async function cambiarPassword() {
    setError(null);
    if (!password || !confirm) {
      setError('Ingresá la nueva contraseña y su confirmación');
      return;
    }
    if (password !== confirm) {
      setError('Las contraseñas no coinciden');
      return;
    }
    setGuardando(true);
    try {
      await authApi.resetPassword(token, password, confirm);
      setPaso('exito');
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
            <Text style={styles.title}>Recuperar contraseña</Text>
          </View>

          {error ? <ErrorBanner mensaje={error} /> : null}

          {paso === 'email' ? (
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
          ) : null}

          {paso === 'reset' ? (
            <View style={styles.form}>
              {nota ? (
                <View style={styles.notaBox}>
                  <Ionicons name="information-circle-outline" size={18} color={colors.primary} />
                  <Text style={styles.notaText}>{nota}</Text>
                </View>
              ) : null}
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
              <Button title="Cambiar contraseña" onPress={cambiarPassword} loading={guardando} icon="key-outline" />
            </View>
          ) : null}

          {paso === 'exito' ? (
            <View style={styles.successCard}>
              <View style={styles.successIcon}>
                <Ionicons name="checkmark" size={30} color={colors.success} />
              </View>
              <Text style={styles.successTitle}>¡Contraseña actualizada!</Text>
              <Text style={styles.successText}>Ya podés iniciar sesión con tu nueva contraseña.</Text>
              <Button title="Ir a iniciar sesión" onPress={() => router.replace('/login')} icon="log-in-outline" />
            </View>
          ) : null}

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
  notaBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: colors.primarySoft,
    borderRadius: 10,
    padding: 12,
  },
  notaText: { color: colors.primaryDark, fontSize: fontSize.xs, flex: 1, lineHeight: 18 },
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
