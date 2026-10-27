"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

import { useBusinessCapabilities } from "@/hooks/use-business-capabilities";
import {
  useArchiveProductVariantMutation,
  useCategoriesQuery,
  useCreateProductMutation,
  useDeleteProductMediaMutation,
  usePreviewProductOptionsMutation,
  useProductQuery,
  useReorderProductMediaMutation,
  useSaveProductOptionsMutation,
  useUpdateProductMediaMutation,
  useUpdateProductMutation,
  useUpdateProductVariantsMutation,
  useUploadProductMediaMutation,
} from "@/hooks/use-products";
import { useProfileQuery } from "@/hooks/use-profile";
import type { ICreateProductRequest, ISaveProductOptionsRequest, IUpdateProductRequest, IUpdateVariantsRequest } from "@/interface";
import {
  CAPABILITIES,
  canManageProducts,
  describeRequestError,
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

  const createProduct = useCreateProductMutation();
  const updateProduct = useUpdateProductMutation();
  const previewOptions = usePreviewProductOptionsMutation();
  const saveOptions = useSaveProductOptionsMutation();
  const updateVariants = useUpdateProductVariantsMutation();
  const archiveVariant = useArchiveProductVariantMutation();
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

  const actions: IProductEditorActions = {
    onCreate: async (data: ICreateProductRequest) => {
      try {
        const created = await createProduct.mutateAsync(data);
        toast.success(`"${data.name}" added. Now add photos.`);
        router.replace(inventoryProductRoute(created.id));
      } catch (error) {
        fail(error, "Could not add this product.");
      }
    },
    onSaveDetails: async (data: IUpdateProductRequest) => {
      try {
        await updateProduct.mutateAsync({ productId: requireId(), data });
        toast.success("Details saved.");
      } catch (error) {
        fail(error, "Could not save the details.");
      }
    },
    onPreviewOptions: async (data: ISaveProductOptionsRequest) => {
      try {
        return await previewOptions.mutateAsync({ productId: requireId(), data });
      } catch (error) {
        return fail(error, "Could not preview these options.");
      }
    },
    onSaveOptions: async (data: ISaveProductOptionsRequest) => {
      try {
        await saveOptions.mutateAsync({ productId: requireId(), data });
        toast.success("Options saved.");
      } catch (error) {
        fail(error, "Could not save the options.");
      }
    },
    onSaveVariants: async (data: IUpdateVariantsRequest) => {
      try {
        await updateVariants.mutateAsync({ productId: requireId(), data });
        toast.success("Variants saved.");
      } catch (error) {
        fail(error, "Could not save the variants.");
      }
    },
    onArchiveVariant: async (variantId: string) => {
      try {
        await archiveVariant.mutateAsync({ productId: requireId(), variantId });
        toast.success("Variant removed.");
      } catch (error) {
        fail(error, "Could not remove this variant.");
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
    onCancel: () => router.push(ROUTES.INVENTORY),
  };

  const pending: IProductEditorPending = {
    creating: createProduct.isPending,
    savingDetails: updateProduct.isPending,
    savingOptions: saveOptions.isPending,
    previewing: previewOptions.isPending,
    savingVariants: updateVariants.isPending || archiveVariant.isPending,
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
