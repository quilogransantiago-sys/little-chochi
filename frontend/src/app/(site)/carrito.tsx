import { useMemo, useState } from 'react';
import { ScrollView, Text, View, Pressable, StyleSheet, Modal } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button } from '@/components/ui/Button';
import { EmptyState, ErrorBanner } from '@/components/ui/Feedback';
import { ProductImage } from '@/components/ProductImage';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { ordersApi } from '@/modules/api/orders';
import { formatPrice } from '@/modules/format';
import { spacing, fontSize, radius, maxContentWidth } from '@/styles/theme';

export default function CarritoScreen() {
  const { items, totalCantidad, totalPrecio, setCantidad, remove, clear } = useCart();
  const { usuario } = useAuth();
  const router = useRouter();
  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [confirmando, setConfirmando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pedido, setPedido] = useState<{ id: number; total: number } | null>(null);
  const [confirmar, setConfirmar] = useState<{ tipo: 'vaciar' } | { tipo: 'item'; id: number; nombre: string } | null>(null);

  async function confirmarCompra() {
    if (!usuario) {
      router.replace('/login');
      return;
    }
    setError(null);
    setConfirmando(true);
    try {
      const res = await ordersApi.create(
        items.map((i) => ({ producto_id: i.producto.id, cantidad: i.cantidad })),
      );
      clear();
      setPedido({ id: res.data.id, total: res.data.total });
    } catch (e: any) {
      setError(e?.message || 'No se pudo confirmar la compra');
    } finally {
      setConfirmando(false);
    }
  }

  if (pedido) {
    return (
      <ScrollView style={styles.screen} contentContainerStyle={styles.successWrap}>
        <View style={styles.successIcon}>
          <Ionicons name="checkmark-circle-outline" size={64} color={colors.success} />
        </View>
        <Text style={styles.successTitle}>¡Gracias por tu compra!</Text>
        <Text style={styles.successText}>
          Tu pedido #{pedido.id} por {formatPrice(pedido.total)} fue confirmado.
        </Text>
        <Link href="/catalogo" asChild>
          <Button title="Seguir comprando" icon="grid-outline" />
        </Link>
      </ScrollView>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <View style={styles.inner}>
        <View style={styles.header}>
          <Text style={styles.title}>Mi carrito</Text>
          <Link href="/catalogo" asChild>
            <Button title="Seguir comprando" variant="ghost" icon="arrow-back" />
          </Link>
        </View>

        {error ? <ErrorBanner mensaje={error} /> : null}

        {items.length === 0 ? (
          <EmptyState
            title="Tu carrito está vacío"
            mensaje="Agregá productos desde el catálogo para comprarlos."
            icon="cart-outline"
          />
        ) : (
          <>
            <View style={styles.list}>
              {items.map((item) => (
                <View key={item.producto.id} style={styles.item}>
                  <ProductImage url={item.producto.imagen_url} style={styles.thumb} iconSize={22} />
                  <View style={styles.itemInfo}>
                    <Text style={styles.itemName} numberOfLines={2}>
                      {item.producto.nombre}
                    </Text>
                    <Text style={styles.itemPrice}>{formatPrice(item.producto.precio)}</Text>
                  </View>
                  <View style={styles.qtyRow}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Quitar uno"
                      onPress={() => setCantidad(item.producto.id, item.cantidad - 1)}
                      style={styles.qtyBtn}
                    >
                      <Ionicons name="remove" size={18} color={colors.text} />
                    </Pressable>
                    <Text style={styles.qtyText}>{item.cantidad}</Text>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Agregar uno"
                      onPress={() => setCantidad(item.producto.id, item.cantidad + 1)}
                      style={styles.qtyBtn}
                    >
                      <Ionicons name="add" size={18} color={colors.text} />
                    </Pressable>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel="Eliminar"
                    onPress={() => setConfirmar({ tipo: 'item', id: item.producto.id, nombre: item.producto.nombre })}
                    style={styles.removeBtn}
                  >
                    <Ionicons name="trash-outline" size={20} color={colors.danger} />
                  </Pressable>
                </View>
              ))}
            </View>

            <View style={styles.summary}>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Productos</Text>
                <Text style={styles.summaryValue}>{totalCantidad}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryTotalLabel}>Total</Text>
                <Text style={styles.summaryTotal}>{formatPrice(totalPrecio)}</Text>
              </View>
              <Button
                title="Confirmar compra"
                icon="bag-check-outline"
                loading={confirmando}
                onPress={confirmarCompra}
              />
              <Button
                title="Vaciar carrito"
                variant="danger"
                icon="trash-outline"
                onPress={() => setConfirmar({ tipo: 'vaciar' })}
              />
              {!usuario ? (
                <Text style={styles.loginHint}>
                  Vas a necesitar iniciar sesión para confirmar la compra.
                </Text>
              ) : null}
            </View>
          </>
        )}
      </View>

      {/* Confirmación de eliminación */}
      <Modal visible={confirmar !== null} transparent animationType="fade" onRequestClose={() => setConfirmar(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>¿Estás seguro?</Text>
              <Pressable onPress={() => setConfirmar(null)} accessibilityRole="button" accessibilityLabel="Cerrar" style={styles.modalClose}>
                <Ionicons name="close" size={24} color={colors.textMuted} />
              </Pressable>
            </View>
            <Text style={styles.modalText}>
              {confirmar?.tipo === 'vaciar'
                ? 'Se van a eliminar todos los productos del carrito.'
                : `Se va a eliminar "${confirmar?.nombre}" del carrito.`}
            </Text>
            <View style={styles.modalActions}>
              <Button
                title={confirmar?.tipo === 'vaciar' ? 'Vaciar carrito' : 'Eliminar'}
                variant="danger"
                icon="trash-outline"
                onPress={() => {
                  if (confirmar?.tipo === 'vaciar') clear();
                  else if (confirmar) remove(confirmar.id);
                  setConfirmar(null);
                }}
              />
              <Button title="Cancelar" variant="ghost" onPress={() => setConfirmar(null)} />
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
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
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.xl,
      gap: spacing.lg,
    },
    title: { fontSize: fontSize.xxl, fontWeight: '800', color: colors.text },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.sm },
    list: { gap: spacing.sm },
    item: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
    },
    thumb: { width: 64, height: 64, borderRadius: radius.md },
    itemInfo: { flex: 1, gap: 2 },
    itemName: { fontSize: fontSize.sm, fontWeight: '600', color: colors.text },
    itemPrice: { fontSize: fontSize.sm, color: colors.primaryDark, fontWeight: '700' },
    qtyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    qtyBtn: {
      width: 32,
      height: 32,
      borderRadius: 16,
      borderWidth: 1,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: colors.background,
    },
    qtyText: { fontSize: fontSize.md, fontWeight: '700', color: colors.text, minWidth: 20, textAlign: 'center' },
    removeBtn: { padding: 6 },
    summary: {
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
      gap: spacing.md,
    },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    summaryLabel: { fontSize: fontSize.md, color: colors.textMuted },
    summaryValue: { fontSize: fontSize.md, fontWeight: '700', color: colors.text },
    summaryTotalLabel: { fontSize: fontSize.lg, fontWeight: '700', color: colors.text },
    summaryTotal: { fontSize: fontSize.xl, fontWeight: '800', color: colors.primaryDark },
    loginHint: { fontSize: fontSize.xs, color: colors.textMuted, textAlign: 'center' },
    successWrap: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
    successIcon: { marginBottom: spacing.sm },
    successTitle: { fontSize: fontSize.xl, fontWeight: '800', color: colors.text },
    successText: { fontSize: fontSize.md, color: colors.textMuted, textAlign: 'center' },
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
  });
