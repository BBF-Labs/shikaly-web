"use client";

import { toast } from "sonner";

import { SuppliersView } from "@/components/dashboard";
import {
  useCreateSupplierMutation,
  useMergeSuppliersMutation,
  useSuppliersQuery,
  useUpdateSupplierMutation,
} from "@/hooks/use-inventory";
import { useProfileQuery } from "@/hooks/use-profile";
import type { ICreateSupplierRequest } from "@/interface";
import { describeRequestError } from "@/lib";

export default function SuppliersPage() {
  const profile = useProfileQuery();
  const suppliersQuery = useSuppliersQuery();
  const createSupplier = useCreateSupplierMutation();
  const updateSupplier = useUpdateSupplierMutation();
  const mergeSuppliers = useMergeSuppliersMutation();

  const handleCreate = async (body: ICreateSupplierRequest) => {
    try {
      const supplier = await createSupplier.mutateAsync(body);
      toast.success(`${supplier.name} is ready to use`);
    } catch (error) {
      toast.error(describeRequestError(error) || "Could not add the supplier");
      throw error;
    }
  };

  const handleUpdate = async (id: string, body: ICreateSupplierRequest) => {
    try {
      await updateSupplier.mutateAsync({ id, body });
      toast.success("Supplier updated");
    } catch (error) {
      toast.error(describeRequestError(error) || "Could not update the supplier");
      throw error;
    }
  };

  const handleMerge = async (targetId: string, sourceIds: string[]) => {
    try {
      const supplier = await mergeSuppliers.mutateAsync({ id: targetId, body: { source_ids: sourceIds } });
      toast.success(`Merged into ${supplier.name}`);
    } catch (error) {
      toast.error(describeRequestError(error) || "Could not merge the suppliers");
      throw error;
    }
  };

  return (
    <SuppliersView
      authorities={profile.data?.authorities}
      suppliers={suppliersQuery.data}
      isLoading={suppliersQuery.isLoading}
      onCreateSupplier={handleCreate}
      onUpdateSupplier={handleUpdate}
      onMergeSuppliers={handleMerge}
    />
  );
}
