import { useState } from "react";
import { useNavigate } from "react-router";
import { Eye, EyeOff, Crown, Diamond, Lock, User, ChevronRight } from "lucide-react";
import { loginApi, getErrorMessage } from "../api/api";
const ORNAMENT = <svg width="180" height="12" viewBox="0 0 180 12" fill="none">
    <line x1="0" y1="6" x2="72" y2="6" stroke="#c9a84c" strokeWidth="0.75" strokeOpacity="0.6" />
    <polygon points="82,6 86,2 90,6 86,10" fill="#c9a84c" fillOpacity="0.9" />
    <polygon points="90,6 94,2 98,6 94,10" fill="#c9a84c" fillOpacity="0.5" />
    <line x1="108" y1="6" x2="180" y2="6" stroke="#c9a84c" strokeWidth="0.75" strokeOpacity="0.6" />
  </svg>;
const DIAMOND_ORNAMENT = <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
    <polygon points="12,2 22,9 18,22 6,22 2,9" fill="none" stroke="#c9a84c" strokeWidth="0.8" strokeOpacity="0.7" />
    <polygon points="12,6 18,10 15,19 9,19 6,10" fill="#c9a84c" fillOpacity="0.15" />
  </svg>;
function InputField({
  icon,
  label,
  type,
  placeholder,
  value,
  onChange,
  suffix
}) {
  const [focused, setFocused] = useState(false);
  return <div>
      <label className="block mb-1.5 text-xs tracking-widest uppercase" style={{
      color: "rgba(245,230,200,0.45)",
      fontWeight: 500,
      fontFamily: "'Jost', sans-serif"
    }}>
        {label}
      </label>
      <div className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200" style={{
      background: "rgba(26,16,32,0.8)",
      border: focused ? "1px solid rgba(201,168,76,0.55)" : "1px solid rgba(201,168,76,0.14)",
      boxShadow: focused ? "0 0 0 3px rgba(201,168,76,0.07), inset 0 1px 3px rgba(0,0,0,0.3)" : "inset 0 1px 3px rgba(0,0,0,0.3)"
    }}>
        <span style={{
        color: focused ? "#c9a84c" : "rgba(245,230,200,0.25)",
        transition: "color 0.2s",
        flexShrink: 0
      }}>
          {icon}
        </span>
        <input type={type} placeholder={placeholder} value={value} onChange={e => onChange(e.target.value)} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} required className="flex-1 bg-transparent outline-none text-sm" style={{
        color: "#f5e6c8",
        fontFamily: "'Jost', sans-serif",
        fontWeight: 300
      }} />
        {suffix && <span className="flex-shrink-0">{suffix}</span>}
      </div>
    </div>;
}
export default function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const handleSubmit = async e => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password.trim()) {
      setError("Username and password are required");
      return;
    }
    setLoading(true);
    try {
      const data = await loginApi(username.trim(), password);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user || {
        username
      }));
      navigate("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };
  return <div className="min-h-screen w-full flex overflow-hidden" style={{
    fontFamily: "'Jost', sans-serif",
    background: "#0d0a0f"
  }}>

      {/* ── Left panel ── */}
      <div className="hidden lg:flex flex-col relative w-[55%] overflow-hidden">
        <div className="absolute inset-0">
          <img src="https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200&h=900&fit=crop&auto=format" alt="Luxury jewellery" className="w-full h-full object-cover opacity-40" />
          <div className="absolute inset-0" style={{
          background: "linear-gradient(135deg,#0d0a0f 0%,#1a0d2e 30%,#0d0a0f 60%,#1a0d2e 100%)",
          opacity: 0.82
        }} />
          <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse 70% 60% at 50% 40%,rgba(201,168,76,0.12) 0%,transparent 70%)"
        }} />
          <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse 60% 40% at 30% 80%,rgba(123,63,160,0.18) 0%,transparent 65%)"
        }} />
        </div>
        <div className="absolute top-8 left-8 opacity-30">
          <svg width="60" height="60" viewBox="0 0 60 60" fill="none"><path d="M0 0 L30 0 L0 30 Z" fill="#c9a84c" /></svg>
        </div>
        <div className="absolute bottom-8 right-8 opacity-30">
          <svg width="60" height="60" viewBox="0 0 60 60" fill="none"><path d="M60 60 L30 60 L60 30 Z" fill="#c9a84c" /></svg>
        </div>
        <div className="absolute top-[18%] left-[12%] opacity-20">
          <svg width="80" height="80" viewBox="0 0 80 80" fill="none">
            <polygon points="40,5 70,25 70,55 40,75 10,55 10,25" fill="none" stroke="#c9a84c" strokeWidth="1" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col h-full px-16 py-14">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 flex items-center justify-center rounded-full border" style={{
            borderColor: "rgba(201,168,76,0.5)",
            background: "rgba(201,168,76,0.08)"
          }}>
              <Crown size={18} color="#c9a84c" />
            </div>
            <span className="tracking-[0.3em] text-xs uppercase" style={{
            color: "#c9a84c",
            fontWeight: 500
          }}>
              Lumière Admin
            </span>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <div className="mb-6">{ORNAMENT}</div>
            <p className="text-xs tracking-[0.35em] uppercase mb-4" style={{
            color: "#c9a84c",
            opacity: 0.7
          }}>
              Where Elegance is Curated
            </p>
            <h1 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "3.4rem",
            fontWeight: 500,
            color: "#f5e6c8",
            lineHeight: 1.15,
            marginBottom: "1.5rem"
          }}>
              The Art of<br />
              <em style={{
              color: "#c9a84c",
              fontStyle: "italic"
            }}>Fine Jewellery</em><br />
              Management
            </h1>
            <div className="mb-8">{ORNAMENT}</div>
            <p className="text-sm max-w-xs" style={{
            color: "rgba(245,230,200,0.55)",
            fontWeight: 300,
            lineHeight: 1.8
          }}>
              Oversee your entire jewellery collection — products, categories, imagery, and inventory — from a single, beautifully crafted workspace.
            </p>
          </div>

          <div className="flex gap-10 pb-2">
            {[{
            value: "2,400+",
            label: "Products"
          }, {
            value: "48",
            label: "Collections"
          }, {
            value: "12",
            label: "Categories"
          }].map(s => <div key={s.label}>
                <p style={{
              fontFamily: "'Playfair Display', serif",
              fontSize: "1.5rem",
              color: "#c9a84c",
              fontWeight: 600
            }}>{s.value}</p>
                <p className="text-xs tracking-widest uppercase mt-0.5" style={{
              color: "rgba(245,230,200,0.4)"
            }}>{s.label}</p>
              </div>)}
          </div>
        </div>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-14 relative overflow-y-auto" style={{
      background: "linear-gradient(160deg,#0d0a0f 0%,#130d1e 50%,#0d0a0f 100%)"
    }}>
        <div className="absolute inset-0 pointer-events-none" style={{
        backgroundImage: `radial-gradient(circle at 80% 20%,rgba(201,168,76,0.06) 0%,transparent 50%),radial-gradient(circle at 20% 80%,rgba(123,63,160,0.08) 0%,transparent 50%)`
      }} />

        <div className="lg:hidden flex items-center gap-2 mb-10">
          <Crown size={20} color="#c9a84c" />
          <span className="tracking-[0.3em] text-xs uppercase" style={{
          color: "#c9a84c"
        }}>Lumière Admin</span>
        </div>

        <div className="relative z-10 w-full max-w-[420px]">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-2">
              {DIAMOND_ORNAMENT}
              <p className="text-xs tracking-[0.3em] uppercase" style={{
              color: "#c9a84c",
              opacity: 0.7
            }}>Admin Access</p>
            </div>
            <h2 style={{
            fontFamily: "'Playfair Display', serif",
            fontSize: "2rem",
            fontWeight: 500,
            color: "#f5e6c8",
            lineHeight: 1.2
          }}>
              Welcome <em style={{
              color: "#c9a84c",
              fontStyle: "italic"
            }}>Back</em>
            </h2>
            <p className="text-sm mt-2" style={{
            color: "rgba(245,230,200,0.35)",
            fontWeight: 300
          }}>
              Sign in to access the admin panel
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <InputField icon={<User size={15} />} label="Username" type="text" placeholder="Enter your username" value={username} onChange={setUsername} />

            <InputField icon={<Lock size={15} />} label="Password" type={showPassword ? "text" : "password"} placeholder="••••••••••••" value={password} onChange={setPassword} suffix={<button type="button" onClick={() => setShowPassword(!showPassword)} style={{
            color: "rgba(245,230,200,0.35)"
          }}>
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>} />

            {/* Error */}
            {error && <div className="flex items-start gap-2 px-4 py-3 rounded-lg" style={{
            background: "rgba(192,57,43,0.1)",
            border: "1px solid rgba(192,57,43,0.25)"
          }}>
                <span className="text-xs leading-relaxed" style={{
              color: "#e74c3c"
            }}>{error}</span>
              </div>}

            <div className="pt-2">
              <button type="submit" disabled={loading} className="w-full flex items-center justify-center gap-2 py-3.5 rounded-lg transition-all duration-300 group" style={{
              background: loading ? "rgba(201,168,76,0.3)" : "linear-gradient(135deg,#b8932f 0%,#e8c97d 50%,#b8932f 100%)",
              color: "#0d0a0f",
              fontFamily: "'Jost', sans-serif",
              fontWeight: 600,
              fontSize: "0.75rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              boxShadow: loading ? "none" : "0 4px 24px rgba(201,168,76,0.35)"
            }}>
                {loading ? <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded-full border-2 animate-spin" style={{
                  borderColor: "rgba(0,0,0,0.3)",
                  borderTopColor: "transparent"
                }} />
                    <span>Signing In...</span>
                  </div> : <>
                    <span>Enter the Vault</span>
                    <ChevronRight size={15} className="group-hover:translate-x-1 transition-transform" />
                  </>}
              </button>
            </div>
          </form>

          <div className="mt-10 flex items-center gap-2.5 px-4 py-3 rounded-lg" style={{
          background: "rgba(201,168,76,0.04)",
          border: "1px solid rgba(201,168,76,0.1)"
        }}>
            <Diamond size={12} style={{
            color: "#c9a84c",
            opacity: 0.5,
            flexShrink: 0
          }} />
            <p className="text-xs leading-relaxed" style={{
            color: "rgba(245,230,200,0.3)",
            fontWeight: 300
          }}>
              Restricted to authorised personnel only. All sessions are encrypted and logged.
            </p>
          </div>
        </div>
      </div>
    </div>;
}
