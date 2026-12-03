import { useCallback, useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View, Pressable, StyleSheet, Platform, KeyboardAvoidingView, Modal } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as AuthSession from 'expo-auth-session';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { Logo } from '@/components/Logo';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ErrorBanner } from '@/components/ui/Feedback';
import { spacing, fontSize, radius } from '@/styles/theme';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';

const GOOGLE_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID ||
  '250339489687-t33a161ksqmr58h9303h0ue234mn802n.apps.googleusercontent.com';

const googleDiscovery = {
  authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
};

export default function LoginScreen() {
  const router = useRouter();
  const { login, socialLogin, cuentas, cambiarCuenta, removeCuenta } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [cargando, setCargando] = useState(false);
  const [cargandoGoogle, setCargandoGoogle] = useState(false);
  const [confirmarEliminar, setConfirmarEliminar] = useState<string | null>(null);

  // Google en web: expo-auth-session (flujo implícito → access_token)
  const [, googleResponse, googlePromptAsync] = AuthSession.useAuthRequest(
    {
      clientId: GOOGLE_CLIENT_ID ?? '',
      scopes: ['openid', 'profile', 'email'],
      responseType: AuthSession.ResponseType.Token,
      redirectUri: AuthSession.makeRedirectUri(),
      usePKCE: false,
      extraParams: { prompt: 'select_account' },
    },
    googleDiscovery,
  );

  // Google nativo: configuramos el SDK una sola vez.
  useEffect(() => {
    if (Platform.OS !== 'web' && GOOGLE_CLIENT_ID) {
      GoogleSignin.configure({ webClientId: GOOGLE_CLIENT_ID });
    }
  }, []);

  const completarSocial = useCallback(
    async (token: string) => {
      setError(null);
      setInfo(null);
      try {
        await socialLogin(token);
        router.replace('/');
      } catch (e: any) {
        setError(e?.message || 'No se pudo iniciar sesión con Google');
      }
    },
    [socialLogin, router],
  );

  // Web: manejar la respuesta de expo-auth-session.
  useEffect(() => {
    if (googleResponse?.type === 'success' || googleResponse?.type === 'error') {
      (async () => {
        if (googleResponse.type === 'success') {
          const token = googleResponse.params?.access_token;
          if (token) await completarSocial(token);
          else setError('Google no devolvió un token válido');
        } else {
          setError('No se pudo completar el inicio de sesión con Google');
        }
      })();
    }
  }, [googleResponse, completarSocial]);

  async function handleLogin() {
    setError(null);
    setInfo(null);
    if (!email.trim() || !password) {
      setError('Ingresá tu email y contraseña');
      return;
    }
    setCargando(true);
    try {
      await login(email.trim(), password);
      router.replace('/');
    } catch (e: any) {
      setError(e?.message || 'No se pudo iniciar sesión');
    } finally {
      setCargando(false);
    }
  }

  async function handleGoogle() {
    setError(null);
    setInfo(null);
    if (!GOOGLE_CLIENT_ID) {
      setInfo('Falta configurar EXPO_PUBLIC_GOOGLE_CLIENT_ID');
      return;
    }

    if (Platform.OS === 'web') {
      googlePromptAsync().catch(() => setError('No se pudo abrir la ventana de Google'));
      return;
    }

    // Nativo (Android/iOS): SDK de Google Sign-In.
    setCargandoGoogle(true);
    try {
      await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
      const res = await GoogleSignin.signIn();
      if (res.type === 'success' && res.data.idToken) {
        await completarSocial(res.data.idToken);
      }
    } catch (e: any) {
      setError(e?.message || 'No se pudo iniciar sesión con Google');
    } finally {
      setCargandoGoogle(false);
    }
  }

  async function handleCambiar(email: string) {
    setError(null);
    setInfo(null);
    try {
      await cambiarCuenta(email);
      router.replace('/');
    } catch (e: any) {
      setError(e?.message || 'No se pudo cambiar de cuenta');
    }
  }

  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
        <View style={styles.header}>
          <Logo size={64} />
          <Text style={styles.title}>Iniciar sesión</Text>
          <Text style={styles.subtitle}>Bienvenido de nuevo a Little Chochi</Text>
        </View>

        {cuentas.length > 0 ? (
          <View style={styles.accountsBox}>
            <Text style={styles.accountsLabel}>Continuar como</Text>
            {cuentas.map((c) => (
              <View key={c.email} style={styles.accountRow}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => handleCambiar(c.email)}
                  style={styles.accountRowMain}
                >
                  <Ionicons name="person-circle-outline" size={26} color={colors.primary} />
                  <View style={styles.accountInfo}>
                    <Text style={styles.accountName} numberOfLines={1}>
                      {c.nombre}
                    </Text>
                    <Text style={styles.accountEmail} numberOfLines={1}>
                      {c.email}
                    </Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Eliminar cuenta ${c.email}`}
                  onPress={() => setConfirmarEliminar(c.email)}
                  style={styles.accountDeleteBtn}
                >
                  <Ionicons name="trash-outline" size={18} color={colors.danger} />
                </Pressable>
              </View>
            ))}
          </View>
        ) : null}

        {error ? <ErrorBanner mensaje={error} /> : null}
        {info ? (
          <View style={styles.infoBanner}>
            <Ionicons name="information-circle-outline" size={20} color={colors.primary} />
            <Text style={styles.infoText}>{info}</Text>
          </View>
        ) : null}

        <View style={styles.form}>
          <Input
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="tucorreo@ejemplo.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoComplete="email"
          />
          <Input
            label="Contraseña"
            value={password}
            onChangeText={setPassword}
            placeholder="Tu contraseña"
            secureTextEntry
            autoComplete="current-password"
          />
          <Link href="/forgot-password" style={styles.forgotLink}>
            ¿Olvidaste tu contraseña?
          </Link>
          <Button title="Ingresar" onPress={handleLogin} loading={cargando} icon="log-in-outline" />
        </View>

        <View style={styles.dividerRow}>
          <View style={styles.divider} />
          <Text style={styles.dividerText}>o continuá con</Text>
          <View style={styles.divider} />
        </View>

        <View style={styles.socialRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Iniciar sesión con Google"
            onPress={handleGoogle}
            disabled={cargandoGoogle}
            style={styles.socialButton}
          >
            <Ionicons name="logo-google" size={22} color={colors.text} />
          </Pressable>
        </View>

        <Text style={styles.footer}>
          ¿No tenés cuenta?{' '}
          <Link href="/registro" style={styles.link}>
            Registrate
          </Link>
        </Text>
      </View>
      </ScrollView>

      <Modal visible={confirmarEliminar !== null} transparent animationType="fade" onRequestClose={() => setConfirmarEliminar(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>¿Eliminar cuenta?</Text>
              <Pressable
                onPress={() => setConfirmarEliminar(null)}
                accessibilityRole="button"
                accessibilityLabel="Cerrar"
                style={styles.modalClose}
              >
                <Ionicons name="close" size={24} color={colors.textMuted} />
              </Pressable>
            </View>
            <Text style={styles.modalText}>
              Se va a quitar esta cuenta de la lista de cuentas guardadas en este dispositivo. No se
              cierra tu sesión actual.
            </Text>
            <View style={styles.modalActions}>
              <Button
                title="Eliminar"
                variant="danger"
                icon="trash-outline"
                onPress={async () => {
                  if (confirmarEliminar) await removeCuenta(confirmarEliminar);
                  setConfirmarEliminar(null);
                }}
              />
              <Button title="Cancelar" variant="ghost" onPress={() => setConfirmarEliminar(null)} />
            </View>
          </View>
        </View>
      </Modal>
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
  title: { fontSize: fontSize.xl, fontWeight: '800', color: colors.text },
  subtitle: { fontSize: fontSize.sm, color: colors.textMuted },
  accountsBox: { gap: spacing.xs, marginBottom: spacing.xs },
  accountsLabel: { fontSize: fontSize.xs, fontWeight: '700', color: colors.textMuted, marginBottom: 2 },
  accountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  accountInfo: { flex: 1, gap: 2 },
  accountName: { fontSize: fontSize.sm, fontWeight: '700', color: colors.text },
  accountEmail: { fontSize: fontSize.xs, color: colors.textMuted },
  accountRowMain: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1 },
  accountDeleteBtn: { padding: 6 },
  modalOverlay: {
    flex: 1,
    backgroundColor: colors.overlay,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
  },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  modalTitle: { fontSize: fontSize.lg, fontWeight: '800', color: colors.text },
  modalClose: { padding: 4 },
  modalText: { fontSize: fontSize.sm, color: colors.textMuted, lineHeight: 20 },
  modalActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  form: { gap: spacing.md },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    backgroundColor: colors.primarySoft,
    borderRadius: 10,
    padding: 12,
  },
  infoText: { color: colors.primaryDark, fontSize: fontSize.xs, flex: 1, lineHeight: 18 },
  dividerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  divider: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: { color: colors.textMuted, fontSize: fontSize.xs },
  socialRow: { flexDirection: 'row', justifyContent: 'center', gap: spacing.md },
  socialButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  footer: { textAlign: 'center', color: colors.textMuted, fontSize: fontSize.sm },
  link: { color: colors.primaryDark, fontWeight: '700' },
  forgotLink: { color: colors.primaryDark, fontWeight: '600', fontSize: fontSize.xs, textAlign: 'right' },
});
