'use client';

import React from 'react';
import { AppBar, Box, Button, Container, Stack, Toolbar, Typography } from '@mui/material';
import ShoppingBasketOutlinedIcon from '@mui/icons-material/ShoppingBasketOutlined';

interface HeaderBarProps {
  activeTab: 'products' | 'history';
  totalItemsCount: number;
  onChangeTab: (tab: 'products' | 'history') => void;
  onOpenCart: () => void;
}

export function HeaderBar({
  activeTab,
  totalItemsCount,
  onChangeTab,
  onOpenCart,
}: HeaderBarProps) {
  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{
        backgroundColor: '#F9F7F1',
        borderBottom: '1px solid #EAE6DC',
        color: '#1C241E',
      }}
    >
      <Container maxWidth="lg">
        <Toolbar disableGutters sx={{ justifyContent: 'space-between', py: 0.5 }}>
          {/* Marca Quitanda */}
          <Stack
            direction="row"
            spacing={1.2}
            alignItems="center"
            sx={{ cursor: 'pointer' }}
            onClick={() => onChangeTab('products')}
          >
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                backgroundColor: '#1E5B2A',
                color: '#FFFFFF',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'Georgia, serif',
                fontWeight: 700,
                fontSize: '1.1rem',
              }}
            >
              q
            </Box>
            <Typography
              variant="h6"
              sx={{
                fontFamily: 'Georgia, serif',
                fontWeight: 700,
                color: '#1C241E',
                letterSpacing: '-0.02em',
              }}
            >
              Quitanda
            </Typography>
          </Stack>

          {/* Navegação e Botão do Carrinho */}
          <Stack direction="row" spacing={{ xs: 1.5, sm: 3 }} alignItems="center">
            <Button
              onClick={() => onChangeTab('products')}
              sx={{
                textTransform: 'none',
                fontWeight: activeTab === 'products' ? 700 : 500,
                color: activeTab === 'products' ? '#1E5B2A' : '#5F6660',
                fontSize: '0.95rem',
                minWidth: 'auto',
              }}
            >
              Produtos
            </Button>

            <Button
              onClick={() => onChangeTab('history')}
              sx={{
                textTransform: 'none',
                fontWeight: activeTab === 'history' ? 700 : 500,
                color: activeTab === 'history' ? '#1E5B2A' : '#5F6660',
                fontSize: '0.95rem',
                minWidth: 'auto',
              }}
            >
              Histórico
            </Button>

            <Button
              variant="contained"
              disableElevation
              onClick={onOpenCart}
              startIcon={<ShoppingBasketOutlinedIcon fontSize="small" />}
              sx={{
                backgroundColor: '#1E5B2A',
                '&:hover': { backgroundColor: '#164520' },
                borderRadius: '999px',
                textTransform: 'none',
                fontWeight: 600,
                px: 2.5,
                py: 0.8,
              }}
            >
              Carrinho{totalItemsCount > 0 ? ` (${totalItemsCount})` : ''}
            </Button>
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
}