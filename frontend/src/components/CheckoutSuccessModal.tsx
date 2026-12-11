'use client';

import React from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogContent,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { CheckoutSummaryMeta, Order } from '../types/market';
import { formatCurrencyFromCents } from '../utils/currency';

interface CheckoutSuccessModalProps {
  order: Order | null;
  checkoutMeta: CheckoutSummaryMeta | null;
  onClose: () => void;
  onGoToHistory: () => void;
}

export function CheckoutSuccessModal({
  order,
  checkoutMeta,
  onClose,
  onGoToHistory,
}: CheckoutSuccessModalProps) {
  if (!order) return null;

  const finalTotal = checkoutMeta ? checkoutMeta.grandTotalInCents : order.totalInCents;

  return (
    <Dialog
      open={Boolean(order)}
      onClose={onClose}
      PaperProps={{
        sx: {
          borderRadius: '20px',
          backgroundColor: '#FCFBF8',
          p: 1,
          maxWidth: 380,
          width: '100%',
        },
      }}
    >
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', pr: 1, pt: 0.5 }}>
        <IconButton size="small" onClick={onClose}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <DialogContent sx={{ textAlign: 'center', pt: 0, pb: 3, px: 3 }}>
        <Box
          sx={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            backgroundColor: '#DDE8D1',
            color: '#1E5B2A',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mx: 'auto',
            mb: 2,
          }}
        >
          <CheckCircleOutlineIcon />
        </Box>

        <Typography
          variant="h6"
          sx={{
            fontFamily: 'Georgia, serif',
            fontWeight: 700,
            color: '#1C241E',
            mb: 1,
          }}
        >
          Compra confirmada!
        </Typography>

        <Typography variant="body2" sx={{ color: '#5F6660', mb: 2 }}>
          Pedido #{order.id} confirmado com sucesso. O estoque já foi atualizado.
        </Typography>

        <Box
          sx={{
            textAlign: 'left',
            backgroundColor: '#F9F7F1',
            border: '1px solid #EAE6DC',
            borderRadius: '14px',
            p: 1.8,
            mb: 2.5,
          }}
        >
          <Stack spacing={0.7}>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="caption" color="#8D8A82">
                Produtos
              </Typography>
              <Typography variant="caption" fontWeight={700} color="#1C241E">
                {formatCurrencyFromCents(order.totalInCents)}
              </Typography>
            </Stack>

            {checkoutMeta && (
              <>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="#8D8A82">
                    Entrega ({checkoutMeta.shippingLabel})
                  </Typography>
                  <Typography
                    variant="caption"
                    fontWeight={700}
                    color={checkoutMeta.shippingCostInCents === 0 ? '#1E5B2A' : '#1C241E'}
                  >
                    {checkoutMeta.shippingCostInCents === 0
                      ? 'Grátis'
                      : formatCurrencyFromCents(checkoutMeta.shippingCostInCents)}
                  </Typography>
                </Stack>

                {checkoutMeta.cep && (
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="caption" color="#8D8A82">
                      CEP
                    </Typography>
                    <Typography variant="caption" fontWeight={600} color="#1C241E">
                      {checkoutMeta.cep}
                    </Typography>
                  </Stack>
                )}

                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="caption" color="#8D8A82">
                    Pagamento
                  </Typography>
                  <Typography variant="caption" fontWeight={700} color="#1C241E">
                    {checkoutMeta.paymentLabel}
                  </Typography>
                </Stack>
              </>
            )}

            <Stack
              direction="row"
              justifyContent="space-between"
              sx={{ pt: 0.7, borderTop: '1px solid #EAE6DC' }}
            >
              <Typography variant="body2" fontWeight={700} color="#1C241E">
                Total
              </Typography>
              <Typography variant="body2" fontWeight={700} color="#1E5B2A">
                {formatCurrencyFromCents(finalTotal)}
              </Typography>
            </Stack>
          </Stack>
        </Box>

        <Stack spacing={1.2}>
          <Button
            fullWidth
            variant="contained"
            disableElevation
            onClick={onClose}
            sx={{
              backgroundColor: '#1E5B2A',
              '&:hover': { backgroundColor: '#164520' },
              borderRadius: '999px',
              textTransform: 'none',
              fontWeight: 600,
              py: 1.1,
            }}
          >
            Continuar comprando
          </Button>

          <Button
            fullWidth
            onClick={onGoToHistory}
            sx={{
              textTransform: 'none',
              color: '#1C241E',
              fontWeight: 600,
            }}
          >
            Ver histórico
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}