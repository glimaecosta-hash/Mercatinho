'use client';

import React from 'react';
import { AppBar, Badge, Box, Button, Container, Stack, Toolbar, Typography } from '@mui/material';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';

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
              component="img"
              src="/images/logo.jpg"
              alt="Logo Quitanda"
              sx={{
                width: 42,
                height: 42,
                borderRadius: '50%',
                objectFit: 'cover',
                border: '1.5px solid #DDE8D1',
                boxShadow: '0 2px 6px rgba(30, 91, 42, 0.12)',
              }}
            />
            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontFamily: 'Georgia, serif',
                  fontWeight: 700,
                  color: '#1C241E',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.05,
                }}
              >
                Quitanda
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: '#8C6239',
                  fontSize: '0.66rem',
                  fontWeight: 600,
                  letterSpacing: '0.06em',
                  textTransform: 'uppercase',
                  display: { xs: 'none', sm: 'block' },
                  lineHeight: 1.1,
                }}
              >
                Mercadinho Online
              </Typography>
            </Box>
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
              startIcon={
                <Badge
                  badgeContent={totalItemsCount}
                  color="warning"
                  sx={{
                    '& .MuiBadge-badge': {
                      backgroundColor: '#F3B896',
                      color: '#1C241E',
                      fontWeight: 700,
                      fontSize: '0.68rem',
                      minWidth: 18,
                      height: 18,
                    },
                  }}
                >
                  <ShoppingCartOutlinedIcon fontSize="small" />
                </Badge>
              }
              sx={{
                backgroundColor: '#1E5B2A',
                '&:hover': { backgroundColor: '#164520' },
                borderRadius: '999px',
                textTransform: 'none',
                fontWeight: 600,
                px: 2.5,
                py: 0.85,
              }}
            >
              Carrinho
            </Button>
          </Stack>
        </Toolbar>
      </Container>
    </AppBar>
  );
}