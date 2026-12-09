import React, { useMemo, useState } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  ChevronLeft, 
  Search, 
  Pencil, 
  Trash2, 
  Loader2, 
  PackageSearch,
  CheckCircle2,
  EyeOff,
  AlertCircle,
  Layers
} from 'lucide-react';
import { useProducts, useDeleteProduct } from '../../hooks/useProducts';
import { useCategories } from '../../hooks/useCategories';
import { useNotificationStore } from '../../store/useNotificationStore';
import { motion } from 'framer-motion';
import SEO from '../../components/common/SEO';
import { getAssetUrl } from '../../utils/asset';
import type { Product } from '../../types/product';

const CategoryProducts: React.FC = () => {
  const { categoryId } = useParams<{ categoryId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchTerm, setSearchTerm] = useState('');
  const addNotification = useNotificationStore(state => state.addNotification);

  // Obtener información de la categoría para el título
  const { data: categories } = useCategories({ all: true });
  const category = categories?.find(c => c.id.toString() === categoryId);

  const { data: products, isLoading, isError, refetch } = useProducts({
    category_id: categoryId,
    search: searchTerm,
    admin: true
  });

  const groupedProducts = useMemo(() => {
    if (!Array.isArray(products)) return {};
    return products.reduce<Record<string, Product[]>>((groups, product: Product) => {
      const productType = product.productType || 'Sin tipo';
      if (!groups[productType]) groups[productType] = [];
      groups[productType].push(product);
      return groups;
    }, {});
  }, [products]);

  const deleteProductMutation = useDeleteProduct();

  const handleDelete = async (id: string | number) => {
    if (window.confirm('¿Deseas eliminar permanentemente este producto?')) {
      try {
        await deleteProductMutation.mutateAsync(id);
        addNotification('success', 'Producto eliminado');
        refetch();
      } catch (error: any) {
        addNotification('error', 'Error al eliminar');
      }
    }
  };

  if (isError) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-[#242628] rounded-[32px] border border-red-100 shadow-sm">
        <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
        <h3 className="text-xl font-bold dark:text-white uppercase tracking-tighter">Error de conexión</h3>
        <p className="text-slate-500 text-sm">No se pudieron cargar los productos de esta categoría.</p>
      </div>
    );
  }

  return (
    <div className="max-w-[1400px] mx-auto space-y-8 pb-20">
      <SEO title={`Productos: ${category?.name || 'Categoría'} | Admin`} />
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <button 
            onClick={() => navigate('/admin/categorias')} 
            className="p-3 bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-2xl hover:bg-slate-50 transition-all shadow-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <div>
            <h1 className="text-3xl font-black text-slate-800 dark:text-white uppercase tracking-tighter">
              {category?.name || 'Cargando...'}
            </h1>
            <p className="text-slate-500 font-medium text-sm">
              Listado de productos en esta categoría
            </p>
          </div>
        </div>
        
        <Link 
          to="/admin/productos/nuevo" 
          state={{ from: location.pathname }}
          className="flex items-center gap-3 px-8 py-3.5 bg-brand-primary text-white rounded-2xl font-black text-xs uppercase shadow-xl shadow-brand-primary/25 hover:translate-y-[-2px] transition-all"
        >
          Nuevo Producto
        </Link>
      </div>

      <div className="relative group">
        <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-primary" />
        <input 
          type="text" 
          placeholder="Buscar productos en esta categoría..." 
          className="w-full bg-white dark:bg-[#242628] border-none rounded-[24px] py-6 pl-16 pr-6 text-lg font-bold shadow-sm focus:ring-4 focus:ring-brand-primary/10 transition-all dark:text-white outline-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center gap-4 py-32">
          <Loader2 className="h-12 w-12 animate-spin text-brand-primary" />
          <p className="text-xs font-black uppercase tracking-widest text-slate-400">Buscando productos...</p>
        </div>
      ) : Object.keys(groupedProducts).length === 0 ? (
        <div className="space-y-4 rounded-[32px] border border-slate-200 bg-white p-32 text-center dark:border-white/5 dark:bg-[#242628]">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-50 text-slate-300 dark:bg-white/5">
            <PackageSearch className="h-10 w-10" />
          </div>
          <p className="font-bold text-slate-500">No hay productos en esta categoría.</p>
          <Link to="/admin/productos/nuevo" state={{ from: location.pathname }} className="text-sm font-black uppercase text-brand-primary hover:underline">Agregar el primero</Link>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(groupedProducts).map(([productType, typeProducts]) => (
            <section key={productType} className="space-y-4">
              <div className="flex items-center gap-3 px-2">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-primary/10 text-brand-primary">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-xl font-black uppercase tracking-tight text-slate-800 dark:text-white">{productType}</h2>
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{typeProducts.length} productos</p>
                </div>
              </div>

              <div className="overflow-hidden rounded-[32px] border border-slate-200 bg-white shadow-sm dark:border-white/5 dark:bg-[#242628]">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-slate-100 bg-slate-50/50 dark:border-white/5 dark:bg-white/[0.02]">
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Producto</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Precio</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Stock</th>
                        <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-slate-400">Estado</th>
                        <th className="px-8 py-5 text-right text-[10px] font-black uppercase tracking-widest text-slate-400">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {typeProducts.map((product, idx) => (
                        <motion.tr
                          key={product.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.01 }}
                          className="group transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.01]"
                        >
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-4">
                              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-white/10 dark:bg-white/5">
                                <img src={getAssetUrl(product)} alt="" className="h-full w-full object-cover" />
                              </div>
                              <div>
                                <p className="line-clamp-1 font-black leading-tight text-slate-800 dark:text-white">{product.name}</p>
                                <p className="mt-1 font-mono text-[10px] font-bold uppercase tracking-tighter text-slate-400">{product.sku}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className="flex flex-col">
                              <span className="font-black text-slate-800 dark:text-white">RD$ {Number(product.price).toLocaleString()}</span>
                              {product.discountPrice && <span className="text-[9px] font-bold uppercase text-emerald-500">Oferta</span>}
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className={`text-xs font-black ${product.stock > 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                              {product.stock} <span className="text-[10px] text-slate-400">ud.</span>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <div className={`inline-flex items-center gap-2 rounded-full border-2 px-3 py-1.5 text-[9px] font-black uppercase tracking-widest ${
                              product.isActive ? 'border-emerald-500/20 bg-emerald-500/5 text-emerald-600' : 'border-slate-200 bg-slate-100 text-slate-400'
                            }`}>
                              {product.isActive ? <CheckCircle2 className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                              {product.isActive ? 'Activo' : 'Oculto'}
                            </div>
                          </td>
                          <td className="px-8 py-6 text-right">
                            <div className="flex items-center justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => navigate(`/admin/productos/editar/${product.id}`, { state: { from: location.pathname } })}
                                className="rounded-2xl border border-slate-200 p-3 text-slate-400 shadow-sm transition-all hover:border-brand-primary hover:text-brand-primary dark:border-white/10"
                              >
                                <Pencil className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(product.id)}
                                className="rounded-2xl border border-slate-200 p-3 text-slate-400 shadow-sm transition-all hover:border-red-500 hover:text-red-500 dark:border-white/10"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  );
};

export default CategoryProducts;
