'use client';

import React from 'react';
import {
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import RemoveIcon from '@mui/icons-material/Remove';
import AddIcon from '@mui/icons-material/Add';
import { CartItem } from '../types/market';
import { formatCurrencyFromCents, getProductVisuals } from '../utils/currency';

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  totalInCents: number;
  loadingCheckout: boolean;
  onClose: () => void;
  onUpdateQuantity: (productId: number, newQty: number) => void;
  onRemoveItem: (productId: number) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  cart,
  totalInCents,
  loadingCheckout,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 410 },
          backgroundColor: '#F9F7F1',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      {/* Cabeçalho da gaveta */}
      <Box sx={{ p: 3, pb: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography
            variant="h6"
            sx={{ fontFamily: 'Georgia, serif', fontWeight: 700, color: '#1C241E' }}
          >
            Seu carrinho
          </Typography>
          <IconButton onClick={onClose} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
        <Typography variant="caption" sx={{ color: '#8D8A82' }}>
          {cart.length} {cart.length === 1 ? 'produto' : 'produtos'}
        </Typography>
      </Box>

      <Divider sx={{ borderColor: '#EAE6DC' }} />

      {/* Lista de itens */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 3 }}>
        {cart.length === 0 ? (
          <Typography
            variant="body2"
            sx={{ color: '#8D8A82', textAlign: 'center', mt: 8 }}
          >
            Seu carrinho está vazio. Adicione produtos da feira para continuar.
          </Typography>
        ) : (
          <Stack spacing={2.5}>
            {cart.map((item) => {
              const { emoji } = getProductVisuals(item.product.name);
              const subtotal = item.product.priceInCents * item.quantity;

              return (
                <Box key={item.product.id}>
                  <Stack direction="row" spacing={1.5} alignItems="flex-start">
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: '12px',
                        backgroundColor: '#DDE8D1',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '1.4rem',
                        flexShrink: 0,
                      }}
                    >
                      {emoji}
                    </Box>

                    <Box sx={{ flexGrow: 1 }}>
                      <Typography variant="body2" fontWeight={700} color="#1C241E">
                        {item.product.name}
                      </Typography>
                      <Typography variant="caption" color="#8D8A82">
                        {formatCurrencyFromCents(item.product.priceInCents)} cada
                      </Typography>

                      <Stack
                        direction="row"
                        justifyContent="space-between"
                        alignItems="center"
                        sx={{ mt: 1 }}
                      >
                        <Stack
                          direction="row"
                          alignItems="center"
                          sx={{
                            border: '1px solid #DFDBD0',
                            borderRadius: '999px',
                            px: 0.5,
                            backgroundColor: '#FFFFFF',
                          }}
                        >
                          <IconButton
                            size="small"
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                            sx={{ p: 0.3 }}
                          >
                            <RemoveIcon sx={{ fontSize: 13 }} />
                          </IconButton>
                          <Typography variant="caption" fontWeight={700} sx={{ px: 1 }}>
                            {item.quantity}
                          </Typography>
                          <IconButton
                            size="small"
                            disabled={item.quantity >= item.product.stock}
                            onClick={() => onUpdateQuantity(item.product.id, item.quantity + 1)}
                            sx={{ p: 0.3 }}
                          >
                            <AddIcon sx={{ fontSize: 13 }} />
                          </IconButton>
                        </Stack>

                        <Typography variant="body2" fontWeight={700} color="#1C241E">
                          {formatCurrencyFromCents(subtotal)}
                        </Typography>
                      </Stack>
                    </Box>

                    <IconButton
                      size="small"
                      onClick={() => onRemoveItem(item.product.id)}
                      sx={{ color: '#8D8A82', mt: -0.5 }}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </Box>
              );
            })}
          </Stack>
        )}
      </Box>

      {/* Rodapé branco fixo */}
      {cart.length > 0 && (
        <Box
          sx={{
            p: 3,
            backgroundColor: '#FFFFFF',
            borderTop: '1px solid #EAE6DC',
          }}
        >
          <Stack direction="row" justifyContent="space-between" alignItems="baseline" sx={{ mb: 2 }}>
            <Typography variant="body2" color="#5F6660">
              Total
            </Typography>
            <Typography
              variant="h5"
              sx={{ fontFamily: 'Georgia, serif', fontWeight: 700, color: '#1C241E' }}
            >
              {formatCurrencyFromCents(totalInCents)}
            </Typography>
          </Stack>

          <Button
            fullWidth
            size="large"
            variant="contained"
            disableElevation
            disabled={loadingCheckout}
            onClick={onCheckout}
            sx={{
              backgroundColor: '#1E5B2A',
              '&:hover': { backgroundColor: '#164520' },
              borderRadius: '999px',
              textTransform: 'none',
              fontWeight: 600,
              py: 1.2,
            }}
          >
            {loadingCheckout ? 'Processando...' : 'Finalizar compra'}
          </Button>
        </Box>
      )}
    </Drawer>
  );
}