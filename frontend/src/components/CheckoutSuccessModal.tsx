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
import { Order } from '../types/market';
import { formatCurrencyFromCents } from '../utils/currency';

interface CheckoutSuccessModalProps {
  order: Order | null;
  onClose: () => void;
  onGoToHistory: () => void;
}

export function CheckoutSuccessModal({
  order,
  onClose,
  onGoToHistory,
}: CheckoutSuccessModalProps) {
  if (!order) return null;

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

        <Typography variant="body2" sx={{ color: '#5F6660', mb: 3 }}>
          Pedido #{order.id} · {formatCurrencyFromCents(order.totalInCents)}. O estoque já foi
          atualizado.
        </Typography>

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