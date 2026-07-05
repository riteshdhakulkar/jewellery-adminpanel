import { useState, useEffect, useCallback } from "react";
import { Plus, Edit2, Trash2, Layers, X, ChevronDown, RefreshCw, CheckCircle } from "lucide-react";
import { getSubCategories, createSubCategory, updateSubCategory, deleteSubCategory, getCategories, getErrorMessage } from "../api/api";

function SubCatModal({
  subcat,
  categories,
  onClose,
  onSaved
}) {
  const isEdit = Boolean(subcat);
  const [name, setName] = useState(subcat?.subCategoryName ?? "");
  const [categoryId, setCategoryId] = useState(
    subcat?.category?.id ? String(subcat.category.id) : ""
  );
  const [status, setStatus] = useState(subcat?.status ?? "Active");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSave = async () => {
    setError("");
    if (!name.trim()) {
      setError("Sub category name is required");
      return;
    }
    if (!categoryId) {
      setError("Please select a parent category");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        subCategoryName: name.trim(),
        category: {
          id: Number(categoryId)
        },
        status
      };

      if (isEdit) {
        await updateSubCategory(subcat.id, payload);
      } else {
        await createSubCategory(payload);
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
              {isEdit ? "Edit" : "New"} Sub Category
            </p>
            <h2 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "1.3rem",
            color: "#f5e6c8",
            fontWeight: 500
          }}>
              {isEdit ? "Update Sub Category" : "Add Sub Category"}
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
          {/* Parent category */}
          <div>
            <label className="block mb-1.5 text-xs tracking-widest uppercase" style={{
            color: "rgba(245,230,200,0.45)",
            fontWeight: 500
          }}>Parent Category</label>
            <div className="relative">
             <select
  value={categoryId}
  onChange={e => setCategoryId(e.target.value)}
  className="w-full appearance-none px-4 py-2.5 rounded-lg text-sm outline-none"
  style={{
    background: "rgba(26,16,32,0.8)",
    border: "1px solid rgba(201,168,76,0.14)",
    color: categoryId ? "#f5e6c8" : "rgba(245,230,200,0.3)",
    fontFamily: "'Jost', sans-serif"
  }}
>
  <option value="">Select parent category</option>

  {categories.map(c => (
    <option
      key={c.id}
      value={String(c.id)}
      style={{
        background: "#1a1020",
        color: "#f5e6c8"
      }}
    >
      {c.categoryName}
    </option>
  ))}
</select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" style={{
              color: "rgba(201,168,76,0.5)"
            }} />
            </div>
          </div>

          {/* Name */}
          <div>
            <label className="block mb-1.5 text-xs tracking-widest uppercase" style={{
            color: "rgba(245,230,200,0.45)",
            fontWeight: 500
          }}>Sub Category Name</label>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Engagement Rings" className="w-full px-4 py-2.5 rounded-lg text-sm outline-none" style={{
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
            {isEdit ? "Update" : "Add Sub Category"}
          </button>
        </div>
      </div>
    </div>;
}

