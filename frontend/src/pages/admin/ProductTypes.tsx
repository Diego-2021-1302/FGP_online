import React, { useState } from 'react';
import { isAxiosError } from 'axios';
import { AnimatePresence, motion } from 'framer-motion';
import { Layers, Loader2, Pencil, Plus, Save, Search, Trash2, X } from 'lucide-react';
import SEO from '../../components/common/SEO';
import { useNotificationStore } from '../../store/useNotificationStore';
import {
  useCreateProductType,
  useDeleteProductType,
  useProductTypes,
  useUpdateProductType,
} from '../../hooks/useProductTypes';
import type { ProductType } from '../../hooks/useProductTypes';

type ProductTypeForm = {
  name: string;
  description: string;
  is_active: boolean;
};

const emptyForm: ProductTypeForm = {
  name: '',
  description: '',
  is_active: true,
};

const ProductTypes: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingType, setEditingType] = useState<ProductType | null>(null);
  const [formData, setFormData] = useState<ProductTypeForm>(emptyForm);
  const addNotification = useNotificationStore((state) => state.addNotification);

  const {
    data: productTypes = [],
    isLoading,
    isError,
    refetch,
  } = useProductTypes({ all: true });
  const createMutation = useCreateProductType();
  const updateMutation = useUpdateProductType();
  const deleteMutation = useDeleteProductType();
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const filteredTypes = productTypes.filter((type) =>
    type.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const openModal = (productType?: ProductType) => {
    setEditingType(productType ?? null);
    setFormData(productType
      ? {
          name: productType.name,
          description: productType.description ?? '',
          is_active: productType.is_active,
        }
      : emptyForm);
    setIsModalOpen(true);
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim() || null,
      is_active: formData.is_active,
    };

    try {
      if (editingType) {
        await updateMutation.mutateAsync({ id: editingType.id, data: payload });
        addNotification('success', 'Tipo de producto actualizado');
      } else {
        await createMutation.mutateAsync(payload);
        addNotification('success', 'Tipo de producto creado');
      }
      setIsModalOpen(false);
    } catch (error) {
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      addNotification('error', message || 'No se pudo guardar el tipo de producto');
    }
  };

  const handleDelete = async (productType: ProductType) => {
    if (!window.confirm(`¿Eliminar el tipo "${productType.name}"?`)) return;

    try {
      await deleteMutation.mutateAsync(productType.id);
      addNotification('success', 'Tipo de producto eliminado');
    } catch (error) {
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      addNotification('error', message || 'No se pudo eliminar el tipo de producto');
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] space-y-8 pb-20">
      <SEO title="Tipos de Producto | Admin" />

      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tighter text-slate-800 dark:text-white">
            Tipos de Producto
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-500">
            Organiza cada artículo por su tipo, aparte de su categoría y marca.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal()}
          className="flex items-center justify-center gap-2 rounded-2xl bg-brand-primary px-6 py-3 font-black text-xs uppercase text-white shadow-lg shadow-brand-primary/20"
        >
          <Plus className="h-4 w-4" />
          Nuevo tipo
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Buscar tipos de producto..."
          className="w-full rounded-2xl border border-slate-200 bg-white py-4 pl-11 pr-4 text-sm outline-none focus:border-brand-primary dark:border-white/10 dark:bg-[#242628] dark:text-white"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-9 w-9 animate-spin text-brand-primary" />
        </div>
      ) : isError ? (
        <div className="rounded-2xl border border-red-200 p-8 text-center dark:border-red-500/20">
          <p className="font-semibold text-red-600">No se pudieron cargar los tipos de producto.</p>
          <button type="button" onClick={() => refetch()} className="mt-3 text-sm font-bold text-brand-primary">
            Reintentar
          </button>
        </div>
      ) : filteredTypes.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 py-16 text-center dark:border-white/10">
          <Layers className="mx-auto mb-3 h-10 w-10 text-slate-300" />
          <p className="font-semibold text-slate-500">
            {searchTerm ? 'No hay tipos que coincidan con la búsqueda.' : 'Aún no hay tipos de producto.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTypes.map((productType) => (
            <article
              key={productType.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-white/10 dark:bg-[#242628]"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-primary/10 text-brand-primary">
                    <Layers className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate font-bold text-slate-800 dark:text-white">{productType.name}</h2>
                    <p className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {productType.is_active ? 'Activo' : 'Inactivo'}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    aria-label={`Editar ${productType.name}`}
                    onClick={() => openModal(productType)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-brand-primary/10 hover:text-brand-primary"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Eliminar ${productType.name}`}
                    onClick={() => handleDelete(productType)}
                    disabled={deleteMutation.isPending}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-500 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <p className="mt-4 min-h-10 text-sm text-slate-500 dark:text-neutral-400">
                {productType.description || 'Sin descripción.'}
              </p>
              <p className="mt-4 border-t border-slate-100 pt-3 text-xs font-bold text-slate-500 dark:border-white/10">
                {productType.products_count ?? 0} productos asignados
              </p>
            </article>
          ))}
        </div>
      )}

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.button
              type="button"
              aria-label="Cerrar formulario"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-950/60"
            />
            <motion.form
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onSubmit={handleSave}
              className="relative z-10 w-full max-w-lg space-y-5 rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-white/10 dark:bg-[#242628] sm:p-8"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-black uppercase tracking-tight text-slate-800 dark:text-white">
                    {editingType ? 'Editar tipo' : 'Nuevo tipo'}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">Ejemplos: Televisores, Radios o Comedores</p>
                </div>
                <button
                  type="button"
                  aria-label="Cerrar"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <label className="grid gap-2 text-xs font-bold text-slate-500">
                Nombre *
                <input
                  autoFocus
                  required
                  maxLength={255}
                  value={formData.name}
                  onChange={(event) => setFormData({ ...formData, name: event.target.value })}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none focus:border-brand-primary dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
              </label>

              <label className="grid gap-2 text-xs font-bold text-slate-500">
                Descripción
                <textarea
                  rows={3}
                  value={formData.description}
                  onChange={(event) => setFormData({ ...formData, description: event.target.value })}
                  className="resize-y rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 outline-none focus:border-brand-primary dark:border-white/10 dark:bg-white/5 dark:text-white"
                />
              </label>

              <label className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-neutral-300">
                <input
                  type="checkbox"
                  checked={formData.is_active}
                  onChange={(event) => setFormData({ ...formData, is_active: event.target.checked })}
                  className="h-4 w-4 accent-brand-primary"
                />
                Tipo activo y disponible para nuevos productos
              </label>

              <button
                type="submit"
                disabled={isSaving}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-primary py-3 font-bold text-white disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {editingType ? 'Guardar cambios' : 'Crear tipo'}
              </button>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ProductTypes;
