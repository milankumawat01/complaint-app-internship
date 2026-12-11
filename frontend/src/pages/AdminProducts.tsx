
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Search,
  ImagePlus,
  X,
  Eye,
} from "lucide-react";

import Modal from "@/components/ui/modal";
import Confirm from "@/components/ui/confirm";
import { useToast } from "@/components/ui/toast";
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImage,
  type ProductFormData,
} from "@/services/products.service";

import { getUnits } from "@/services/units.service";
import type { Product, Unit } from "@/types/inventory.types";

const PAGE_SIZE = 100;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

function getErrorMessage(error: unknown): string {
  const err = error as {
    response?: { data?: { detail?: string } };
    message?: string;
  };

  return (
    err.response?.data?.detail ||
    err.message ||
    "Something went wrong. Please try again."
  );
}

function ProductImage({
  src,
  alt,
  className,
}: {
  src: string | null;
  alt: string;
  className: string;
}) {
  const [imageError, setImageError] = useState(false);

  if (!src || imageError) {
    return (
      <div
        className={`flex items-center justify-center bg-gray-100 text-gray-400 ${className}`}
      >
        <Package className="h-6 w-6" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      onError={() => setImageError(true)}
      className={className}
    />
  );
}

export default function AdminProducts() {
  const { showToast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [lowStockOnly, setLowStockOnly] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] =
    useState<Product | null>(null);

  const [deleteTarget, setDeleteTarget] =
    useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [unitId, setUnitId] = useState("");
  const [minStock, setMinStock] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState("");

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [productResponse, unitResponse] = await Promise.all([
        getProducts({
          search: search.trim() || undefined,
          low_stock: lowStockOnly || undefined,
          page: 1,
          page_size: PAGE_SIZE,
        }),
        getUnits(),
      ]);

      setProducts(productResponse.items);
      setUnits(unitResponse);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      showToast(message, "error");
    } finally {
      setLoading(false);
    }
  }, [search, lowStockOnly, showToast]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const resetForm = () => {
    setName("");
    setDescription("");
    setUnitId("");
    setMinStock("");
    setImageFile(null);
    setImagePreview("");
    setEditingProduct(null);
  };

  const openCreateModal = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setName(product.name);
    setDescription(product.description || "");
    setUnitId(String(product.unit.id));
    setMinStock(String(product.min_stock));
    setImageFile(null);
    setImagePreview("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (saving) return;
    setIsModalOpen(false);
    resetForm();
  };

  const handleImageChange = (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      showToast("Please select a valid image file.", "error");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      showToast("Image size must be 5 MB or less.", "error");
      event.target.value = "";
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const removeSelectedImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setImageFile(null);
    setImagePreview("");
  };

  const handleSave = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!name.trim()) {
      showToast("Product name is required.", "error");
      return;
    }

    if (!unitId) {
      showToast("Please select a unit.", "error");
      return;
    }

    const parsedMinStock = Number(minStock);

    if (
      minStock.trim() === "" ||
      !Number.isFinite(parsedMinStock) ||
      parsedMinStock < 0
    ) {
      showToast("Please enter a valid minimum stock.", "error");
      return;
    }

    const payload: ProductFormData = {
      name: name.trim(),
      description: description.trim(),
      unit_id: Number(unitId),
      min_stock: parsedMinStock,
    };

    try {
      setSaving(true);

      let savedProduct: Product;

      if (editingProduct) {
        savedProduct = await updateProduct(editingProduct.id, payload);
      } else {
        savedProduct = await createProduct(payload);
      }

      if (imageFile) {
        savedProduct = await uploadProductImage(
          savedProduct.id,
          imageFile,
        );
      }

      showToast(
        editingProduct
          ? "Product updated successfully."
          : "Product created successfully.",
        "success",
      );

      setIsModalOpen(false);
      resetForm();
      await loadData();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      setDeleting(true);

      await deleteProduct(deleteTarget.id);

      showToast("Product deleted successfully.", "success");
      setDeleteTarget(null);

      await loadData();
    } catch (err) {
      showToast(getErrorMessage(err), "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="w-full space-y-5 p-4 sm:space-y-6 sm:p-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900">
            <Package className="h-7 w-7" />
            Products
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Manage inventory products, stock levels and product images.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => void loadData()}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-white hover:opacity-90"
          >
            <Plus className="h-4 w-4" />
            Add Product
          </button>
        </div>
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products..."
            className="w-full rounded-lg border border-gray-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/10"
          />
        </div>

        <label className="flex cursor-pointer items-center gap-2 text-sm text-gray-700">
          <input
            type="checkbox"
            checked={lowStockOnly}
            onChange={(event) => setLowStockOnly(event.target.checked)}
            className="h-4 w-4 rounded border-gray-300"
          />
          Show low-stock products only
        </label>
      </div>

      {/* Product table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {error && !loading && products.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => void loadData()}
              className="mt-3 text-sm font-medium text-primary hover:underline"
            >
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className="p-12 text-center text-sm text-gray-500">
            Loading products...
          </div>
        ) : products.length === 0 ? (
          <div className="p-12 text-center">
            <Package className="mx-auto h-10 w-10 text-gray-300" />
            <p className="mt-3 font-medium text-gray-700">
              No products found
            </p>
            <p className="mt-1 text-sm text-gray-500">
              Add a product or change your search filters.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                  <tr>
                    <th className="px-5 py-4 font-semibold">Product</th>
                    <th className="px-5 py-4 font-semibold">Unit</th>
                    <th className="px-5 py-4 font-semibold">Current Stock</th>
                    <th className="px-5 py-4 font-semibold">Minimum Stock</th>
                    <th className="px-5 py-4 font-semibold">Stock Status</th>
                    <th className="px-5 py-4 text-right font-semibold">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-50">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <ProductImage
                            src={product.image_url}
                            alt={product.name}
                            className="h-11 w-11 shrink-0 rounded-lg border border-gray-200 object-cover"
                          />

                          <div>
                            <p className="font-medium text-gray-900">
                              {product.name}
                            </p>
                            <p className="mt-0.5 max-w-xs truncate text-xs text-gray-500">
                              {product.description || "No description"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {product.unit?.name || "-"}
                      </td>

                      <td className="px-5 py-4 font-semibold text-gray-900">
                        {product.stock}{" "}
                        <span className="font-normal text-gray-500">
                          {product.unit?.short_name}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-gray-600">
                        {product.min_stock}{" "}
                        <span className="text-gray-400">
                          {product.unit?.short_name}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {product.is_low ? (
                          <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                            In Stock
                          </span>
                        )}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex justify-end gap-2">
                          {/* Product Details */}
                          <Link
                            to={`/admin/products/${product.id}`}
                            title="View product details"
                            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 hover:text-blue-600"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>

                          {/* Edit */}
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            title="Edit product"
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>

                          {/* Delete */}
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(product)}
                            title="Delete product"
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile cards */}
            <div className="divide-y divide-gray-100 md:hidden">
              {products.map((product) => (
                <div key={product.id} className="space-y-3 p-4">
                  <div className="flex items-start gap-3">
                    <ProductImage
                      src={product.image_url}
                      alt={product.name}
                      className="h-14 w-14 shrink-0 rounded-lg border border-gray-200 object-cover"
                    />

                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-gray-900">
                        {product.name}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {product.description || "No description"}
                      </p>
                      <div className="mt-2">
                        {product.is_low ? (
                          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-semibold text-amber-700">
                            Low Stock
                          </span>
                        ) : (
                          <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
                            In Stock
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-lg bg-gray-50 p-3 text-sm">
                    <div>
                      <p className="text-xs text-gray-500">Current Stock</p>
                      <p className="mt-1 font-semibold text-gray-900">
                        {product.stock} {product.unit?.short_name}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Minimum Stock</p>
                      <p className="mt-1 font-semibold text-gray-900">
                        {product.min_stock} {product.unit?.short_name}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2">
                    {/* Product Details */}
                    <Link
                      to={`/admin/products/${product.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:bg-gray-50"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Details
                    </Link>

                    {/* Edit */}
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-blue-600"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>

                    {/* Delete */}
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(product)}
                      className="inline-flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <p className="text-xs text-gray-500">
        Showing {products.length} product(s).
      </p>

      {/* Create / Edit modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={closeModal}
        title={editingProduct ? "Edit Product" : "Add Product"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Product Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter product name"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Description
            </label>
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="Enter product description"
              rows={3}
              className="w-full resize-none rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Unit <span className="text-red-500">*</span>
            </label>
            <select
              value={unitId}
              onChange={(event) => setUnitId(event.target.value)}
              required
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-primary"
            >
              <option value="">Select unit</option>
              {units.map((unit) => (
                <option key={unit.id} value={unit.id}>
                  {unit.name} ({unit.short_name})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Minimum Stock <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={minStock}
              onChange={(event) => setMinStock(event.target.value)}
              placeholder="Enter minimum stock"
              required
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-primary"
            />
            <p className="mt-1 text-xs text-gray-500">
              A low-stock alert appears when current stock reaches this level.
            </p>
          </div>

          {/* Product Image */}
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">
              Product Image
            </label>

            {imagePreview ? (
              <div className="mb-3 flex items-center gap-3">
                <img
                  src={imagePreview}
                  alt="Selected product preview"
                  className="h-20 w-20 rounded-lg border border-gray-200 object-cover"
                />

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs text-gray-600">
                    {imageFile?.name}
                  </p>
                  <button
                    type="button"
                    onClick={removeSelectedImage}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-red-600 hover:underline"
                  >
                    <X className="h-3.5 w-3.5" />
                    Remove image
                  </button>
                </div>
              </div>
            ) : editingProduct?.image_url ? (
              <div className="mb-3 flex items-center gap-3">
                <ProductImage
                  src={editingProduct.image_url}
                  alt={editingProduct.name}
                  className="h-20 w-20 rounded-lg border border-gray-200 object-cover"
                />
                <span className="text-xs text-gray-500">
                  Current product image
                </span>
              </div>
            ) : null}

            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-gray-300 px-4 py-4 text-sm text-gray-600 hover:bg-gray-50">
              <ImagePlus className="h-5 w-5" />
              {imageFile ? "Choose another image" : "Choose an image"}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>

            <p className="mt-1 text-xs text-gray-500">
              Image formats only. Maximum size: 5 MB.
            </p>
          </div>

          <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
            <button
              type="button"
              onClick={closeModal}
              disabled={saving}
              className="rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingProduct
                  ? "Update Product"
                  : "Create Product"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Confirm
        isOpen={Boolean(deleteTarget)}
        title="Delete Product"
        message={`Are you sure you want to delete "${deleteTarget?.name || ""}"? This action cannot be undone.`}
        confirmText={deleting ? "Deleting..." : "Delete"}
        cancelText="Cancel"
        onConfirm={() => void handleDelete()}
        onCancel={() => {
          if (!deleting) setDeleteTarget(null);
        }}
      />
    </div>
  );
}
