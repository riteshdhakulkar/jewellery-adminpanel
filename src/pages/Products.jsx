import { useState, useEffect, useCallback, useRef } from "react";
import { Plus, Search, Edit2, Trash2, Package, X, ChevronDown, ImageIcon, RefreshCw, CheckCircle } from "lucide-react";
import { getProducts, createProduct, updateProduct, deleteProduct, getCategories, getSubCategories, getErrorMessage, BASE_URL } from "../api/api";
// Static/image files are served from the server root, not under /api
const IMG_BASE = BASE_URL.replace(/\/api\/?$/, "");

// ── Shared field components ───────────────────────────────────────────────────

function SelectField({
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled = false
}) {
  return <div>
      <label className="block mb-1.5 text-xs tracking-widest uppercase" style={{
      color: "rgba(245,230,200,0.45)",
      fontWeight: 500
    }}>{label}</label>
      <div className="relative">
        <select value={value} onChange={e => onChange(e.target.value)} disabled={disabled} className="w-full appearance-none px-4 py-2.5 rounded-lg text-sm outline-none transition-all" style={{
        background: "rgba(26,16,32,0.8)",
        border: "1px solid rgba(201,168,76,0.14)",
        color: value ? "#f5e6c8" : "rgba(245,230,200,0.3)",
        fontFamily: "'Jost', sans-serif",
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? "not-allowed" : "pointer"
      }}>
          <option value="">{placeholder}</option>
          {options.map(o => <option key={o.id} value={String(o.id)} style={{
          background: "#1a1020",
          color: "#f5e6c8"
        }}>
              {o.name}
            </option>)}
        </select>
        <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{
        color: "rgba(201,168,76,0.5)"
      }} />
      </div>
    </div>;
}
function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text"
}) {
  const [focused, setFocused] = useState(false);
  return <div>
      <label className="block mb-1.5 text-xs tracking-widest uppercase" style={{
      color: "rgba(245,230,200,0.45)",
      fontWeight: 500
    }}>{label}</label>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} className="w-full px-4 py-2.5 rounded-lg text-sm outline-none transition-all" style={{
      background: "rgba(26,16,32,0.8)",
      border: focused ? "1px solid rgba(201,168,76,0.5)" : "1px solid rgba(201,168,76,0.14)",
      color: "#f5e6c8",
      fontFamily: "'Jost', sans-serif",
      boxShadow: focused ? "0 0 0 3px rgba(201,168,76,0.06)" : "none"
    }} />
    </div>;
}

// ── Product Modal ─────────────────────────────────────────────────────────────