export default function SubCategories() {
  const [subcats, setSubcats] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editSub, setEditSub] = useState(null);
  const [filterCatId, setFilterCatId] = useState("All");

  const showSuccess = msg => {
    setSuccess(msg);
    setTimeout(() => setSuccess(""), 3000);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [subs, cats] = await Promise.all([getSubCategories(), getCategories()]);
      setSubcats(Array.isArray(subs) ? subs : []);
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
    setEditSub(null);
    showSuccess(editSub ? "Sub category updated" : "Sub category added");
    fetchAll();
  };

  const handleDelete = async id => {
    if (!window.confirm("Delete this sub category?")) return;
    try {
      await deleteSubCategory(id);
      showSuccess("Sub category deleted");
      fetchAll();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleToggleStatus = async sub => {
    const newStatus = sub.status === "Active" ? "Inactive" : "Active";
    try {
      await updateSubCategory(sub.id, {
        subCategoryName: sub.subCategoryName,
        category: { id: sub.category?.id },
        status: newStatus
      });
      showSuccess(`Sub category ${newStatus === "Active" ? "activated" : "deactivated"}`);
      fetchAll();
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const filtered = filterCatId === "All" ? subcats : subcats.filter(s => String(s.category?.id) === String(filterCatId));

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
        }}>Sub Categories</h1>
        </div>
        <button onClick={() => {
        setEditSub(null);
        setShowModal(true);
      }} className="flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium self-start" style={{
        background: "linear-gradient(135deg,#b8932f,#e8c97d)",
        color: "#0d0a0f",
        fontFamily: "'Jost', sans-serif",
        fontWeight: 600,
        boxShadow: "0 3px 14px rgba(201,168,76,0.28)"
      }}>
          <Plus size={16} /> Add Sub Category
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
          <button onClick={fetchAll} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg" style={{
        background: "rgba(192,57,43,0.12)",
        color: "#e74c3c"
      }}>
            <RefreshCw size={12} /> Retry
          </button>
        </div>}

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {["All", ...categories].map(item => {
        const id = typeof item === "string" ? "All" : String(item.id);
        const label = typeof item === "string" ? "All" : item.categoryName;
        const active = filterCatId === id;
        return <button key={id} onClick={() => setFilterCatId(id)} className="px-4 py-1.5 rounded-full text-xs transition-all" style={{
          fontFamily: "'Jost', sans-serif",
          fontWeight: 500,
          background: active ? "rgba(201,168,76,0.15)" : "rgba(245,230,200,0.04)",
          color: active ? "#c9a84c" : "rgba(245,230,200,0.35)",
          border: `1px solid ${active ? "rgba(201,168,76,0.3)" : "rgba(245,230,200,0.08)"}`
        }}>
              {label}
            </button>;
      })}
      </div>

      {/* Table */}
      <div className="rounded-xl overflow-hidden" style={{
      border: "1px solid rgba(201,168,76,0.1)"
    }}>
        <div className="px-6 py-4 flex items-center gap-2" style={{
        background: "rgba(26,16,32,0.8)",
        borderBottom: "1px solid rgba(201,168,76,0.08)"
      }}>
          <Layers size={15} style={{
          color: "#c9a84c"
        }} />
          <span className="text-sm font-medium" style={{
          color: "#f5e6c8"
        }}>
            {loading ? "Loading..." : `${filtered.length} Sub Categories`}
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
            </div> : <table className="w-full text-sm min-w-[560px]">
              <thead>
                <tr style={{
              borderBottom: "1px solid rgba(201,168,76,0.07)"
            }}>
                  {["Sub Category", "Parent Category", "Status", "Actions"].map(h => <th key={h} className="text-left px-5 py-3 text-xs tracking-widest uppercase" style={{
                color: "rgba(201,168,76,0.45)",
                fontWeight: 500
              }}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? <tr>
                    <td colSpan={4} className="text-center py-12 text-sm" style={{
                color: "rgba(245,230,200,0.25)"
              }}>No sub categories found</td>
                  </tr> : filtered.map(s => {
              const isActive = s.status === "Active";
              return <tr key={s.id} className="transition-colors" style={{
                borderBottom: "1px solid rgba(201,168,76,0.05)"
              }} onMouseEnter={e => e.currentTarget.style.background = "rgba(201,168,76,0.025)"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <td className="px-5 py-4 font-medium" style={{
                  color: "#f5e6c8"
                }}>{s.subCategoryName}</td>
                      <td className="px-5 py-4">
                        <span className="px-2.5 py-1 rounded-full text-xs" style={{
                    background: "rgba(201,168,76,0.08)",
                    color: "#c9a84c",
                    border: "1px solid rgba(201,168,76,0.15)"
                  }}>
                          {s.category?.categoryName ?? "—"}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className="px-2.5 py-1 rounded-full text-xs" style={{
                    background: isActive ? "rgba(76,175,80,0.12)" : "rgba(192,57,43,0.08)",
                    color: isActive ? "#4caf50" : "#e74c3c",
                    border: `1px solid ${isActive ? "rgba(76,175,80,0.2)" : "rgba(192,57,43,0.2)"}`
                  }}>
                          {s.status}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">
                          <button onClick={() => {
                      setEditSub(s);
                      setShowModal(true);
                    }} className="w-7 h-7 flex items-center justify-center rounded-lg transition-all" style={{
                      background: "rgba(201,168,76,0.08)",
                      color: "#c9a84c"
                    }} onMouseEnter={e => e.currentTarget.style.background = "rgba(201,168,76,0.18)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(201,168,76,0.08)"}>
                            <Edit2 size={12} />
                          </button>
                          <button onClick={() => handleToggleStatus(s)} className="px-3 h-7 flex items-center justify-center rounded-lg text-xs transition-all whitespace-nowrap" style={{
                      background: "rgba(245,230,200,0.04)",
                      color: "rgba(245,230,200,0.4)"
                    }} onMouseEnter={e => e.currentTarget.style.background = "rgba(245,230,200,0.1)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(245,230,200,0.04)"}>
                            {isActive ? "Deactivate" : "Activate"}
                          </button>
                          <button onClick={() => handleDelete(s.id)} className="w-7 h-7 flex items-center justify-center rounded-lg transition-all" style={{
                      background: "rgba(192,57,43,0.08)",
                      color: "rgba(192,57,43,0.7)"
                    }} onMouseEnter={e => e.currentTarget.style.background = "rgba(192,57,43,0.18)"} onMouseLeave={e => e.currentTarget.style.background = "rgba(192,57,43,0.08)"}>
                            <Trash2 size={12} />
                          </button>
                        </div>
                      </td>
                    </tr>;
            })}
              </tbody>
            </table>}
        </div>
      </div>

      {showModal && <SubCatModal subcat={editSub} categories={categories} onClose={() => {
      setShowModal(false);
      setEditSub(null);
    }} onSaved={handleSaved} />}
    </div>;
}