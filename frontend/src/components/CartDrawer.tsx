'use client';

import React, { useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  Grid,
  IconButton,
  LinearProgress,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DeleteSweepOutlinedIcon from '@mui/icons-material/DeleteSweepOutlined';
import RemoveIcon from '@mui/icons-material/Remove';
import AddIcon from '@mui/icons-material/Add';
import ShoppingCartOutlinedIcon from '@mui/icons-material/ShoppingCartOutlined';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import BoltOutlinedIcon from '@mui/icons-material/BoltOutlined';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import PixIcon from '@mui/icons-material/Pix';
import CreditCardOutlinedIcon from '@mui/icons-material/CreditCardOutlined';
import AccountBalanceWalletOutlinedIcon from '@mui/icons-material/AccountBalanceWalletOutlined';
import RestaurantOutlinedIcon from '@mui/icons-material/RestaurantOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import {
  CartItem,
  CheckoutSummaryMeta,
  PaymentMethodId,
  ShippingMethodId,
} from '../types/market';
import { formatCurrencyFromCents, getProductVisuals } from '../utils/currency';

const FREE_SHIPPING_THRESHOLD_CENTS = 10000; // R$ 100,00
const ECONOMIC_SHIPPING_CENTS = 990; // R$ 9,90
const EXPRESS_SHIPPING_CENTS = 1990; // R$ 19,90

interface CartDrawerProps {
  open: boolean;
  cart: CartItem[];
  totalInCents: number;
  loadingCheckout: boolean;
  onClose: () => void;
  onUpdateQuantity: (productId: number, newQty: number) => void;
  onRemoveItem: (productId: number) => void;
  onClearCart: () => void;
  onCheckout: (meta: CheckoutSummaryMeta) => void;
}

function formatCepInput(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 8);
  if (digits.length > 5) {
    return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  }
  return digits;
}

