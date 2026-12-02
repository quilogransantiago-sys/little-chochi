import { useEffect, useMemo, useState } from 'react';
import { ScrollView, Text, View, Pressable, StyleSheet, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Loading, EmptyState, ErrorBanner } from '@/components/ui/Feedback';
import { spacing, fontSize, radius, maxContentWidth } from '@/styles/theme';
import { useTheme } from '@/context/ThemeContext';
import { ordersApi } from '@/modules/api/orders';
import { formatPrice, formatDate } from '@/modules/format';
import type { Pedido } from '@/modules/types';

export default function AdminPedidos() {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [detalle, setDetalle] = useState<Pedido | null>(null);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('todos');

  const { colors } = useTheme();
  const styles = useMemo(() => createStyles(colors), [colors]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return pedidos.filter((p) => {
      const coincide =
        !q ||
        String(p.id).includes(q) ||
        (p.usuario || '').toLowerCase().includes(q) ||
        (p.usuario_email || '').toLowerCase().includes(q);
      const estadoOk = filtroEstado === 'todos' || p.estado === filtroEstado;
      return coincide && estadoOk;
    });
  }, [pedidos, busqueda, filtroEstado]);

  const totalRecaudado = useMemo(
    () => pedidos.reduce((s, p) => s + Number(p.total || 0), 0),
    [pedidos],
  );

  const estados = useMemo(() => ['todos', ...Array.from(new Set(pedidos.map((p) => p.estado)))], [pedidos]);

  useEffect(() => {
    let active = true;
    async function cargar() {
      try {
        const res = await ordersApi.list();
        if (active) {
          setPedidos(res.data);
          setError(null);
        }
      } catch (e: any) {
        if (active) setError(e?.message || 'No se pudieron cargar los pedidos');
      } finally {
        if (active) setCargando(false);
      }
    }
    cargar();
    // Auto-refresh: los pedidos nuevos aparecen sin recargar la página.
    const timer = setInterval(cargar, 8000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  async function abrirDetalle(id: number) {
    setCargandoDetalle(true);
    setError(null);
    try {
      const res = await ordersApi.get(id);
      setDetalle(res.data);
    } catch (e: any) {
      setError(e?.message || 'No se pudo cargar el detalle del pedido');
    } finally {
      setCargandoDetalle(false);
    }
  }

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.inner}>
          <View style={styles.header}>
            <Text style={styles.title}>Pedidos</Text>
          </View>

          {!cargando && pedidos.length > 0 ? (
            <View style={styles.summary}>
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>{pedidos.length}</Text>
                <Text style={styles.summaryLabel}>Pedidos</Text>
              </View>
              <View style={styles.summaryDivider} />
              <View style={styles.summaryItem}>
                <Text style={styles.summaryValue}>{formatPrice(totalRecaudado)}</Text>
                <Text style={styles.summaryLabel}>Recaudado</Text>
              </View>
            </View>
          ) : null}

          {error ? <ErrorBanner mensaje={error} /> : null}

          {cargando ? (
            <Loading />
          ) : pedidos.length === 0 ? (
            <EmptyState title="No hay pedidos" mensaje="Cuando haya compras, las vas a ver acá." icon="bag-handle-outline" />
          ) : (
            <>
              <Input
                value={busqueda}
                onChangeText={setBusqueda}
                placeholder="Buscar por #pedido o cliente…"
                containerStyle={styles.searchInput}
              />

              {estados.length > 1 ? (
                <View style={styles.filters}>
                  {estados.map((e) => (
                    <Pressable
                      key={e}
                      accessibilityRole="button"
                      onPress={() => setFiltroEstado(e)}
                      style={[styles.filterChip, filtroEstado === e && styles.filterChipActive]}
                    >
                      <Text style={[styles.filterText, filtroEstado === e && styles.filterTextActive]}>
                        {e === 'todos' ? 'Todos' : e}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ) : null}

              {filtrados.length === 0 ? (
                <EmptyState title="Sin resultados" mensaje="Ningún pedido coincide con tu búsqueda." icon="search-outline" />
              ) : (
                <View style={styles.list}>
                  {filtrados.map((p) => (
                    <Pressable
                      key={p.id}
                      accessibilityRole="button"
                      onPress={() => abrirDetalle(p.id)}
                      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
                    >
                      <View style={styles.rowIcon}>
                        <Ionicons name="bag-outline" size={22} color={colors.primary} />
                      </View>
                      <View style={styles.rowInfo}>
                        <Text style={styles.rowTitle}>Pedido #{p.id}</Text>
                        <Text style={styles.rowMeta}>
                          {p.usuario} · {p.cant_items} producto(s) · {formatDate(p.creado_en)}
                        </Text>
                      </View>
                      <View style={styles.rowRight}>
                        <Text style={styles.rowTotal}>{formatPrice(p.total)}</Text>
                        <Badge text={p.estado} color={colors.success} bg={colors.successSoft} />
                      </View>
                    </Pressable>
                  ))}
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>

      <Modal visible={detalle !== null} transparent animationType="fade" onRequestClose={() => setDetalle(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Detalle del pedido</Text>
              <Pressable onPress={() => setDetalle(null)} accessibilityRole="button" accessibilityLabel="Cerrar" style={styles.closeBtn}>
                <Ionicons name="close" size={24} color={colors.textMuted} />
              </Pressable>
            </View>

            {cargandoDetalle ? (
              <Loading mensaje="Cargando detalle…" />
            ) : detalle ? (
              <ScrollView style={styles.modalScroll}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Pedido</Text>
                  <Text style={styles.detailValue}>#{detalle.id}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Cliente</Text>
                  <Text style={styles.detailValue}>{detalle.usuario} ({detalle.usuario_email})</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Fecha</Text>
                  <Text style={styles.detailValue}>{formatDate(detalle.creado_en)}</Text>
                </View>

                <Text style={styles.itemsTitle}>Productos</Text>
                {detalle.items?.map((it) => (
                  <View key={it.id} style={styles.itemRow}>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {it.producto}
                    </Text>
                    <Text style={styles.itemQty}>{it.cantidad} × {formatPrice(it.precio_unitario)}</Text>
                  </View>
                ))}

                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Total</Text>
                  <Text style={styles.detailTotal}>{formatPrice(detalle.total)}</Text>
                </View>
              </ScrollView>
            ) : null}
          </View>
        </View>
      </Modal>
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
    summary: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.lg,
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.lg,
    },
    summaryItem: { gap: 2 },
    summaryValue: { fontSize: fontSize.xl, fontWeight: '800', color: colors.primaryDark },
    summaryLabel: { fontSize: fontSize.xs, color: colors.textMuted },
    summaryDivider: { width: 1, alignSelf: 'stretch', backgroundColor: colors.border },
    searchInput: { marginBottom: 0 },
    filters: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
    filterChip: {
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: radius.pill,
      borderWidth: 1,
      borderColor: colors.border,
      backgroundColor: colors.surface,
      textTransform: 'capitalize',
    },
    filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
    filterText: { color: colors.textMuted, fontWeight: '600', fontSize: fontSize.sm },
    filterTextActive: { color: colors.textOnPrimary },
    list: { gap: spacing.sm },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      borderWidth: 1,
      borderColor: colors.border,
      padding: spacing.md,
    },
    pressed: { opacity: 0.85 },
    rowIcon: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.primarySoft,
      alignItems: 'center',
      justifyContent: 'center',
    },
    rowInfo: { flex: 1, gap: 2 },
    rowTitle: { fontSize: fontSize.md, fontWeight: '700', color: colors.text },
    rowMeta: { fontSize: fontSize.xs, color: colors.textMuted },
    rowRight: { alignItems: 'flex-end', gap: spacing.xs },
    rowTotal: { fontSize: fontSize.md, fontWeight: '800', color: colors.primaryDark },
    modalOverlay: {
      flex: 1,
      backgroundColor: colors.overlay,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.lg,
    },
    modalCard: {
      width: '100%',
      maxWidth: 480,
      maxHeight: '85%',
      backgroundColor: colors.surface,
      borderRadius: radius.lg,
      padding: spacing.lg,
      gap: spacing.md,
    },
    modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    modalTitle: { fontSize: fontSize.lg, fontWeight: '800', color: colors.text },
    closeBtn: { padding: 4 },
    modalScroll: { flexGrow: 0, gap: spacing.sm },
    detailRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md, paddingVertical: 4 },
    detailLabel: { color: colors.textMuted, fontSize: fontSize.sm },
    detailValue: { color: colors.text, fontSize: fontSize.sm, fontWeight: '600', flex: 1, textAlign: 'right' },
    itemsTitle: { fontSize: fontSize.sm, fontWeight: '800', color: colors.text, marginTop: spacing.sm },
    itemRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md, paddingVertical: 4 },
    itemName: { flex: 1, fontSize: fontSize.sm, color: colors.text },
    itemQty: { fontSize: fontSize.sm, color: colors.textMuted },
    detailTotal: { fontSize: fontSize.lg, fontWeight: '800', color: colors.primaryDark },
  });
