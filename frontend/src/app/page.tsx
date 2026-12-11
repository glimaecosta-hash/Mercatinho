'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  Grid,
  InputAdornment,
  Snackbar,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { CartItem, CheckoutSummaryMeta, Order, Product } from '../types/market';
import { HeaderBar } from '../components/HeaderBar';
import { ProductCard } from '../components/ProductCard';
import { CartDrawer } from '../components/CartDrawer';
import { CheckoutSuccessModal } from '../components/CheckoutSuccessModal';
import { OrderHistory } from '../components/OrderHistory';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
const ITEMS_PER_PAGE = 8;
const CART_STORAGE_KEY = 'quitanda_cart_v1';

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<'products' | 'history'>('products');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartHydrated, setCartHydrated] = useState<boolean>(false);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [search, setSearch] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [loadingCheckout, setLoadingCheckout] = useState<boolean>(false);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [confirmedMeta, setConfirmedMeta] = useState<CheckoutSummaryMeta | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/products`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Falha ao carregar produtos');
      const data: Product[] = await res.json();
      setProducts(data);
      // Reconcilia itens salvos no carrinho com preços e estoques atuais do banco
      setCart((prev) =>
        prev
          .map((item) => {
            const fresh = data.find((p) => p.id === item.product.id);
            if (!fresh || fresh.stock <= 0) return null;
            return {
              product: fresh,
              quantity: Math.min(item.quantity, fresh.stock),
            };
          })
          .filter((item): item is CartItem => item !== null)
      );
    } catch {
      setErrorMessage('Não foi possível carregar os produtos do servidor.');
    }
  }, []);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/orders`, { cache: 'no-store' });
      if (!res.ok) throw new Error('Falha ao carregar histórico');
      const data: Order[] = await res.json();
      setOrders(data);
    } catch {
      // Silencioso na carga inicial
    }
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) {
          setCart(
            parsed.filter(
              (item) =>
                item &&
                item.product &&
                typeof item.product.id === 'number' &&
                typeof item.quantity === 'number' &&
                item.quantity > 0
            )
          );
        }
      }
    } catch {
      // Ignora erro de leitura do localStorage
    } finally {
      setCartHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!cartHydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignora erro de escrita no localStorage
    }
  }, [cart, cartHydrated]);

  useEffect(() => {
    fetchProducts();
    fetchOrders();
  }, [fetchProducts, fetchOrders]);

  const handleAddToCart = (product: Product, qtyToAdd: number) => {
    if (product.stock <= 0 || qtyToAdd <= 0) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        const nextQty = Math.min(existing.quantity + qtyToAdd, product.stock);
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: nextQty } : item
        );
      }
      return [...prev, { product, quantity: Math.min(qtyToAdd, product.stock) }];
    });
  };

  const handleUpdateCartQuantity = (productId: number, newQty: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id !== productId) return item;
          const clamped = Math.max(0, Math.min(newQty, item.product.stock));
          return { ...item, quantity: clamped };
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveFromCart = (productId: number) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleClearCart = () => {
    setCart([]);
  };

  const totalInCents = cart.reduce(
    (acc, item) => acc + item.product.priceInCents * item.quantity,
    0
  );

  const totalItemsCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const handleCheckout = async (meta: CheckoutSummaryMeta) => {
    if (cart.length === 0) return;
    setLoadingCheckout(true);

    try {
      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setErrorMessage(data.message || 'Erro ao finalizar a compra.');
        await fetchProducts();
        return;
      }

      setCart([]);
      setCartOpen(false);
      setConfirmedOrder(data);
      setConfirmedMeta(meta);
      await Promise.all([fetchProducts(), fetchOrders()]);
    } catch {
      setErrorMessage('Falha de conexão com a API ao finalizar compra.');
    } finally {
      setLoadingCheckout(false);
    }
  };

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / ITEMS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedProducts = filteredProducts.slice(
    (safePage - 1) * ITEMS_PER_PAGE,
    safePage * ITEMS_PER_PAGE
  );

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#F9F7F1', pb: 8 }}>
      <HeaderBar
        activeTab={activeTab}
        totalItemsCount={totalItemsCount}
        onChangeTab={(tab) => setActiveTab(tab)}
        onOpenCart={() => setCartOpen(true)}
      />

      <Container maxWidth="lg" sx={{ pt: 5 }}>
        {activeTab === 'products' ? (
          <>
            <Box sx={{ mb: 4 }}>
              <Typography
                variant="caption"
                sx={{
                  color: '#8C6239',
                  fontWeight: 700,
                  letterSpacing: '0.1em',
                  display: 'block',
                  mb: 1,
                }}
              >
                FEIRA DA SEMANA
              </Typography>

              <Typography
                variant="h3"
                sx={{
                  fontFamily: 'Georgia, serif',
                  fontWeight: 700,
                  color: '#1C241E',
                  lineHeight: 1.15,
                  maxWidth: 460,
                  mb: 3.5,
                  fontSize: { xs: '2.1rem', sm: '2.8rem' },
                }}
              >
                Do campo para a sua mesa, sem fila.
              </Typography>

              <TextField
                placeholder="Buscar por nome..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
                size="small"
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: '#8D8A82', fontSize: 20 }} />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  width: { xs: '100%', sm: 340 },
                  '& .MuiOutlinedInput-root': {
                    borderRadius: '999px',
                    backgroundColor: '#FFFFFF',
                    '& fieldset': { borderColor: '#EAE6DC' },
                    '&:hover fieldset': { borderColor: '#C5C0B4' },
                    '&.Mui-focused fieldset': { borderColor: '#1E5B2A' },
                  },
                }}
              />
            </Box>

            <Grid container spacing={2.5}>
              {paginatedProducts.map((product) => {
                const inCart = cart.find((c) => c.product.id === product.id);
                return (
                  <Grid item xs={12} sm={6} md={3} key={product.id}>
                    <ProductCard
                      product={product}
                      quantityInCart={inCart?.quantity || 0}
                      onAddToCart={handleAddToCart}
                    />
                  </Grid>
                );
              })}
            </Grid>

            {totalPages > 1 && (
              <Stack
                direction="row"
                spacing={1}
                justifyContent="center"
                sx={{ mt: 5 }}
              >
                {Array.from({ length: totalPages }, (_, index) => {
                  const pageNumber = index + 1;
                  const isActive = pageNumber === safePage;
                  return (
                    <Button
                      key={pageNumber}
                      onClick={() => setCurrentPage(pageNumber)}
                      sx={{
                        minWidth: 36,
                        height: 36,
                        borderRadius: '50%',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        backgroundColor: isActive ? '#1E5B2A' : '#FFFFFF',
                        color: isActive ? '#FFFFFF' : '#5F6660',
                        border: isActive ? 'none' : '1px solid #EAE6DC',
                        '&:hover': {
                          backgroundColor: isActive ? '#164520' : '#F0EDE4',
                        },
                      }}
                    >
                      {pageNumber}
                    </Button>
                  );
                })}
              </Stack>
            )}
          </>
        ) : (
          <OrderHistory orders={orders} />
        )}
      </Container>

      <CartDrawer
        open={cartOpen}
        cart={cart}
        totalInCents={totalInCents}
        loadingCheckout={loadingCheckout}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveFromCart}
        onClearCart={handleClearCart}
        onCheckout={handleCheckout}
      />

      <CheckoutSuccessModal
        order={confirmedOrder}
        checkoutMeta={confirmedMeta}
        onClose={() => {
          setConfirmedOrder(null);
          setConfirmedMeta(null);
        }}
        onGoToHistory={() => {
          setConfirmedOrder(null);
          setConfirmedMeta(null);
          setActiveTab('history');
        }}
      />

      <Snackbar
        open={Boolean(errorMessage)}
        autoHideDuration={6000}
        onClose={() => setErrorMessage('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="error" variant="filled" onClose={() => setErrorMessage('')}>
          {errorMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
}