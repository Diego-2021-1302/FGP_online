import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ShoppingCart, Heart, Zap, Package, CheckCircle2 } from 'lucide-react';
import type { Product } from '../../types/product';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../store/useAuthStore';
import { useCartStore } from '../../store/useCartStore';
import { useNotificationStore } from '../../store/useNotificationStore';
import { useWishlistStore } from '../../store/useWishlistStore';
import { getAssetUrl } from '../../utils/asset';
import api from '../../api/axios';

interface ProductCardProps {
  product: Product;
  showActions?: boolean;
}

const ProductCard: React.FC<ProductCardProps> = ({ product, showActions = true }) => {
  const [isHovered, setIsHovered] = useState(false);
  const { isAuthenticated } = useAuthStore();
  const { items: cartItems, addItem } = useCartStore();
  const { toggleItem, isInWishlist } = useWishlistStore();
  const addNotification = useNotificationStore((state) => state.addNotification);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const isWishlisted = isInWishlist(product.id);
  const cartItem = cartItems.find(item => String(item.id) === String(product.id));
  const quantityInCart = cartItem?.quantity || 0;

  const handleMouseEnter = () => {
    setIsHovered(true);
    queryClient.prefetchQuery({
      queryKey: ['product', product.id],
      queryFn: async () => {
        const { data } = await api.get(`/products/${product.id}`);
        return data;
      },
      staleTime: 60000,
    });
  };

  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (product.stock <= 0) {
      addNotification('error', 'Producto agotado');
      return;
    }
    addItem(product, 1);
    addNotification('success', 'Añadido al carrito');
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      addNotification('info', 'Inicia sesión para favoritos');
      return;
    }
    toggleItem(product);
  };

  return (
    <motion.article
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setIsHovered(false)}
      onClick={() => navigate(`/producto/${product.id}`)}
      className={`group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl border border-light-border bg-light-surface transition-all duration-300 dark:border-white/10 dark:bg-white/[0.03] sm:rounded-2xl ${
        quantityInCart > 0
          ? 'ring-2 ring-brand-primary bg-brand-primary/[0.03] shadow-[0_20px_40px_-15px_rgba(37,99,235,0.15)]'
          : 'hover:shadow-soft border-transparent'
      }`}
    >
      {/* Image Container */}
      <div className="relative aspect-square w-full overflow-hidden bg-slate-50 p-2 dark:bg-white/[0.02] sm:p-3 lg:p-4">
        <div className={`w-full h-full flex items-center justify-center transition-transform duration-700 ${isHovered ? 'scale-110' : 'scale-100'}`}>
          <img
            src={getAssetUrl(product)}
            alt={product.name}
            className="max-w-[90%] max-h-[90%] object-contain drop-shadow-soft dark:drop-shadow-[0_10px_20px_rgba(0,0,0,0.5)]"
          />
        </div>

        {/* Status Badges */}
        <div className="absolute left-2 top-2 z-20 flex flex-col gap-1 sm:left-3 sm:top-3 sm:gap-2">
          {product.isNew && (
            <div className="rounded-md bg-brand-primary px-1.5 py-0.5 text-[7px] font-black uppercase text-white shadow-lg sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-[8px]">
              Nuevo
            </div>
          )}
          {product.stock <= 0 && (
            <div className="rounded-md bg-slate-500 px-1.5 py-0.5 text-[7px] font-black uppercase text-white shadow-lg sm:rounded-lg sm:px-2.5 sm:py-1 sm:text-[8px]">
              Agotado
            </div>
          )}
        </div>

        {isAuthenticated && (
          <button
            onClick={handleWishlist}
            className={`absolute right-2 top-2 z-20 rounded-lg border p-1.5 transition-all sm:right-3 sm:top-3 sm:rounded-xl sm:p-2 ${
              isWishlisted
                ? 'bg-brand-primary border-brand-primary text-white'
                : 'bg-white/50 dark:bg-black/20 border-white/20 text-slate-400'
            }`}
          >
            <Heart size={12} className={isWishlisted ? 'fill-current' : ''} />
          </button>
        )}

        {/* Quantity in Cart Indicator */}
        <AnimatePresence>
          {quantityInCart > 0 && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="absolute bottom-2 left-2 z-20 flex items-center gap-1.5 rounded-lg bg-brand-success px-2 py-1 text-[8px] font-black text-white shadow-xl sm:bottom-3 sm:left-3 sm:gap-2 sm:rounded-xl sm:px-3 sm:py-1.5 sm:text-[10px]"
            >
              <Package size={10} />
              {quantityInCart} EN BOLSA
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Info Section */}
      <div className="flex flex-1 flex-col p-2 pt-2 sm:p-3 sm:pt-3 lg:p-4">
        <div className="mb-1.5 flex items-center justify-between gap-1.5 sm:mb-2 sm:gap-2">
          <span className="truncate text-[9px] font-semibold uppercase tracking-wide text-brand-primary sm:text-[10px]">
            {product.brand}
          </span>
          <div className="flex items-center gap-1.5">
             <div className={`rounded-md px-1.5 py-0.5 text-[7px] font-black uppercase tracking-tighter sm:px-2 sm:text-[8px] ${product.stock > 0 ? 'bg-emerald-500/10 text-emerald-600' : 'bg-red-500/10 text-red-600'}`}>
                {product.stock > 0 ? `${product.stock} DISP.` : 'AGOTADO'}
             </div>
          </div>
        </div>

        <h3 className="mb-2 min-h-[2rem] text-xs font-bold leading-tight text-light-text transition-colors line-clamp-2 group-hover:text-brand-primary dark:text-white sm:mb-3 sm:min-h-[2.25rem] sm:text-sm lg:text-base">
          {product.name}
        </h3>

        <div className="mt-auto flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex min-w-0 flex-col">
             <div className="flex items-baseline gap-1">
                <span className="text-[8px] font-black text-brand-primary sm:text-[9px] lg:text-xs">RD$</span>
                <span className="whitespace-nowrap text-xs font-bold tracking-tight text-light-text dark:text-white sm:text-sm lg:text-lg">
                  {(product.discountPrice || product.price).toLocaleString()}
                </span>
             </div>
          </div>

          {showActions && (
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition-all sm:h-9 sm:w-9 lg:h-10 lg:w-10 ${
                quantityInCart > 0
                ? 'bg-brand-success text-white shadow-lg shadow-brand-success/20 ring-4 ring-brand-success/10'
                : 'bg-brand-primary text-white shadow-xl shadow-brand-primary/20 hover:scale-105 active:scale-95'
              } disabled:opacity-30 disabled:grayscale disabled:scale-100`}
            >
              {quantityInCart > 0
                ? <CheckCircle2 className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />
                : <ShoppingCart className="h-4 w-4 sm:h-[18px] sm:w-[18px]" />}
            </motion.button>
          )}
        </div>
      </div>
    </motion.article>
  );
};

export default ProductCard;