function ProductModal({
  product,
  categories,
  onClose,
  onSaved
}) {
  const isEdit = Boolean(product);

  // Form state uses exact Spring Boot field names
  const [productName, setProductName] = useState(product?.productName ?? "");
  const [categoryId, setCategoryId] = useState(product?.category?.id ? String(product.category.id) : "");
  const [subCategoryId, setSubCategoryId] = useState(product?.subCategory?.id ? String(product.subCategory.id) : "");
  const [originalPrice, setOriginalPrice] = useState(product?.originalPrice ?? "");
  const [offerPrice, setOfferPrice] = useState(product?.offerPrice ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [status, setStatus] = useState(product?.status ?? "Active");
  const [subcategories, setSubcategories] = useState([]);
  const [loadingSubs, setLoadingSubs] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(product?.productImage ? `${IMG_BASE}/${product.productImage}` : null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef(null);

  // When category changes, reload subcategories and clear sub selection
  useEffect(() => {
    if (!categoryId) {
      setSubcategories([]);
      setSubCategoryId("");
      return;
    }
    setLoadingSubs(true);
    getSubCategories().then(data => {
      const list = Array.isArray(data) ? data : [];
      setSubcategories(list.filter(s => String(s.category?.id) === String(categoryId)));
    }).catch(() => setSubcategories([])).finally(() => setLoadingSubs(false));
  }, [categoryId]);
  const handleFileChange = e => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };
  const handleSave = async () => {
    setError("");
    if (!productName.trim()) {
      setError("Product name is required");
      return;
    }
    if (!categoryId) {
      setError("Please select a category");
      return;
    }
    if (!offerPrice) {
      setError("Offer price is required");
      return;
    }
    setSaving(true);
    try {
      if (isEdit) {
        // Backend's PUT /products/{id} is `updateProduct(@RequestBody Product product)` —
        // it expects a plain JSON body, NOT multipart/form-data, and has no file-upload
        // parameter at all. Sending FormData here was silently rejected by Spring, which
        // is why updates (including a status-only change) never worked.
        // We also must include the existing productImage path, since the service does
        // existingProduct.setProductImage(product.getProductImage()) — omitting it would
        // null out the image reference on every update.
        const payload = {
          productName: productName.trim(),
          productImage: product.productImage,
          category: { id: Number(categoryId) },
          subCategory: subCategoryId ? { id: Number(subCategoryId) } : null,
          originalPrice: Number(originalPrice),
          offerPrice: Number(offerPrice),
          description,
          status
        };
        await updateProduct(product.id, payload);
      } else {
        // Backend's POST /products is `addProduct(@RequestParam ...)` — multipart/form-data
        // with these exact field names, image required. This path already works.
        const fd = new FormData();
        fd.append("productName", productName.trim());
        fd.append("categoryId", categoryId);
        fd.append("subCategoryId", subCategoryId);
        fd.append("originalPrice", originalPrice);
        fd.append("offerPrice", offerPrice);
        fd.append("description", description);
        fd.append("status", status);
        if (imageFile) fd.append("productImage", imageFile);
        await createProduct(fd);
      }
      onSaved();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };
  return <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{
    background: "rgba(0,0,0,0.75)",
    backdropFilter: "blur(4px)"
  }}>
      <div className="w-full max-w-2xl rounded-2xl overflow-hidden" style={{
      background: "linear-gradient(160deg,#130d1e,#0d0a0f)",
      border: "1px solid rgba(201,168,76,0.2)",
      maxHeight: "90vh",
      overflowY: "auto"
    }}>

        {/* Header */}
        <div className="flex items-center justify-between px-7 py-5" style={{
        borderBottom: "1px solid rgba(201,168,76,0.1)"
      }}>
          <div>
            <p className="text-xs tracking-[0.3em] uppercase mb-0.5" style={{
            color: "rgba(201,168,76,0.6)"
          }}>
              {isEdit ? "Edit Product" : "New Product"}
            </p>
            <h2 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "1.3rem",
            color: "#f5e6c8",
            fontWeight: 500
          }}>
              {isEdit ? "Update Details" : "Add to Collection"}
            </h2>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-full" style={{
          background: "rgba(245,230,200,0.05)",
          color: "rgba(245,230,200,0.4)"
        }}>
            <X size={15} />
          </button>
        </div>

        <div className="px-7 py-6 space-y-5">

          {/* Image upload */}
          <div>
            <label className="block mb-1.5 text-xs tracking-widest uppercase" style={{
            color: "rgba(245,230,200,0.45)",
            fontWeight: 500
          }}>Product Image</label>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

            {imagePreview ? <div className="relative rounded-lg overflow-hidden" style={{
            height: "180px"
          }}>
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 flex items-end justify-between p-3" style={{
              background: "linear-gradient(transparent,rgba(0,0,0,0.6))"
            }}>
                  <span className="text-xs" style={{
                color: "rgba(255,255,255,0.7)"
              }}>
                    {imageFile ? imageFile.name : "Current image"}
                  </span>
                  <button onClick={() => fileInputRef.current?.click()} className="px-3 py-1.5 rounded-lg text-xs" style={{
                background: "rgba(201,168,76,0.9)",
                color: "#0d0a0f",
                fontWeight: 600
              }}>
                    Change
                  </button>
                </div>
              </div> : <div onClick={() => fileInputRef.current?.click()} className="flex items-center justify-center rounded-lg py-10 cursor-pointer transition-all" style={{
            border: "1.5px dashed rgba(201,168,76,0.2)",
            background: "rgba(201,168,76,0.02)"
          }} onMouseEnter={e => e.currentTarget.style.borderColor = "rgba(201,168,76,0.4)"} onMouseLeave={e => e.currentTarget.style.borderColor = "rgba(201,168,76,0.2)"}>
                <div className="flex flex-col items-center gap-2 pointer-events-none">
                  <div className="w-12 h-12 rounded-full flex items-center justify-center" style={{
                background: "rgba(201,168,76,0.08)",
                border: "1px solid rgba(201,168,76,0.2)"
              }}>
                    <ImageIcon size={20} style={{
                  color: "#c9a84c"
                }} />
                  </div>
                  <p className="text-sm" style={{
                color: "rgba(245,230,200,0.4)"
              }}>Click to upload product image</p>
                  <p className="text-xs" style={{
                color: "rgba(245,230,200,0.2)"
              }}>PNG, JPG, WEBP — up to 5 MB</p>
                </div>
              </div>}
          </div>

          {/* productName */}
          <TextField label="Product Name" value={productName} onChange={setProductName} placeholder="e.g. Solitaire Diamond Ring" />

          {/* Category + SubCategory */}
          <div className="grid grid-cols-2 gap-4">
            <SelectField label="Category" value={categoryId} onChange={v => {
            setCategoryId(v);
            setSubCategoryId("");
          }} options={categories.map(c => ({ id: c.id, name: c.categoryName }))} placeholder="Select category" />
            <SelectField label="Sub Category" value={subCategoryId} onChange={setSubCategoryId} options={subcategories.map(s => ({ id: s.id, name: s.subCategoryName }))} placeholder={loadingSubs ? "Loading..." : categoryId ? "Select subcategory" : "Select category first"} disabled={!categoryId || loadingSubs} />
          </div>

          {/* originalPrice + offerPrice */}
          <div className="grid grid-cols-2 gap-4">
            <TextField label="Original Price (₹)" value={originalPrice} onChange={setOriginalPrice} placeholder="85000" type="number" />
            <TextField label="Offer Price (₹)" value={offerPrice} onChange={setOfferPrice} placeholder="72000" type="number" />
          </div>

          {/* description */}
          <div>
            <label className="block mb-1.5 text-xs tracking-widest uppercase" style={{
            color: "rgba(245,230,200,0.45)",
            fontWeight: 500
          }}>Description</label>
            <textarea rows={4} value={description} onChange={e => setDescription(e.target.value)} placeholder="Metal type, stone details, occasion, weight..." className="w-full px-4 py-3 rounded-lg text-sm outline-none resize-none" style={{
            background: "rgba(26,16,32,0.8)",
            border: "1px solid rgba(201,168,76,0.14)",
            color: "#f5e6c8",
            fontFamily: "'Jost', sans-serif",
            fontWeight: 300,
            lineHeight: 1.7
          }} />
          </div>

          {/* status */}
          <div>
            <label className="block mb-1.5 text-xs tracking-widest uppercase" style={{
            color: "rgba(245,230,200,0.45)",
            fontWeight: 500
          }}>Status</label>
            <div className="flex gap-3">
              {["Active", "Draft", "Out of Stock"].map(opt => <button key={opt} type="button" onClick={() => setStatus(opt)} className="flex-1 py-2.5 rounded-lg text-xs transition-all" style={{
              fontFamily: "'Jost', sans-serif",
              fontWeight: 500,
              background: status === opt ? "rgba(201,168,76,0.12)" : "rgba(26,16,32,0.8)",
              color: status === opt ? "#c9a84c" : "rgba(245,230,200,0.35)",
              border: `1px solid ${status === opt ? "rgba(201,168,76,0.35)" : "rgba(201,168,76,0.1)"}`
            }}>
                  {opt}
                </button>)}
            </div>
          </div>

          {/* inline error */}
          {error && <div className="px-4 py-3 rounded-lg text-xs" style={{
          background: "rgba(192,57,43,0.1)",
          border: "1px solid rgba(192,57,43,0.25)",
          color: "#e74c3c"
        }}>
              {error}
            </div>}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-7 py-5" style={{
        borderTop: "1px solid rgba(201,168,76,0.08)"
      }}>
          <button onClick={onClose} className="px-5 py-2.5 rounded-lg text-sm" style={{
          background: "rgba(245,230,200,0.05)",
          color: "rgba(245,230,200,0.5)",
          border: "1px solid rgba(245,230,200,0.08)"
        }}>
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving} className="px-6 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2" style={{
          background: "linear-gradient(135deg,#b8932f,#e8c97d)",
          color: "#0d0a0f",
          fontFamily: "'Jost', sans-serif",
          fontWeight: 600,
          boxShadow: "0 3px 14px rgba(201,168,76,0.3)",
          opacity: saving ? 0.7 : 1
        }}>
            {saving && <div className="w-3.5 h-3.5 rounded-full border-2 animate-spin" style={{
            borderColor: "rgba(0,0,0,0.3)",
            borderTopColor: "transparent"
          }} />}
            {isEdit ? "Update Product" : "Add Product"}
          </button>
        </div>
      </div>
    </div>;
}

