"use client";

import { useParams } from "next/navigation";

import { ProductEditor } from "@/components/product-editor/product-editor";
import { ProductEditorNotice, ProductEditorSkeleton } from "@/components/product-editor/product-editor-status";
import { useProductEditorActions } from "@/hooks/use-product-editor-actions";

export default function EditProductPage() {
  const { productId } = useParams<{ productId: string }>();
  const editor = useProductEditorActions(productId);

  if (editor.isLoading) return <ProductEditorSkeleton />;

  if (editor.isMissing || !editor.product) {
    return (
      <ProductEditorNotice
        title="Product not found"
        description="It may have been removed, or it belongs to another business."
        actionLabel="Back to inventory"
        onAction={editor.actions.onCancel}
      />
    );
  }

  if (!editor.canManage) {
    return (
      <ProductEditorNotice
        title="You can't edit products"
        description="Ask the store owner for permission to manage products."
        actionLabel="Back to inventory"
        onAction={editor.actions.onCancel}
      />
    );
  }

  return (
    <ProductEditor
      mode="edit"
      product={editor.product}
      categories={editor.categories}
      businessType={editor.businessType}
      capabilities={editor.capabilities}
      actions={editor.actions}
      pending={editor.pending}
      pendingPhotos={editor.pendingPhotos}
    />
  );
}
