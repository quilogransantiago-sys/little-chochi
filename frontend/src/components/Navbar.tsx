import { useMemo, useState } from 'react';
import { Pressable, Text, View, StyleSheet, useWindowDimensions, Modal, ScrollView } from 'react-native';
import { Link, usePathname, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Logo } from './Logo';
import { Button } from './ui/Button';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useCart } from '@/context/CartContext';
import { spacing, fontSize, radius, type lightColors } from '@/styles/theme';

const NAV_LINKS = [
  { href: '/', label: 'Inicio' },
  { href: '/catalogo', label: 'Catálogo' },
  { href: '/contacto', label: 'Contacto' },
] as const;

function isActive(pathname: string, href: string) {
  if (href === '/') return pathname === '/';
  return pathname.startsWith(href);
}

export function Navbar() {
  const { usuario, logout, cuentas, cuentaActual, cambiarCuenta, removeCuenta } = useAuth();
  const { colors, mode, toggle } = useTheme();
  const { totalCantidad } = useCart();
  const pathname = usePathname();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [confirmarEliminar, setConfirmarEliminar] = useState<string | null>(null);
  const isMobile = width < 860;
  const styles = useMemo(() => createStyles(colors), [colors]);

  // El admin/editor no necesita el enlace de contacto (no se consulta a sí mismo).
  const esAdmin = usuario?.rol === 'admin' || usuario?.rol === 'editor';
  const links = esAdmin ? NAV_LINKS.filter((l) => l.href !== '/contacto') : NAV_LINKS;

  const close = () => setOpen(false);

  const themeToggle = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={mode === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
      onPress={toggle}
      style={styles.themeToggle}
    >
      <Ionicons name={mode === 'dark' ? 'sunny-outline' : 'moon-outline'} size={20} color={colors.text} />
    </Pressable>
  );

  const cartLink = (
    <Link href="/carrito" asChild onPress={close}>
      <Pressable accessibilityRole="button" accessibilityLabel="Mi carrito" style={styles.cartLink}>
        <Ionicons name="cart-outline" size={22} color={colors.text} />
        {totalCantidad > 0 ? (
          <View style={styles.cartBadge}>
            <Text style={styles.cartBadgeText}>{totalCantidad > 99 ? '99+' : totalCantidad}</Text>
          </View>
        ) : null}
      </Pressable>
    </Link>
  );

  const accountActions = usuario ? (
    <>
      <Link href="/cuenta" asChild onPress={close}>
        <Pressable style={styles.accountLink}>
          <Ionicons name="person-circle-outline" size={20} color={colors.primary} />
          <Text style={styles.accountText} numberOfLines={1}>
            {usuario.nombre}
          </Text>
        </Pressable>
      </Link>
      {(usuario.rol === 'admin' || usuario.rol === 'editor') && (
        <Link href="/admin" asChild onPress={close}>
          <Pressable style={styles.adminLink}>
            <Ionicons name="settings-outline" size={18} color={colors.textMuted} />
            <Text style={styles.adminText}>Panel</Text>
          </Pressable>
        </Link>
      )}
      <Pressable
        onPress={() => {
          close();
          setShowAccountModal(true);
        }}
        style={({ pressed }) => [styles.logoutLink, pressed && { opacity: 0.7 }]}
      >
        <Ionicons name="swap-horizontal-outline" size={18} color={colors.textMuted} />
        <Text style={styles.logoutText}>Cuenta</Text>
      </Pressable>
    </>
  ) : (
    <>
      <Link href="/login" asChild onPress={close}>
        <Pressable style={styles.loginLink}>
          <Text style={styles.loginText}>Iniciar sesión</Text>
        </Pressable>
      </Link>
      <Link href="/registro" asChild onPress={close}>
        <Pressable style={styles.signupLink}>
          <Text style={styles.signupText}>Crear cuenta</Text>
        </Pressable>
      </Link>
    </>
  );

  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <View style={styles.inner}>
        <Link href="/" asChild onPress={close}>
          <Pressable accessibilityRole="link" style={styles.brand}>
            <Logo size={42} />
            <Text style={styles.wordmark}>Little Chochi</Text>
          </Pressable>
        </Link>

        {isMobile ? (
          <View style={styles.mobileRight}>
            {cartLink}
            {themeToggle}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Abrir menú"
              onPress={() => setOpen((v) => !v)}
              style={styles.hamburger}
            >
              <Ionicons name={open ? 'close' : 'menu'} size={26} color={colors.text} />
            </Pressable>
          </View>
        ) : (
          <>
            <View style={styles.navLinks}>
              {links.map((link) => (
                <Link key={link.href} href={link.href} asChild>
                  <Pressable style={styles.navItem}>
                    <Text
                      style={[
                        styles.navText,
                        isActive(pathname, link.href) && styles.navTextActive,
                      ]}
                    >
                      {link.label}
                    </Text>
                  </Pressable>
                </Link>
              ))}
            </View>
            <View style={styles.account}>
              {cartLink}
              {themeToggle}
              {accountActions}
            </View>
          </>
        )}
      </View>

      {isMobile && open ? (
        <View style={styles.mobileMenu}>
          {links.map((link) => (
            <Link key={link.href} href={link.href} asChild onPress={close}>
              <Pressable style={styles.mobileItem}>
                <Text
                  style={[
                    styles.mobileText,
                    isActive(pathname, link.href) && styles.navTextActive,
                  ]}
                >
                  {link.label}
                </Text>
              </Pressable>
            </Link>
          ))}
          <View style={styles.mobileDivider} />
          <View style={styles.mobileAccount}>{accountActions}</View>
        </View>
      ) : null}

      {/* Modal: cuentas (cambiar / cerrar sesión) */}
      <Modal visible={showAccountModal} transparent animationType="fade" onRequestClose={() => setShowAccountModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Cuentas</Text>
              <Pressable
                onPress={() => setShowAccountModal(false)}
                accessibilityRole="button"
                accessibilityLabel="Cerrar"
                style={styles.modalClose}
              >
                <Ionicons name="close" size={24} color={colors.textMuted} />
              </Pressable>
            </View>

            <ScrollView style={styles.accountsList} contentContainerStyle={styles.accountsListContent} showsVerticalScrollIndicator>
              {cuentas.map((c) => (
                <View
                  key={c.email}
                  style={[styles.accountRow, c.email === cuentaActual && styles.accountRowActive]}
                >
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => {
                      cambiarCuenta(c.email);
                      setShowAccountModal(false);
                    }}
                    style={styles.accountRowMain}
                  >
                    <Ionicons name="person-circle-outline" size={28} color={colors.primary} />
                    <View style={styles.accountRowInfo}>
                      <Text style={styles.accountRowName} numberOfLines={1}>
                        {c.nombre}
                      </Text>
                      <Text style={styles.accountRowEmail} numberOfLines={1}>
                        {c.email}
                      </Text>
                    </View>
                    {c.email === cuentaActual ? (
                      <Ionicons name="checkmark-circle" size={22} color={colors.primary} />
                    ) : null}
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
            </ScrollView>

            <Button
              title="Agregar cuenta"
              variant="outline"
              icon="add"
              onPress={() => {
                setShowAccountModal(false);
                router.push('/login');
              }}
            />
            <Button
              title="Cerrar sesión"
              variant="danger"
              icon="log-out-outline"
              onPress={async () => {
                setShowAccountModal(false);
                await logout();
              }}
            />
          </View>
        </View>
      </Modal>

      {/* Confirmación para eliminar una cuenta de la lista */}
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
    </View>
  );
}

const createStyles = (colors: typeof lightColors) =>
  StyleSheet.create({
    header: {
      backgroundColor: colors.surface,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
      zIndex: 50,
    },
    inner: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.sm,
      maxWidth: 1160,
      width: '100%',
      alignSelf: 'center',
    },
    brand: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
    },
    wordmark: {
      fontSize: fontSize.lg,
      fontWeight: '800',
      color: colors.text,
      letterSpacing: -0.3,
    },
    navLinks: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    navItem: {
      paddingHorizontal: 14,
      paddingVertical: 10,
      borderRadius: radius.pill,
    },
    navText: {
      fontSize: fontSize.md,
      fontWeight: '600',
      color: colors.textMuted,
    },
    navTextActive: {
      color: colors.primaryDark,
      fontWeight: '700',
    },
    account: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    accountLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 8,
    },
    accountText: {
      color: colors.text,
      fontWeight: '600',
      fontSize: fontSize.sm,
      maxWidth: 120,
    },
    adminLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 8,
    },
    adminText: {
      color: colors.textMuted,
      fontWeight: '600',
      fontSize: fontSize.sm,
    },
    logoutLink: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingHorizontal: 10,
      paddingVertical: 8,
    },
    logoutText: {
      color: colors.danger,
      fontWeight: '600',
      fontSize: fontSize.sm,
    },
    loginLink: {
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.primary,
    },
    loginText: {
      color: colors.primary,
      fontWeight: '700',
      fontSize: fontSize.sm,
    },
    signupLink: {
      paddingHorizontal: 14,
      paddingVertical: 9,
      borderRadius: radius.pill,
      backgroundColor: colors.primary,
    },
    signupText: {
      color: colors.textOnPrimary,
      fontWeight: '700',
      fontSize: fontSize.sm,
    },
    themeToggle: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
    },
    cartLink: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.background,
      position: 'relative',
    },
    cartBadge: {
      position: 'absolute',
      top: -4,
      right: -4,
      minWidth: 18,
      height: 18,
      borderRadius: 9,
      backgroundColor: colors.secondary,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 4,
    },
    cartBadgeText: {
      color: colors.textOnPrimary,
      fontSize: 10,
      fontWeight: '800',
    },
    mobileRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    hamburger: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    mobileMenu: {
      borderTopWidth: 1,
      borderTopColor: colors.border,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      gap: 2,
    },
    mobileItem: {
      paddingVertical: 12,
    },
    mobileText: {
      fontSize: fontSize.md,
      fontWeight: '600',
      color: colors.text,
    },
    mobileDivider: {
      height: 1,
      backgroundColor: colors.border,
      marginVertical: spacing.sm,
    },
    mobileAccount: {
      gap: spacing.sm,
      paddingBottom: spacing.sm,
    },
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
      maxHeight: '85%',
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
    accountsList: { maxHeight: 320 },
    accountsListContent: { gap: spacing.xs },
    accountRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      padding: spacing.sm,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: colors.border,
    },
    accountRowActive: {
      backgroundColor: colors.primarySoft,
      borderColor: colors.primary,
    },
    accountRowMain: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, flex: 1 },
    accountDeleteBtn: { padding: 6 },
    accountRowInfo: { flex: 1, gap: 2 },
    accountRowName: { fontSize: fontSize.sm, fontWeight: '700', color: colors.text },
    accountRowEmail: { fontSize: fontSize.xs, color: colors.textMuted },
  });
