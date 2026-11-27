"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";
import { useBusinessCurrency } from "@/hooks/use-business-currency";
import { useNetworkStatus } from "@/hooks/use-network-status";
import { useOfflineQueue } from "@/hooks/use-offline-queue";
import {
  useCategoriesQuery,
  useCreateProductMutation,
  useDeleteProductMediaMutation,
  useProductQuery,
  useReorderProductMediaMutation,
  useSaveProductOptionsMutation,
  useUpdateProductMediaMutation,
  useUpdateProductMutation,
  useUpdateProductVariantsMutation,
  useUploadProductMediaMutation,
} from "@/hooks/use-products";
import { useIdentifierActions } from "@/hooks/use-identifier-actions";
import { useProfileQuery } from "@/hooks/use-profile";
import { useTillIdentity } from "@/hooks/use-till";
import type { ICreateProductRequest, IProductWithVariants } from "@/interface";
import {
  CAPABILITIES,
  canCreateProductOffline,
  canManageProducts,
  createProductOutboxEntry,
  describeRequestError,
  getErrorStatus,
  OFFLINE_PRODUCT_OPTIONS_MESSAGE,
  OFFLINE_PRODUCT_UNPAIRED_MESSAGE,
  offlineTillProduct,
  putTillProducts,
  toOfflineProductPayload,
  inventoryProductRoute,
  pendingPhotos,
  PRODUCT_EDITOR_LIMITS,
  queryKeys,
  ROUTES,
  type IMediaLinkPayload,
  type ITrackedUpload,
  type IProductEditorActions,
  type IProductEditorCapabilities,
  type IProductEditorPending,
  type IProductSavePlan,
} from "@/lib";

function fail(error: unknown, fallback: string): never {
  toast.error(describeRequestError(error) || fallback);
  throw error;
}

