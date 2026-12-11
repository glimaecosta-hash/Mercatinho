'use client';

import React, { useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import RemoveIcon from '@mui/icons-material/Remove';
import AddIcon from '@mui/icons-material/Add';
import { Product } from '../types/market';
import { formatCurrencyFromCents, getProductVisuals } from '../utils/currency';

interface ProductCardProps {
  product: Product;
  quantityInCart: number;
  onAddToCart: (product: Product, quantity: number) => void;
}

export function ProductCard({
  product,
  quantityInCart,
  onAddToCart,
}: ProductCardProps) {
  const [selectedQty, setSelectedQty] = useState<number>(1);
  const [imgError, setImgError] = useState<boolean>(false);
  const { category, emoji, image } = getProductVisuals(product.name);

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 3;
  const remainingToAdd = product.stock - quantityInCart;
  const canAdd = !isOutOfStock && remainingToAdd > 0;

  const handleDecrease = () => {
    setSelectedQty((prev) => Math.max(1, prev - 1));
  };

  const handleIncrease = () => {
    setSelectedQty((prev) => Math.min(Math.max(1, remainingToAdd), prev + 1));
  };

  const handleAdd = () => {
    if (!canAdd) return;
    onAddToCart(product, Math.min(selectedQty, remainingToAdd));
    setSelectedQty(1);
  };

  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '18px',
        border: '1px solid #EAE6DC',
        backgroundColor: '#FCFBF8',
        p: 1.5,
        transition: 'transform 0.15s ease, box-shadow 0.15s ease',
        '&:hover': {
          boxShadow: '0 6px 20px rgba(28, 36, 30, 0.06)',
        },
      }}
    >
      {/* Área da foto real do produto */}
      <Box
        sx={{
          position: 'relative',
          height: 175,
          borderRadius: '14px',
          backgroundColor: '#EAECE2',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          opacity: isOutOfStock ? 0.65 : 1,
        }}
      >
        {isOutOfStock && (
          <Chip
            label="ESGOTADO"
            size="small"
            sx={{
              position: 'absolute',
              top: 10,
              left: 10,
              zIndex: 2,
              backgroundColor: '#7A7E78',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '0.68rem',
              letterSpacing: '0.04em',
              height: 22,
            }}
          />
        )}

        {isLowStock && (
          <Chip
            label="Últimas unidades"
            size="small"
            sx={{
              position: 'absolute',
              top: 10,
              left: 10,
              zIndex: 2,
              backgroundColor: '#F3B896',
              color: '#7A3E1D',
              fontWeight: 700,
              fontSize: '0.68rem',
              height: 22,
            }}
          />
        )}

        {image && !imgError ? (
          <Box
            component="img"
            src={image}
            alt={product.name}
            onError={() => setImgError(true)}
            sx={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              filter: isOutOfStock ? 'grayscale(40%)' : 'none',
              transition: 'transform 0.25s ease',
              '&:hover': {
                transform: isOutOfStock ? 'none' : 'scale(1.04)',
              },
            }}
          />
        ) : (
          <Typography sx={{ fontSize: '3.6rem', lineHeight: 1, userSelect: 'none' }}>
            {emoji}
          </Typography>
        )}
      </Box>

      <CardContent
        sx={{
          px: 0.5,
          pt: 1.8,
          pb: 0.5,
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: '#8D8A82',
            fontWeight: 700,
            letterSpacing: '0.06em',
            fontSize: '0.68rem',
          }}
        >
          {category}
        </Typography>

        <Typography
          variant="subtitle1"
          sx={{
            fontFamily: 'Georgia, serif',
            fontWeight: 700,
            color: isOutOfStock ? '#8D8A82' : '#1C241E',
            mt: 0.3,
            mb: 1.5,
            lineHeight: 1.25,
          }}
        >
          {product.name}
        </Typography>

        {/* Preço + Disponibilidade */}
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="baseline"
          sx={{ mt: 'auto', mb: 1.8 }}
        >
          <Typography
            variant="h6"
            sx={{
              fontWeight: 700,
              color: isOutOfStock ? '#8D8A82' : '#1E5B2A',
              fontSize: '1.1rem',
            }}
          >
            {formatCurrencyFromCents(product.priceInCents)}
          </Typography>

          <Typography variant="caption" sx={{ color: '#8D8A82', fontSize: '0.75rem' }}>
            {isOutOfStock ? 'sem estoque' : `${product.stock} disponíveis`}
          </Typography>
        </Stack>

        {/* Controles inferiores (- 1 + e botão Adicionar) */}
        {isOutOfStock ? (
          <Button
            fullWidth
            disabled
            sx={{
              borderRadius: '999px',
              backgroundColor: '#C5D1C2 !important',
              color: '#FFFFFF !important',
              textTransform: 'none',
              fontWeight: 600,
              py: 0.9,
            }}
          >
            Esgotado
          </Button>
        ) : (
          <Stack direction="row" spacing={1} alignItems="center">
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              sx={{
                border: '1px solid #DFDBD0',
                borderRadius: '999px',
                px: 0.6,
                py: 0.25,
                minWidth: 86,
                backgroundColor: '#FFFFFF',
              }}
            >
              <IconButton
                size="small"
                onClick={handleDecrease}
                disabled={!canAdd || selectedQty <= 1}
                sx={{ p: 0.4 }}
              >
                <RemoveIcon sx={{ fontSize: 15 }} />
              </IconButton>

              <Typography variant="body2" fontWeight={600} sx={{ px: 0.5 }}>
                {canAdd ? Math.min(selectedQty, remainingToAdd) : 0}
              </Typography>

              <IconButton
                size="small"
                onClick={handleIncrease}
                disabled={!canAdd || selectedQty >= remainingToAdd}
                sx={{ p: 0.4 }}
              >
                <AddIcon sx={{ fontSize: 15 }} />
              </IconButton>
            </Stack>

            <Button
              fullWidth
              variant="contained"
              disableElevation
              disabled={!canAdd}
              onClick={handleAdd}
              sx={{
                backgroundColor: '#1E5B2A',
                '&:hover': { backgroundColor: '#164520' },
                borderRadius: '999px',
                textTransform: 'none',
                fontWeight: 600,
                py: 0.85,
              }}
            >
              {remainingToAdd <= 0 ? 'No carrinho' : 'Adicionar'}
            </Button>
          </Stack>
        )}
      </CardContent>
    </Card>
  );
}