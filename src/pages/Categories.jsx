import { useState, useEffect, useCallback } from "react";
import { Plus, Edit2, Trash2, Tag, X, RefreshCw, CheckCircle } from "lucide-react";
import { getCategories, createCategory, updateCategory, deleteCategory, getErrorMessage } from "../api/api";
function CategoryModal({
  category,
  onClose,
  onSaved
}) {
  const isEdit = Boolean(category);
  const [name, setName] = useState(category?.name ?? "");
  const [status, setStatus] = useState(category?.status ?? "Active");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
 const handleSave = async () => {
  setError("");

  if (!name.trim()) {
    setError("Category name is required");
    return;
  }

  setSaving(true);

  try {
    if (isEdit) {
      await updateCategory(category.id, {
        categoryName: name.trim(),
        status
      });
    } else {
      await createCategory({
        categoryName: name.trim(),
        status
      });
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
      <div className="w-full max-w-md rounded-2xl overflow-hidden" style={{
      background: "linear-gradient(160deg,#130d1e,#0d0a0f)",
      border: "1px solid rgba(201,168,76,0.2)"
    }}>

        <div className="flex items-center justify-between px-7 py-5" style={{
        borderBottom: "1px solid rgba(201,168,76,0.1)"
      }}>
          <div>
            <p className="text-xs tracking-[0.3em] uppercase mb-0.5" style={{
            color: "rgba(201,168,76,0.6)"
          }}>
              {isEdit ? "Edit" : "New"} Category
            </p>
            <h2 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "1.3rem",
            color: "#f5e6c8",
            fontWeight: 500
          }}>
              {isEdit ? "Update Category" : "Add Category"}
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
          {/* Name */}
          <div>
            <label className="block mb-1.5 text-xs tracking-widest uppercase" style={{
            color: "rgba(245,230,200,0.45)",
            fontWeight: 500
          }}>Category Name</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Rings" className="w-full px-4 py-2.5 rounded-lg text-sm outline-none" style={{
            background: "rgba(26,16,32,0.8)",
            border: "1px solid rgba(201,168,76,0.14)",
            color: "#f5e6c8",
            fontFamily: "'Jost', sans-serif"
          }} />
          </div>

          {/* Status */}
          <div>
            <label className="block mb-1.5 text-xs tracking-widest uppercase" style={{
            color: "rgba(245,230,200,0.45)",
            fontWeight: 500
          }}>Status</label>
            <div className="flex gap-3">
              {["Active", "Inactive"].map(opt => <button key={opt} type="button" onClick={() => setStatus(opt)} className="flex-1 py-2.5 rounded-lg text-sm transition-all" style={{
              fontFamily: "'Jost', sans-serif",
              fontWeight: 500,
              background: status === opt ? opt === "Active" ? "rgba(76,175,80,0.12)" : "rgba(192,57,43,0.1)" : "rgba(26,16,32,0.8)",
              color: status === opt ? opt === "Active" ? "#4caf50" : "#e74c3c" : "rgba(245,230,200,0.35)",
              border: `1px solid ${status === opt ? opt === "Active" ? "rgba(76,175,80,0.3)" : "rgba(192,57,43,0.25)" : "rgba(201,168,76,0.12)"}`
            }}>
                  {opt}
                </button>)}
            </div>
          </div>

          {error && <div className="px-4 py-3 rounded-lg text-xs" style={{
          background: "rgba(192,57,43,0.1)",
          border: "1px solid rgba(192,57,43,0.25)",
          color: "#e74c3c"
        }}>
              {error}
            </div>}
        </div>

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
            {isEdit ? "Update" : "Add Category"}
          </button>
        </div>
      </div>
    </div>;
}
export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const showSuccess = msg => {
    setSuccess(msg);
    setTimeout(() => setSuccess(""), 3000);
  };
  const fetchCats = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getCategories();
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchCats();
  }, [fetchCats]);
  const handleSaved = () => {
    setShowModal(false);
    setEditCat(null);
    showSuccess(editCat ? "Category updated" : "Category added");
    fetchCats();
  };
  const handleDelete = async id => {
    if (!window.confirm("Delete this category?")) return;
    try {
      await deleteCategory(id);
      showSuccess("Category deleted");
      fetchCats();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };
  const handleToggleStatus = async cat => {
    const newStatus = cat.status === "Active" ? "Inactive" : "Active";
    try {
      await updateCategory(cat.id, {
        ...cat,
        status: newStatus
      });
      showSuccess(`Category ${newStatus === "Active" ? "activated" : "deactivated"}`);
      fetchCats();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };
  return <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs tracking-[0.3em] uppercase mb-1" style={{
          color: "rgba(201,168,76,0.6)"
        }}>Organisation</p>
          <h1 style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: "1.75rem",
          color: "#f5e6c8",
          fontWeight: 500
        }}>Categories</h1>
        </div>
        <button onClick={() => {
        setEditCat(null);
        setShowModal(true);
      }} className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium self-start" style={{
        background: "linear-gradient(135deg,#b8932f,#e8c97d)",
        color: "#0d0a0f",
        fontFamily: "'Jost', sans-serif",
        fontWeight: 600,
        boxShadow: "0 3px 14px rgba(201,168,76,0.28)"
      }}>
          <Plus size={16} /> Add Category
        </button>
      </div>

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

      {error && <div className="flex items-center justify-between px-5 py-4 rounded-xl" style={{
      background: "rgba(192,57,43,0.08)",
      border: "1px solid rgba(192,57,43,0.2)"
    }}>
          <p className="text-sm" style={{
        color: "#e74c3c"
      }}>{error}</p>
          <button onClick={fetchCats} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg" style={{
        background: "rgba(192,57,43,0.12)",
        color: "#e74c3c"
      }}>
            <RefreshCw size={12} /> Retry
          </button>
        </div>}

      {loading ? <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <div key={i} className="rounded-xl h-44 animate-pulse" style={{
        background: "rgba(26,16,32,0.7)",
        border: "1px solid rgba(201,168,76,0.07)"
      }} />)}
        </div> : categories.length === 0 ? <p className="text-center py-16 text-sm" style={{
      color: "rgba(245,230,200,0.25)"
    }}>
          No categories yet. Add one to get started.
        </p> : <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {categories.map(cat => {
        const isActive = cat.status === "Active";
        return <div key={cat.id} className="rounded-xl p-5 transition-all" style={{
          background: "rgba(26,16,32,0.7)",
          border: `1px solid ${isActive ? "rgba(201,168,76,0.12)" : "rgba(245,230,200,0.05)"}`
        }}>
                <div className="flex items-start justify-between mb-4">
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{
              background: isActive ? "rgba(201,168,76,0.1)" : "rgba(245,230,200,0.04)",
              border: `1px solid ${isActive ? "rgba(201,168,76,0.25)" : "rgba(245,230,200,0.08)"}`
            }}>
                    <Tag size={18} style={{
                color: isActive ? "#c9a84c" : "rgba(245,230,200,0.2)"
              }} />
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs" style={{
              background: isActive ? "rgba(76,175,80,0.1)" : "rgba(192,57,43,0.08)",
              color: isActive ? "#4caf50" : "#e74c3c",
              border: `1px solid ${isActive ? "rgba(76,175,80,0.2)" : "rgba(192,57,43,0.2)"}`
            }}>
                    {cat.status}
                  </span>
                </div>

                <h3 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "1.1rem",
            color: isActive ? "#f5e6c8" : "rgba(245,230,200,0.4)",
            fontWeight: 500
          }}>
                  {cat.categoryName}
                </h3>
                {cat.productCount != null && <p className="text-xs mt-2" style={{
            color: "rgba(201,168,76,0.5)"
          }}>{cat.productCount} products</p>}

                <div className="flex items-center gap-2 mt-4 pt-4" style={{
            borderTop: "1px solid rgba(201,168,76,0.07)"
          }}>
                  <button onClick={() => {
              setEditCat(cat);
              setShowModal(true);
            }} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs transition-all" style={{
              background: "rgba(201,168,76,0.07)",
              color: "#c9a84c"
            }} onMouseEnter={e => e.currentTarget.style.background = "rgba(201,168,76,0.15)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(201,168,76,0.07)"}>
                    <Edit2 size={12} /> Edit
                  </button>
                  <button onClick={() => handleToggleStatus(cat)} className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs transition-all" style={{
              background: "rgba(245,230,200,0.04)",
              color: "rgba(245,230,200,0.4)"
            }} onMouseEnter={e => e.currentTarget.style.background = "rgba(245,230,200,0.08)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(245,230,200,0.04)"}>
                    {isActive ? "Deactivate" : "Activate"}
                  </button>
                  <button onClick={() => handleDelete(cat.id)} className="w-8 h-8 flex items-center justify-center rounded-lg transition-all" style={{
              background: "rgba(192,57,43,0.07)",
              color: "rgba(192,57,43,0.6)"
            }} onMouseEnter={e => e.currentTarget.style.background = "rgba(192,57,43,0.16)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(192,57,43,0.07)"}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>;
      })}
        </div>}

      {showModal && <CategoryModal category={editCat} onClose={() => {
      setShowModal(false);
      setEditCat(null);
    }} onSaved={handleSaved} />}
    </div>;
}