// ── Products Page ─────────────────────────────────────────────────────────────

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [search, setSearch] = useState("");
  const showSuccess = msg => {
    setSuccess(msg);
    setTimeout(() => setSuccess(""), 3000);
  };
  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [prods, cats] = await Promise.all([getProducts(), getCategories()]);
      setProducts(Array.isArray(prods) ? prods : []);
      setCategories(Array.isArray(cats) ? cats : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchAll();
  }, [fetchAll]);
  const handleSaved = () => {
    setShowModal(false);
    setEditProduct(null);
    showSuccess(editProduct ? "Product updated successfully" : "Product added successfully");
    fetchAll();
  };
  const handleDelete = async id => {
    if (!window.confirm("Delete this product? This cannot be undone.")) return;
    try {
      await deleteProduct(id);
      showSuccess("Product deleted");
      fetchAll();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  // Search against Spring Boot field names
  const filtered = products.filter(p => {
    const q = search.toLowerCase();
    return (p.productName ?? "").toLowerCase().includes(q) || (p.category?.categoryName ?? "").toLowerCase().includes(q);
  });
  return <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.3em] uppercase mb-1" style={{
          color: "rgba(201,168,76,0.6)"
        }}>Inventory</p>
          <h1 style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: "1.75rem",
          color: "#f5e6c8",
          fontWeight: 500
        }}>
            Products
          </h1>
        </div>
        <button onClick={() => {
        setEditProduct(null);
        setShowModal(true);
      }} className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium self-start" style={{
        background: "linear-gradient(135deg,#b8932f,#e8c97d)",
        color: "#0d0a0f",
        fontFamily: "'Jost', sans-serif",
        fontWeight: 600,
        boxShadow: "0 3px 14px rgba(201,168,76,0.28)"
      }}>
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Success banner */}
      {success && <div className="flex items-center gap-2 px-4 py-3 rounded-lg" style={{
      background: "rgba(76,175,80,0.1)",
      border: "1px solid rgba(76,175,80,0.25)"
    }}>
          <CheckCircle size={14} style={{
        color: "#4caf50",
        flexShrink: 0
      }} />
          <span className="text-xs" style={{
        color: "#4caf50"
      }}>{success}</span>
        </div>}

      {/* Error banner */}
      {error && <div className="flex items-center justify-between px-5 py-4 rounded-xl" style={{
      background: "rgba(192,57,43,0.08)",
      border: "1px solid rgba(192,57,43,0.2)"
    }}>
          <p className="text-sm" style={{
        color: "#e74c3c"
      }}>{error}</p>
          <button onClick={fetchAll} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg" style={{
        background: "rgba(192,57,43,0.12)",
        color: "#e74c3c"
      }}>
            <RefreshCw size={12} /> Retry
          </button>
        </div>}

      {/* Search */}
      <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg max-w-sm" style={{
      background: "rgba(26,16,32,0.8)",
      border: "1px solid rgba(201,168,76,0.12)"
    }}>
        <Search size={15} style={{
        color: "rgba(201,168,76,0.5)",
        flexShrink: 0
      }} />
        <input type="text" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} className="bg-transparent outline-none text-sm flex-1" style={{
        color: "#f5e6c8",
        fontFamily: "'Jost', sans-serif",
        fontWeight: 300
      }} />
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{
      border: "1px solid rgba(201,168,76,0.1)"
    }}>
        <div className="px-6 py-4 flex items-center gap-2" style={{
        background: "rgba(26,16,32,0.8)",
        borderBottom: "1px solid rgba(201,168,76,0.08)"
      }}>
          <Package size={15} style={{
          color: "#c9a84c"
        }} />
          <span className="text-sm font-medium" style={{
          color: "#f5e6c8"
        }}>
            {loading ? "Loading..." : `${filtered.length} Products`}
          </span>
        </div>

        <div style={{
        background: "rgba(13,10,15,0.6)",
        overflowX: "auto"
      }}>
          {loading ? <div className="flex items-center justify-center py-16">
              <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{
            borderColor: "rgba(201,168,76,0.2)",
            borderTopColor: "#c9a84c"
          }} />
            </div> : <table className="w-full text-sm min-w-[820px]">
              <thead>
                <tr style={{
              borderBottom: "1px solid rgba(201,168,76,0.07)"
            }}>
                  {["Image", "Product Name", "Category", "Sub Category", "Original Price", "Offer Price", "Status", "Actions"].map(h => <th key={h} className="text-left px-5 py-3 text-xs tracking-widest uppercase whitespace-nowrap" style={{
                color: "rgba(201,168,76,0.45)",
                fontWeight: 500
              }}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? <tr>
                    <td colSpan={8} className="text-center py-12 text-sm" style={{
                color: "rgba(245,230,200,0.25)"
              }}>
                      No products found
                    </td>
                  </tr> : filtered.map(p => <tr key={p.id} className="transition-colors" style={{
              borderBottom: "1px solid rgba(201,168,76,0.05)"
            }} onMouseEnter={e => e.currentTarget.style.background = "rgba(201,168,76,0.025)"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>

                    {/* Image — uses productImage field from Spring Boot */}
                    <td className="px-5 py-3">
                      {p.productImage ? <img src={`${IMG_BASE}/${p.productImage}`} alt={p.productName} className="w-10 h-10 rounded-lg object-cover" style={{
                  border: "1px solid rgba(201,168,76,0.15)"
                }} onError={e => {
                  e.currentTarget.style.display = "none";
                }} /> : <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{
                  background: "rgba(201,168,76,0.06)",
                  border: "1px solid rgba(201,168,76,0.1)"
                }}>
                          <ImageIcon size={14} style={{
                    color: "rgba(201,168,76,0.35)"
                  }} />
                        </div>}
                    </td>

                    {/* productName */}
                    <td className="px-5 py-4 font-medium" style={{
                color: "#f5e6c8"
              }}>
                      {p.productName}
                    </td>

                    {/* category returned as nested object by Spring Boot */}
                    <td className="px-5 py-4" style={{
                color: "rgba(245,230,200,0.5)"
              }}>
                      {p.category?.categoryName ?? "—"}
                    </td>

                    {/* subCategory returned as nested object by Spring Boot */}
                    <td className="px-5 py-4" style={{
                color: "rgba(245,230,200,0.4)"
              }}>
                      {p.subCategory?.subCategoryName ?? "—"}
                    </td>

                    {/* originalPrice */}
                    <td className="px-5 py-4 line-through" style={{
                color: "rgba(245,230,200,0.3)"
              }}>
                      ₹{Number(p.originalPrice ?? 0).toLocaleString("en-IN")}
                    </td>

                    {/* offerPrice */}
                    <td className="px-5 py-4 font-medium" style={{
                color: "#c9a84c"
              }}>
                      ₹{Number(p.offerPrice ?? 0).toLocaleString("en-IN")}
                    </td>

                    {/* status */}
                    <td className="px-5 py-4">
                      <span className="px-2.5 py-1 rounded-full text-xs" style={{
                  background: p.status === "Active" ? "rgba(76,175,80,0.12)" : "rgba(245,230,200,0.06)",
                  color: p.status === "Active" ? "#4caf50" : "rgba(245,230,200,0.4)",
                  border: `1px solid ${p.status === "Active" ? "rgba(76,175,80,0.2)" : "rgba(245,230,200,0.1)"}`
                }}>
                        {p.status}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button onClick={() => {
                    setEditProduct(p);
                    setShowModal(true);
                  }} className="w-7 h-7 flex items-center justify-center rounded-lg transition-all" style={{
                    background: "rgba(201,168,76,0.08)",
                    color: "#c9a84c"
                  }} onMouseEnter={e => e.currentTarget.style.background = "rgba(201,168,76,0.18)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(201,168,76,0.08)"}>
                          <Edit2 size={12} />
                        </button>
                        <button onClick={() => handleDelete(p.id)} className="w-7 h-7 flex items-center justify-center rounded-lg transition-all" style={{
                    background: "rgba(192,57,43,0.08)",
                    color: "rgba(192,57,43,0.7)"
                  }} onMouseEnter={e => e.currentTarget.style.background = "rgba(192,57,43,0.18)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(192,57,43,0.08)"}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>)}
              </tbody>
            </table>}
        </div>
      </div>

      {showModal && <ProductModal product={editProduct} categories={categories} onClose={() => {
      setShowModal(false);
      setEditProduct(null);
    }} onSaved={handleSaved} />}
    </div>;
}