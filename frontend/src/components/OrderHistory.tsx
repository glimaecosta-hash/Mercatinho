'use client';

import React from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Order } from '../types/market';
import { formatCurrencyFromCents } from '../utils/currency';

interface OrderHistoryProps {
  orders: Order[];
}

function formatOrderDate(dateString: string): string {
  const date = new Date(dateString);
  const formattedDate = date.toLocaleDateString('pt-BR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const formattedTime = date.toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${formattedDate} às ${formattedTime}`;
}

export function OrderHistory({ orders }: OrderHistoryProps) {
  return (
    <Box sx={{ maxWidth: 680, mx: 'auto', mt: 2 }}>
      <Typography
        variant="h4"
        sx={{
          fontFamily: 'Georgia, serif',
          fontWeight: 700,
          color: '#1C241E',
          mb: 0.5,
        }}
      >
        Histórico de compras
      </Typography>
      <Typography variant="body2" sx={{ color: '#8D8A82', mb: 3 }}>
        Todas as compras finalizadas aparecem aqui.
      </Typography>

      {orders.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 4,
            textAlign: 'center',
            borderRadius: '18px',
            border: '1px solid #EAE6DC',
            backgroundColor: '#FCFBF8',
          }}
        >
          <Typography variant="body2" color="#8D8A82">
            Nenhuma compra finalizada ainda.
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={1.5}>
          {orders.map((order) => {
            const totalUnits = order.items.reduce((acc, i) => acc + i.quantity, 0);

            return (
              <Accordion
                key={order.id}
                elevation={0}
                disableGutters
                sx={{
                  borderRadius: '18px !important',
                  border: '1px solid #EAE6DC',
                  backgroundColor: '#FCFBF8',
                  '&:before': { display: 'none' },
                  overflow: 'hidden',
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon sx={{ color: '#5F6660' }} />}
                  sx={{ px: 3, py: 0.8 }}
                >
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                    sx={{ width: '100%', pr: 1 }}
                  >
                    <Box>
                      <Typography variant="body2" fontWeight={700} color="#1C241E">
                        Pedido #{order.id}
                      </Typography>
                      <Typography variant="caption" color="#8D8A82">
                        {formatOrderDate(order.createdAt)} · {totalUnits}{' '}
                        {totalUnits === 1 ? 'item' : 'itens'}
                      </Typography>
                    </Box>

                    <Typography
                      variant="subtitle1"
                      sx={{ fontFamily: 'Georgia, serif', fontWeight: 700, color: '#1C241E' }}
                    >
                      {formatCurrencyFromCents(order.totalInCents)}
                    </Typography>
                  </Stack>
                </AccordionSummary>

                <AccordionDetails sx={{ px: 3, pb: 2.5, pt: 0 }}>
                  <Divider sx={{ borderColor: '#EAE6DC', mb: 1.5 }} />
                  <Stack spacing={0.8}>
                    {order.items.map((item) => (
                      <Stack key={item.id} direction="row" justifyContent="space-between">
                        <Typography variant="body2" color="#5F6660">
                          {item.quantity}x {item.product?.name || `Produto #${item.productId}`} (
                          {formatCurrencyFromCents(item.unitPriceInCents)} un.)
                        </Typography>
                        <Typography variant="body2" fontWeight={600} color="#1C241E">
                          {formatCurrencyFromCents(item.unitPriceInCents * item.quantity)}
                        </Typography>
                      </Stack>
                    ))}
                  </Stack>
                </AccordionDetails>
              </Accordion>
            );
          })}
        </Stack>
      )}
    </Box>
  );
}