export function CartDrawer({
  open,
  cart,
  totalInCents,
  loadingCheckout,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
  onCheckout,
}: CartDrawerProps) {
  const [shippingMethod, setShippingMethod] = useState<ShippingMethodId>('economic');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('pix');
  const [installments, setInstallments] = useState<number>(1);
  const [cep, setCep] = useState<string>('');
  const [calculatedCep, setCalculatedCep] = useState<string>('');
  const [cepError, setCepError] = useState<string>('');
  const [failedImages, setFailedImages] = useState<Record<number, boolean>>({});

  const totalUnits = cart.reduce((acc, item) => acc + item.quantity, 0);
  const hasFreeShipping = totalInCents >= FREE_SHIPPING_THRESHOLD_CENTS;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD_CENTS - totalInCents);
  const freeShippingProgress = Math.min(
    100,
    Math.round((totalInCents / FREE_SHIPPING_THRESHOLD_CENTS) * 100)
  );

  const shippingOptions: Array<{
    id: ShippingMethodId;
    label: string;
    eta: string;
    costInCents: number;
    icon: React.ReactNode;
  }> = [
    {
      id: 'economic',
      label: 'Entrega Econômica',
      eta: '2 a 3 dias úteis',
      costInCents: hasFreeShipping ? 0 : ECONOMIC_SHIPPING_CENTS,
      icon: <LocalShippingOutlinedIcon fontSize="small" />,
    },
    {
      id: 'express',
      label: 'Entrega Expressa',
      eta: 'Hoje, em até 2h',
      costInCents: EXPRESS_SHIPPING_CENTS,
      icon: <BoltOutlinedIcon fontSize="small" />,
    },
    {
      id: 'pickup',
      label: 'Retirar na Quitanda',
      eta: 'Pronto em 30 min',
      costInCents: 0,
      icon: <StorefrontOutlinedIcon fontSize="small" />,
    },
  ];

  const paymentOptions: Array<{
    id: PaymentMethodId;
    label: string;
    subtitle: string;
    icon: React.ReactNode;
  }> = [
    {
      id: 'pix',
      label: 'PIX',
      subtitle: 'Aprovação imediata',
      icon: <PixIcon fontSize="small" />,
    },
    {
      id: 'credit',
      label: 'Crédito',
      subtitle: 'Até 3x sem juros',
      icon: <CreditCardOutlinedIcon fontSize="small" />,
    },
    {
      id: 'debit',
      label: 'Débito',
      subtitle: 'Online ou entrega',
      icon: <AccountBalanceWalletOutlinedIcon fontSize="small" />,
    },
    {
      id: 'meal_voucher',
      label: 'Vale-Alimentação',
      subtitle: 'Alelo, Ticket, VR',
      icon: <RestaurantOutlinedIcon fontSize="small" />,
    },
  ];

  const selectedShipping =
    shippingOptions.find((opt) => opt.id === shippingMethod) || shippingOptions[0];
  const selectedPayment =
    paymentOptions.find((opt) => opt.id === paymentMethod) || paymentOptions[0];

  const shippingCostInCents = cart.length > 0 ? selectedShipping.costInCents : 0;
  const grandTotalInCents = totalInCents + shippingCostInCents;

  const handleCalculateCep = () => {
    const digits = cep.replace(/\D/g, '');
    if (digits.length !== 8) {
      setCepError('Informe um CEP válido com 8 dígitos.');
      setCalculatedCep('');
      return;
    }
    setCepError('');
    setCalculatedCep(formatCepInput(digits));
  };

  const handleConfirmCheckout = () => {
    onCheckout({
      shippingMethod: selectedShipping.id,
      shippingLabel: selectedShipping.label,
      shippingEta: selectedShipping.eta,
      shippingCostInCents,
      cep: selectedShipping.id === 'pickup' ? undefined : calculatedCep || cep || undefined,
      paymentMethod: selectedPayment.id,
      paymentLabel:
        selectedPayment.id === 'credit'
          ? `Cartão de Crédito (${installments}x sem juros)`
          : selectedPayment.label,
      installments: selectedPayment.id === 'credit' ? installments : undefined,
      productsSubtotalInCents: totalInCents,
      grandTotalInCents,
    });
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 460 },
          backgroundColor: '#F9F7F1',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      {/* Cabeçalho do carrinho */}
      <Box sx={{ px: 3, py: 2.2, backgroundColor: '#FFFFFF' }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Box
              sx={{
                width: 38,
                height: 38,
                borderRadius: '12px',
                backgroundColor: '#DDE8D1',
                color: '#1E5B2A',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShoppingCartOutlinedIcon fontSize="small" />
            </Box>
            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontFamily: 'Georgia, serif',
                  fontWeight: 700,
                  color: '#1C241E',
                  lineHeight: 1.15,
                }}
              >
                Meu Carrinho
              </Typography>
              <Typography variant="caption" sx={{ color: '#8D8A82' }}>
                {totalUnits} {totalUnits === 1 ? 'unidade' : 'unidades'} · {cart.length}{' '}
                {cart.length === 1 ? 'produto' : 'produtos'}
              </Typography>
            </Box>
          </Stack>

          <Stack direction="row" spacing={0.5} alignItems="center">
            {cart.length > 0 && (
              <Button
                size="small"
                startIcon={<DeleteSweepOutlinedIcon fontSize="small" />}
                onClick={onClearCart}
                sx={{
                  textTransform: 'none',
                  color: '#8D8A82',
                  fontSize: '0.78rem',
                  '&:hover': { color: '#B3261E', backgroundColor: 'rgba(179, 38, 30, 0.06)' },
                }}
              >
                Limpar
              </Button>
            )}
            <IconButton onClick={onClose} size="small">
              <CloseIcon fontSize="small" />
            </IconButton>
          </Stack>
        </Stack>
      </Box>

      <Divider sx={{ borderColor: '#EAE6DC' }} />

      {/* Barra de progresso para Frete Grátis */}
      {cart.length > 0 && (
        <Box sx={{ px: 3, py: 1.5, backgroundColor: '#F2F6EC', borderBottom: '1px solid #E3EBD8' }}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 0.7 }}>
            <Typography variant="caption" sx={{ color: '#1E5B2A', fontWeight: 600 }}>
              {hasFreeShipping
                ? 'Parabéns! Você ganhou Frete Grátis na entrega econômica!'
                : `Faltam ${formatCurrencyFromCents(remainingForFreeShipping)} para ganhar Frete Grátis`}
            </Typography>
            <Typography variant="caption" sx={{ color: '#5F6660', fontWeight: 700 }}>
              {freeShippingProgress}%
            </Typography>
          </Stack>
          <LinearProgress
            variant="determinate"
            value={freeShippingProgress}
            sx={{
              height: 6,
              borderRadius: 999,
              backgroundColor: '#DDE8D1',
              '& .MuiLinearProgress-bar': {
                backgroundColor: '#1E5B2A',
                borderRadius: 999,
              },
            }}
          />
        </Box>
      )}

      {/* Conteúdo rolável: Itens + Frete + Pagamento */}
      <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 2.5 }}>
        {cart.length === 0 ? (
          <Stack
            alignItems="center"
            justifyContent="center"
            spacing={2}
            sx={{ py: 10, px: 3, textAlign: 'center' }}
          >
            <Box
              sx={{
                width: 68,
                height: 68,
                borderRadius: '50%',
                backgroundColor: '#EAE6DC',
                color: '#8D8A82',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShoppingCartOutlinedIcon sx={{ fontSize: 32 }} />
            </Box>
            <Box>
              <Typography
                variant="subtitle1"
                sx={{ fontFamily: 'Georgia, serif', fontWeight: 700, color: '#1C241E', mb: 0.5 }}
              >
                Seu carrinho está vazio
              </Typography>
              <Typography variant="body2" sx={{ color: '#8D8A82' }}>
                Adicione produtos fresquinhos da Quitanda para escolher o frete e a forma de
                pagamento.
              </Typography>
            </Box>
            <Button
              variant="outlined"
              onClick={onClose}
              sx={{
                borderRadius: '999px',
                borderColor: '#1E5B2A',
                color: '#1E5B2A',
                textTransform: 'none',
                fontWeight: 600,
                px: 3,
                '&:hover': { borderColor: '#164520', backgroundColor: '#F2F6EC' },
              }}
            >
              Continuar comprando
            </Button>
          </Stack>
        ) : (
          <Stack spacing={2.5}>
            {/* Lista de produtos no carrinho */}
            <Box
              sx={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #EAE6DC',
                p: 2,
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: '#8C6239',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  display: 'block',
                  mb: 1.5,
                }}
              >
                ITENS DO CARRINHO
              </Typography>

              <Stack divider={<Divider sx={{ borderColor: '#F0ECE3' }} />} spacing={1.8}>
                {cart.map((item) => {
                  const { emoji, image } = getProductVisuals(item.product.name);
                  const subtotal = item.product.priceInCents * item.quantity;
                  const showImage = Boolean(image) && !failedImages[item.product.id];

                  return (
                    <Stack
                      key={item.product.id}
                      direction="row"
                      spacing={1.5}
                      alignItems="flex-start"
                    >
                      <Box
                        sx={{
                          width: 56,
                          height: 56,
                          borderRadius: '12px',
                          backgroundColor: '#EAECE2',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          overflow: 'hidden',
                          flexShrink: 0,
                          border: '1px solid #EAE6DC',
                        }}
                      >
                        {showImage ? (
                          <Box
                            component="img"
                            src={image}
                            alt={item.product.name}
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [item.product.id]: true }))
                            }
                            sx={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                        ) : (
                          <Typography sx={{ fontSize: '1.5rem' }}>{emoji}</Typography>
                        )}
                      </Box>

                      <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                        <Typography
                          variant="body2"
                          fontWeight={700}
                          color="#1C241E"
                          sx={{ lineHeight: 1.25 }}
                        >
                          {item.product.name}
                        </Typography>
                        <Typography variant="caption" color="#8D8A82">
                          {formatCurrencyFromCents(item.product.priceInCents)} un.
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
                              backgroundColor: '#FCFBF8',
                            }}
                          >
                            <IconButton
                              size="small"
                              onClick={() => onUpdateQuantity(item.product.id, item.quantity - 1)}
                              sx={{ p: 0.35 }}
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
                              sx={{ p: 0.35 }}
                            >
                              <AddIcon sx={{ fontSize: 13 }} />
                            </IconButton>
                          </Stack>

                          <Typography variant="body2" fontWeight={700} color="#1E5B2A">
                            {formatCurrencyFromCents(subtotal)}
                          </Typography>
                        </Stack>
                      </Box>

                      <IconButton
                        size="small"
                        onClick={() => onRemoveItem(item.product.id)}
                        sx={{ color: '#8D8A82', mt: -0.5, '&:hover': { color: '#B3261E' } }}
                      >
                        <DeleteOutlineIcon fontSize="small" />
                      </IconButton>
                    </Stack>
                  );
                })}
              </Stack>
            </Box>

            {/* Seção de Frete / Entrega */}
            <Box
              sx={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #EAE6DC',
                p: 2,
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                <LocalShippingOutlinedIcon sx={{ color: '#1E5B2A', fontSize: 18 }} />
                <Typography
                  variant="caption"
                  sx={{ color: '#8C6239', fontWeight: 700, letterSpacing: '0.08em' }}
                >
                  ENTREGA E FRETE
                </Typography>
              </Stack>

              {/* Calculadora de CEP */}
              <Stack direction="row" spacing={1} sx={{ mb: cepError || calculatedCep ? 0.8 : 1.5 }}>
                <TextField
                  size="small"
                  fullWidth
                  placeholder="Digite seu CEP (00000-000)"
                  value={cep}
                  onChange={(e) => {
                    setCep(formatCepInput(e.target.value));
                    setCepError('');
                  }}
                  inputProps={{ maxLength: 9 }}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: '10px',
                      backgroundColor: '#FCFBF8',
                      fontSize: '0.85rem',
                      '& fieldset': { borderColor: '#DFDBD0' },
                      '&.Mui-focused fieldset': { borderColor: '#1E5B2A' },
                    },
                  }}
                />
                <Button
                  variant="outlined"
                  onClick={handleCalculateCep}
                  sx={{
                    borderRadius: '10px',
                    borderColor: '#1E5B2A',
                    color: '#1E5B2A',
                    textTransform: 'none',
                    fontWeight: 600,
                    px: 2,
                    flexShrink: 0,
                    '&:hover': { borderColor: '#164520', backgroundColor: '#F2F6EC' },
                  }}
                >
                  Calcular
                </Button>
              </Stack>

              {cepError && (
                <Typography variant="caption" sx={{ color: '#B3261E', display: 'block', mb: 1.2 }}>
                  {cepError}
                </Typography>
              )}

              {calculatedCep && !cepError && (
                <Typography
                  variant="caption"
                  sx={{ color: '#1E5B2A', fontWeight: 600, display: 'block', mb: 1.2 }}
                >
                  Frete calculado para o CEP {calculatedCep}.
                </Typography>
              )}

              <Stack spacing={1}>
                {shippingOptions.map((option) => {
                  const isSelected = shippingMethod === option.id;
                  return (
                    <Box
                      key={option.id}
                      onClick={() => setShippingMethod(option.id)}
                      sx={{
                        p: 1.3,
                        borderRadius: '12px',
                        border: isSelected ? '1.5px solid #1E5B2A' : '1px solid #EAE6DC',
                        backgroundColor: isSelected ? '#F2F6EC' : '#FCFBF8',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                        '&:hover': { borderColor: '#1E5B2A' },
                      }}
                    >
                      <Stack direction="row" justifyContent="space-between" alignItems="center">
                        <Stack direction="row" spacing={1.2} alignItems="center">
                          <Box sx={{ color: isSelected ? '#1E5B2A' : '#5F6660', display: 'flex' }}>
                            {option.icon}
                          </Box>
                          <Box>
                            <Typography variant="body2" fontWeight={700} color="#1C241E">
                              {option.label}
                            </Typography>
                            <Typography variant="caption" color="#8D8A82">
                              {option.eta}
                            </Typography>
                          </Box>
                        </Stack>

                        <Stack direction="row" spacing={0.8} alignItems="center">
                          {option.costInCents === 0 ? (
                            <Chip
                              label="Grátis"
                              size="small"
                              sx={{
                                backgroundColor: '#DDE8D1',
                                color: '#1E5B2A',
                                fontWeight: 700,
                                fontSize: '0.72rem',
                                height: 22,
                              }}
                            />
                          ) : (
                            <Typography variant="body2" fontWeight={700} color="#1C241E">
                              {formatCurrencyFromCents(option.costInCents)}
                            </Typography>
                          )}
                          {isSelected && (
                            <CheckCircleIcon sx={{ fontSize: 18, color: '#1E5B2A' }} />
                          )}
                        </Stack>
                      </Stack>
                    </Box>
                  );
                })}
              </Stack>
            </Box>

            {/* Seção de Forma de Pagamento */}
            <Box
              sx={{
                backgroundColor: '#FFFFFF',
                borderRadius: '16px',
                border: '1px solid #EAE6DC',
                p: 2,
              }}
            >
              <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
                <CreditCardOutlinedIcon sx={{ color: '#1E5B2A', fontSize: 18 }} />
                <Typography
                  variant="caption"
                  sx={{ color: '#8C6239', fontWeight: 700, letterSpacing: '0.08em' }}
                >
                  FORMA DE PAGAMENTO
                </Typography>
              </Stack>

              <Grid container spacing={1}>
                {paymentOptions.map((option) => {
                  const isSelected = paymentMethod === option.id;
                  return (
                    <Grid item xs={6} key={option.id}>
                      <Box
                        onClick={() => setPaymentMethod(option.id)}
                        sx={{
                          p: 1.3,
                          height: '100%',
                          borderRadius: '12px',
                          border: isSelected ? '1.5px solid #1E5B2A' : '1px solid #EAE6DC',
                          backgroundColor: isSelected ? '#F2F6EC' : '#FCFBF8',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                          '&:hover': { borderColor: '#1E5B2A' },
                        }}
                      >
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          sx={{ mb: 0.6 }}
                        >
                          <Box sx={{ color: isSelected ? '#1E5B2A' : '#5F6660', display: 'flex' }}>
                            {option.icon}
                          </Box>
                          {isSelected && (
                            <CheckCircleIcon sx={{ fontSize: 16, color: '#1E5B2A' }} />
                          )}
                        </Stack>
                        <Typography variant="body2" fontWeight={700} color="#1C241E">
                          {option.label}
                        </Typography>
                        <Typography variant="caption" color="#8D8A82" sx={{ lineHeight: 1.2 }}>
                          {option.subtitle}
                        </Typography>
                      </Box>
                    </Grid>
                  );
                })}
              </Grid>

              {paymentMethod === 'credit' && (
                <Box sx={{ mt: 1.5 }}>
                  <Typography
                    variant="caption"
                    sx={{ color: '#5F6660', fontWeight: 600, display: 'block', mb: 0.6 }}
                  >
                    Parcelamento no cartão de crédito
                  </Typography>
                  <Select
                    fullWidth
                    size="small"
                    value={installments}
                    onChange={(e) => setInstallments(Number(e.target.value))}
                    sx={{
                      borderRadius: '10px',
                      backgroundColor: '#FCFBF8',
                      fontSize: '0.85rem',
                    }}
                  >
                    {[1, 2, 3].map((count) => (
                      <MenuItem key={count} value={count}>
                        {count}x de {formatCurrencyFromCents(Math.ceil(grandTotalInCents / count))}{' '}
                        sem juros
                      </MenuItem>
                    ))}
                  </Select>
                </Box>
              )}

              {paymentMethod === 'pix' && (
                <Typography
                  variant="caption"
                  sx={{
                    display: 'block',
                    mt: 1.3,
                    p: 1,
                    borderRadius: '10px',
                    backgroundColor: '#F2F6EC',
                    color: '#1E5B2A',
                  }}
                >
                  O código PIX Copia e Cola será gerado imediatamente após finalizar a compra.
                </Typography>
              )}
            </Box>
          </Stack>
        )}
      </Box>

      {/* Rodapé branco fixo com resumo financeiro */}
      {cart.length > 0 && (
        <Box
          sx={{
            px: 3,
            py: 2.2,
            backgroundColor: '#FFFFFF',
            borderTop: '1px solid #EAE6DC',
          }}
        >
          <Stack spacing={0.6} sx={{ mb: 1.8 }}>
            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" color="#5F6660">
                Subtotal ({totalUnits} {totalUnits === 1 ? 'item' : 'itens'})
              </Typography>
              <Typography variant="body2" fontWeight={600} color="#1C241E">
                {formatCurrencyFromCents(totalInCents)}
              </Typography>
            </Stack>

            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" color="#5F6660">
                Frete ({selectedShipping.label})
              </Typography>
              <Typography
                variant="body2"
                fontWeight={600}
                color={shippingCostInCents === 0 ? '#1E5B2A' : '#1C241E'}
              >
                {shippingCostInCents === 0
                  ? 'Grátis'
                  : formatCurrencyFromCents(shippingCostInCents)}
              </Typography>
            </Stack>

            <Stack direction="row" justifyContent="space-between">
              <Typography variant="body2" color="#5F6660">
                Pagamento
              </Typography>
              <Typography variant="body2" fontWeight={600} color="#1C241E">
                {paymentMethod === 'credit'
                  ? `Crédito ${installments}x`
                  : selectedPayment.label}
              </Typography>
            </Stack>

            <Divider sx={{ borderColor: '#EAE6DC', my: 0.8 }} />

            <Stack direction="row" justifyContent="space-between" alignItems="baseline">
              <Typography variant="subtitle1" fontWeight={700} color="#1C241E">
                Total
              </Typography>
              <Typography
                variant="h5"
                sx={{ fontFamily: 'Georgia, serif', fontWeight: 700, color: '#1E5B2A' }}
              >
                {formatCurrencyFromCents(grandTotalInCents)}
              </Typography>
            </Stack>
          </Stack>

          <Button
            fullWidth
            size="large"
            variant="contained"
            disableElevation
            disabled={loadingCheckout}
            onClick={handleConfirmCheckout}
            startIcon={<ShoppingCartOutlinedIcon />}
            sx={{
              backgroundColor: '#1E5B2A',
              '&:hover': { backgroundColor: '#164520' },
              borderRadius: '999px',
              textTransform: 'none',
              fontWeight: 600,
              py: 1.2,
            }}
          >
            {loadingCheckout ? 'Processando compra...' : 'Finalizar compra'}
          </Button>
        </Box>
      )}
    </Drawer>
  );
}