/** Wires the product editor routes: reads the product, runs every write with its toast, and polls while photos process. */
export function useProductEditorActions(productId?: string) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const capabilitySet = useBusinessCapabilities();
  const profile = useProfileQuery();
  const categories = useCategoriesQuery();
  const productQuery = useProductQuery(productId ?? "", Boolean(productId));
  const online = useNetworkStatus();
  const { currency } = useBusinessCurrency();
  const offlineQueue = useOfflineQueue();
  const { identity: tillIdentity } = useTillIdentity();

  const createProduct = useCreateProductMutation();
  const updateProduct = useUpdateProductMutation();
  const saveOptions = useSaveProductOptionsMutation();
  const updateVariants = useUpdateProductVariantsMutation();
  const { generateIdentifier } = useIdentifierActions();
  const uploadMedia = useUploadProductMediaMutation();
  const updateMedia = useUpdateProductMediaMutation();
  const reorderMedia = useReorderProductMediaMutation();
  const deleteMedia = useDeleteProductMediaMutation();

  const product = productQuery.data;
  const [tracked, setTracked] = useState<ITrackedUpload[]>([]);
  const [now, setNow] = useState(0);

  const readyIds = useMemo(() => new Set((product?.media ?? []).map((item) => item.id)), [product?.media]);
  const pendingList = useMemo(() => pendingPhotos(tracked, readyIds, now), [tracked, readyIds, now]);

  useEffect(() => {
    if (!productId || pendingList.length === 0) return;
    const timer = window.setInterval(() => {
      setNow(Date.now());
      void queryClient.invalidateQueries({ queryKey: queryKeys.products.detail(productId) });
    }, PRODUCT_EDITOR_LIMITS.MEDIA_POLL_MS);
    return () => window.clearInterval(timer);
  }, [pendingList.length, productId, queryClient]);

  const capabilities = useMemo<IProductEditorCapabilities>(
    () => ({
      variants: capabilitySet.has(CAPABILITIES.VARIANTS),
      batchExpiry: capabilitySet.has(CAPABILITIES.BATCH_EXPIRY),
      prescriptionClasses: capabilitySet.has(CAPABILITIES.PRESCRIPTION_CLASSES),
      weightUnits: capabilitySet.has(CAPABILITIES.WEIGHT_UNITS),
    }),
    [capabilitySet],
  );

  const requireId = (): string => {
    if (!productId) throw new Error("Save the product first.");
    return productId;
  };

  // Offline on a paired till: the product goes into the till's catalogue now and its create syncs later.
  const createOffline = async (data: ICreateProductRequest) => {
    if (!tillIdentity) throw new Error(OFFLINE_PRODUCT_UNPAIRED_MESSAGE);
    if (!canCreateProductOffline(data)) throw new Error(OFFLINE_PRODUCT_OPTIONS_MESSAGE);
    const payload = toOfflineProductPayload({
      request: data,
      productId: crypto.randomUUID(),
      variantId: crypto.randomUUID(),
      currency,
    });
    const categoryName = (categories.data ?? []).find((category) => category.id === data.category_id)?.name ?? null;
    await putTillProducts([offlineTillProduct(payload, data, categoryName)]);
    await offlineQueue.enqueue(
      createProductOutboxEntry({
        operationId: crypto.randomUUID(),
        payload,
        queuedAt: new Date().toISOString(),
        cashierUserId: profile.data?.id ?? null,
      }),
    );
    void queryClient.invalidateQueries({ queryKey: queryKeys.sell.catalogue() });
    toast.success(`"${data.name}" added on this till. It will sync when you're back online.`);
    router.replace(ROUTES.INVENTORY);
  };

  const actions: IProductEditorActions = {
    onCreate: async (data: ICreateProductRequest) => {
      try {
        if (!online) return await createOffline(data);
        try {
          const created = await createProduct.mutateAsync(data);
          toast.success(`"${data.name}" added. Now add photos.`);
          router.replace(inventoryProductRoute(created.id));
        } catch (error) {
          // No response at all: treat it like offline when this browser is a paired till.
          if (getErrorStatus(error) !== undefined || !tillIdentity) throw error;
          await createOffline(data);
        }
      } catch (error) {
        if (error instanceof Error && (error.message === OFFLINE_PRODUCT_OPTIONS_MESSAGE || error.message === OFFLINE_PRODUCT_UNPAIRED_MESSAGE)) {
          toast.error(error.message);
          throw error;
        }
        fail(error, "Could not add this product.");
      }
    },
    onSaveChanges: async (plan: IProductSavePlan) => {
      const id = requireId();
      try {
        let saved: IProductWithVariants | undefined = product;
        if (plan.details) await updateProduct.mutateAsync({ productId: id, data: plan.details });
        if (plan.options) saved = await saveOptions.mutateAsync({ productId: id, data: plan.options });
        const variants = saved ? plan.variants(saved) : { variants: [] };
        if (variants.variants.length > 0) await updateVariants.mutateAsync({ productId: id, data: variants });
        toast.success("Changes saved.");
      } catch (error) {
        fail(error, "Could not save your changes.");
      }
    },
    onUploadPhotos: async (files: File[]) => {
      const id = requireId();
      let failed = 0;
      for (const file of files) {
        try {
          const created = await uploadMedia.mutateAsync({ productId: id, input: { file } });
          setTracked((current) => [...current, { id: created.id, name: file.name, addedAt: Date.now() }]);
        } catch (error) {
          failed += 1;
          toast.error(`${file.name}: ${describeRequestError(error) || "upload failed."}`);
        }
      }
      if (failed < files.length) toast.success(files.length - failed === 1 ? "Photo added. It is being processed." : "Photos added. They are being processed.");
      if (failed > 0) throw new Error("upload failed");
    },
    onUpdatePhoto: async (mediaId: string, data: IMediaLinkPayload & { alt?: string | null; is_primary?: boolean }) => {
      try {
        await updateMedia.mutateAsync({ productId: requireId(), mediaId, data });
      } catch (error) {
        fail(error, "Could not update this photo.");
      }
    },
    onReorderPhotos: async (ids: string[]) => {
      try {
        await reorderMedia.mutateAsync({ productId: requireId(), ids });
      } catch (error) {
        fail(error, "Could not reorder the photos.");
      }
    },
    onDeletePhoto: async (mediaId: string) => {
      try {
        await deleteMedia.mutateAsync({ productId: requireId(), mediaId });
        toast.success("Photo removed.");
      } catch (error) {
        fail(error, "Could not remove this photo.");
      }
    },
    onDismissPendingPhoto: async (mediaId: string) => {
      try {
        await deleteMedia.mutateAsync({ productId: requireId(), mediaId });
      } catch {
        // A photo that never finished may already be gone.
      }
      setTracked((current) => current.filter((upload) => upload.id !== mediaId));
    },
    onGenerateIdentifier: generateIdentifier,
    onCancel: () => router.push(ROUTES.INVENTORY),
  };

  const pending: IProductEditorPending = {
    creating: createProduct.isPending,
    saving: updateProduct.isPending || saveOptions.isPending || updateVariants.isPending,
    uploading: uploadMedia.isPending,
    mutatingPhotos: updateMedia.isPending || reorderMedia.isPending || deleteMedia.isPending,
  };

  return {
    product,
    isLoading: productQuery.isLoading || capabilitySet.isLoading || profile.isLoading,
    isMissing: Boolean(productId) && !productQuery.isLoading && !product,
    categories: categories.data ?? [],
    businessType: capabilitySet.category,
    capabilities,
    canManage: canManageProducts(profile.data?.authorities),
    actions,
    pending,
    pendingPhotos: pendingList,
  };
}
