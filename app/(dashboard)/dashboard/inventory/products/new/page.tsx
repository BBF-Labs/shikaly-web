"use client";

import { ProductEditor } from "@/components/product-editor/product-editor";
import { ProductEditorNotice, ProductEditorSkeleton } from "@/components/product-editor/product-editor-status";
import { useProductEditorActions } from "@/hooks/use-product-editor-actions";

export default function NewProductPage() {
  const editor = useProductEditorActions();

  if (editor.isLoading) return <ProductEditorSkeleton />;

  if (!editor.canManage) {
    return (
      <ProductEditorNotice
        title="You can't add products"
        description="Ask the store owner for permission to manage products."
        actionLabel="Back to inventory"
        onAction={editor.actions.onCancel}
      />
    );
  }

  return (
    <ProductEditor
      mode="create"
      categories={editor.categories}
      businessType={editor.businessType}
      capabilities={editor.capabilities}
      actions={editor.actions}
      pending={editor.pending}
      pendingPhotos={editor.pendingPhotos}
    />
  );
}
