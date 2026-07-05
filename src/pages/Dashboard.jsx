import { useState, useEffect, useCallback } from "react";
import { Package, Tag, Layers, ShoppingBag, ArrowUpRight, RefreshCw } from "lucide-react";
import { getDashboardStats, getRecentProducts, getErrorMessage, BASE_URL } from "../api/api";

// Static/image files are served from the server root, not under /api
const SERVER_ROOT = BASE_URL.replace(/\/api\/?$/, "");

function Spinner() {
  return (
    <div className="flex items-center justify-center py-16">
      <div
        className="w-8 h-8 rounded-full border-2 animate-spin"
        style={{ borderColor: "rgba(201,168,76,0.2)", borderTopColor: "#c9a84c" }}
      />
    </div>
  );
}

function ErrorBox({ message, onRetry }) {
  return (
    <div
      className="flex items-center justify-between px-5 py-4 rounded-xl"
      style={{ background: "rgba(192,57,43,0.08)", border: "1px solid rgba(192,57,43,0.2)" }}
    >
      <p className="text-sm" style={{ color: "#e74c3c" }}>{message}</p>
      <button
        onClick={onRetry}
        className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg transition-all"
        style={{ background: "rgba(192,57,43,0.12)", color: "#e74c3c" }}
      >
        <RefreshCw size={12} /> Retry
      </button>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }) {
  return (
    <div
      className="rounded-xl p-5 flex flex-col gap-4 relative overflow-hidden"
      style={{ background: "rgba(26,16,32,0.7)", border: "1px solid rgba(201,168,76,0.1)" }}
    >
      <div
        className="absolute top-0 right-0 w-24 h-24 rounded-full -translate-y-1/2 translate-x-1/2"
        style={{ background: `radial-gradient(circle,${color}18 0%,transparent 70%)` }}
      />
      <div className="flex items-center justify-between">
        <div
          className="w-10 h-10 rounded-lg flex items-center justify-center"
          style={{ background: `${color}15`, border: `1px solid ${color}30` }}
        >
          <Icon size={18} style={{ color }} />
        </div>
      </div>
      <div>
        <p style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.75rem", color: "#f5e6c8", fontWeight: 600 }}>
          {value ?? "—"}
        </p>
        <p className="text-xs mt-0.5 tracking-wide" style={{ color: "rgba(245,230,200,0.4)", fontWeight: 400 }}>
          {label}
        </p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentProducts, setRecentProducts] = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [statsError, setStatsError] = useState("");
  const [productsError, setProductsError] = useState("");

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    setStatsError("");
    try {
      const data = await getDashboardStats();
      setStats(data);
    } catch (err) {
      setStatsError(getErrorMessage(err));
    } finally {
      setLoadingStats(false);
    }
  }, []);

  const fetchRecent = useCallback(async () => {
    setLoadingProducts(true);
    setProductsError("");
    try {
      const data = await getRecentProducts();
      setRecentProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setProductsError(getErrorMessage(err));
    } finally {
      setLoadingProducts(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
    fetchRecent();
  }, [fetchStats, fetchRecent]);

  // Matches: { "products": 20, "categories": 5, "subCategories": 12 }
  const statCards = [
    { label: "Total Products", value: stats?.products, icon: Package, color: "#c9a84c" },
    { label: "Categories", value: stats?.categories, icon: Tag, color: "#7b3fa0" },
    { label: "Sub Categories", value: stats?.subCategories, icon: Layers, color: "#2e86ab" }
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <p className="text-xs tracking-[0.3em] uppercase mb-1" style={{ color: "rgba(201,168,76,0.6)" }}>
          Overview
        </p>
        <h1 style={{ fontFamily: "'Playfair Display', serif", fontSize: "1.75rem", color: "#f5e6c8", fontWeight: 500 }}>
          Welcome back, <em style={{ color: "#c9a84c", fontStyle: "italic" }}>Admin</em>
        </h1>
        <p className="text-sm mt-1" style={{ color: "rgba(245,230,200,0.35)", fontWeight: 300 }}>
          Here is what is happening with Lumière today.
        </p>
      </div>

      {/* Stat cards */}
      {statsError ? (
        <ErrorBox message={statsError} onRetry={fetchStats} />
      ) : loadingStats ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-xl p-5 h-32 animate-pulse"
              style={{ background: "rgba(26,16,32,0.7)", border: "1px solid rgba(201,168,76,0.07)" }}
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {statCards.map((s) => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>
      )}

      {/* Recent products table */}
      <div className="rounded-xl overflow-hidden" style={{ border: "1px solid rgba(201,168,76,0.1)" }}>
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ background: "rgba(26,16,32,0.8)", borderBottom: "1px solid rgba(201,168,76,0.08)" }}
        >
          <div className="flex items-center gap-2">
            <ShoppingBag size={16} style={{ color: "#c9a84c" }} />
            <h2 className="text-sm font-medium" style={{ color: "#f5e6c8" }}>Recent Products</h2>
          </div>
          <a
            href="/dashboard/products"
            className="text-xs flex items-center gap-1"
            style={{ color: "rgba(201,168,76,0.6)" }}
            onMouseEnter={(e) => (e.currentTarget.style.color = "#c9a84c")}
            onMouseLeave={(e) => (e.currentTarget.style.color = "rgba(201,168,76,0.6)")}
          >
            View all <ArrowUpRight size={11} />
          </a>
        </div>

        <div style={{ background: "rgba(13,10,15,0.6)" }}>
          {productsError ? (
            <div className="p-6">
              <ErrorBox message={productsError} onRetry={fetchRecent} />
            </div>
          ) : loadingProducts ? (
            <Spinner />
          ) : recentProducts.length === 0 ? (
            <p className="text-center py-12 text-sm" style={{ color: "rgba(245,230,200,0.25)" }}>
              No products found
            </p>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table className="w-full text-sm min-w-[700px]">
                <thead>
                  <tr style={{ borderBottom: "1px solid rgba(201,168,76,0.07)" }}>
                    {["Image", "Product Name", "Category", "Sub Category", "Price", "Offer Price", "Status"].map((h) => (
                      <th
                        key={h}
                        className="text-left px-6 py-3 text-xs tracking-widest uppercase"
                        style={{ color: "rgba(201,168,76,0.45)", fontWeight: 500 }}
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {recentProducts.map((p, i) => (
                    <tr
                      key={p.id ?? i}
                      className="transition-colors"
                      style={{ borderBottom: "1px solid rgba(201,168,76,0.05)" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "rgba(201,168,76,0.03)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                      <td className="px-6 py-4">
                        {p.productImage ? (
                          <img
                            src={`${SERVER_ROOT}/${p.productImage}`}
                            alt={p.productName}
                            className="w-10 h-10 rounded-lg object-cover"
                            style={{ border: "1px solid rgba(201,168,76,0.15)" }}
                            onError={(e) => {
                              e.currentTarget.style.visibility = "hidden";
                            }}
                          />
                        ) : (
                          <div
                            className="w-10 h-10 rounded-lg"
                            style={{ background: "rgba(245,230,200,0.05)" }}
                          />
                        )}
                      </td>
                      <td className="px-6 py-4" style={{ color: "#f5e6c8" }}>
                        {p.productName}
                      </td>
                      <td className="px-6 py-4" style={{ color: "rgba(245,230,200,0.5)" }}>
                        {p.category?.categoryName ?? "—"}
                      </td>
                      <td className="px-6 py-4" style={{ color: "rgba(245,230,200,0.5)" }}>
                        {p.subCategory?.subCategoryName ?? "—"}
                      </td>
                      <td className="px-6 py-4 line-through" style={{ color: "rgba(245,230,200,0.35)" }}>
                        ₹{Number(p.originalPrice ?? 0).toLocaleString("en-IN")}
                      </td>
                      <td className="px-6 py-4" style={{ color: "#c9a84c", fontWeight: 500 }}>
                        ₹{Number(p.offerPrice ?? 0).toLocaleString("en-IN")}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className="px-2.5 py-1 rounded-full text-xs"
                          style={{
                            background: p.status === "Active" ? "rgba(76,175,80,0.12)" : "rgba(245,230,200,0.06)",
                            color: p.status === "Active" ? "#4caf50" : "rgba(245,230,200,0.4)",
                            border: `1px solid ${p.status === "Active" ? "rgba(76,175,80,0.2)" : "rgba(245,230,200,0.1)"}`
                          }}
                        >
                          {p.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}