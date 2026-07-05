import { useState, useEffect, useCallback } from "react";
import { User, Mail, Phone, Shield, Eye, EyeOff, Save, Camera, RefreshCw, CheckCircle } from "lucide-react";
import { getProfile, updateProfile, changePassword, getErrorMessage } from "../api/api";
function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  icon,
  readOnly = false
}) {
  const [focused, setFocused] = useState(false);
  const [show, setShow] = useState(false);
  const isPassword = type === "password";
  return <div>
      <label className="block mb-1.5 text-xs tracking-widest uppercase" style={{
      color: "rgba(245,230,200,0.45)",
      fontWeight: 500
    }}>{label}</label>
      <div className="flex items-center gap-3 px-4 py-3 rounded-lg transition-all" style={{
      background: readOnly ? "rgba(201,168,76,0.03)" : "rgba(26,16,32,0.8)",
      border: focused && !readOnly ? "1px solid rgba(201,168,76,0.5)" : "1px solid rgba(201,168,76,0.12)",
      boxShadow: focused && !readOnly ? "0 0 0 3px rgba(201,168,76,0.06)" : "none"
    }}>
        {icon && <span style={{
        color: focused ? "#c9a84c" : "rgba(245,230,200,0.25)",
        flexShrink: 0
      }}>{icon}</span>}
        <input type={isPassword ? show ? "text" : "password" : type} value={value ?? ""} onChange={e => onChange && onChange(e.target.value)} placeholder={placeholder} readOnly={readOnly} onFocus={() => setFocused(true)} onBlur={() => setFocused(false)} className="flex-1 bg-transparent outline-none text-sm" style={{
        color: readOnly ? "rgba(245,230,200,0.4)" : "#f5e6c8",
        fontFamily: "'Jost', sans-serif",
        fontWeight: 300
      }} />
        {isPassword && <button type="button" onClick={() => setShow(!show)} style={{
        color: "rgba(245,230,200,0.3)",
        flexShrink: 0
      }}>
            {show ? <EyeOff size={14} /> : <Eye size={14} />}
          </button>}
      </div>
    </div>;
}
export default function Profile() {
  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    role: ""
  });
  const [passwords, setPasswords] = useState({
    current: "",
    newPass: "",
    confirm: ""
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [profileMsg, setProfileMsg] = useState({
    text: "",
    ok: true
  });
  const [passwordMsg, setPasswordMsg] = useState({
    text: "",
    ok: true
  });
  const setMsg = (setter, text, ok = true) => {
    setter({
      text,
      ok
    });
    setTimeout(() => setter({
      text: "",
      ok: true
    }), 3500);
  };
  const fetchProfile = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getProfile();
      setProfile(data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);
  const setP = (k, v) => setProfile(f => ({
    ...f,
    [k]: v
  }));
  const setPwd = (k, v) => setPasswords(f => ({
    ...f,
    [k]: v
  }));
  const handleSaveProfile = async () => {
    if (!profile.name?.trim()) {
      setMsg(setProfileMsg, "Name is required", false);
      return;
    }
    setSavingProfile(true);
    try {
      const updated = await updateProfile({
        name: profile.name.trim(),
        email: profile.email.trim(),
        phone: profile.phone.trim()
      });
      setProfile(updated);
      setMsg(setProfileMsg, "Profile updated successfully");
    } catch (err) {
      setMsg(setProfileMsg, getErrorMessage(err), false);
    } finally {
      setSavingProfile(false);
    }
  };
  const handleChangePassword = async () => {
    if (!passwords.current || !passwords.newPass || !passwords.confirm) {
      setMsg(setPasswordMsg, "All fields are required", false);
      return;
    }
    if (passwords.newPass !== passwords.confirm) {
      setMsg(setPasswordMsg, "New passwords do not match", false);
      return;
    }
    if (passwords.newPass.length < 6) {
      setMsg(setPasswordMsg, "Password must be at least 6 characters", false);
      return;
    }
    setSavingPassword(true);
    try {
      await changePassword({
        currentPassword: passwords.current,
        newPassword: passwords.newPass
      });
      setPasswords({
        current: "",
        newPass: "",
        confirm: ""
      });
      setMsg(setPasswordMsg, "Password changed successfully");
    } catch (err) {
      setMsg(setPasswordMsg, getErrorMessage(err), false);
    } finally {
      setSavingPassword(false);
    }
  };
  if (loading) {
    return <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 rounded-full border-2 animate-spin" style={{
        borderColor: "rgba(201,168,76,0.2)",
        borderTopColor: "#c9a84c"
      }} />
      </div>;
  }
  if (error) {
    return <div className="flex items-center justify-between px-5 py-4 rounded-xl max-w-lg" style={{
      background: "rgba(192,57,43,0.08)",
      border: "1px solid rgba(192,57,43,0.2)"
    }}>
        <p className="text-sm" style={{
        color: "#e74c3c"
      }}>{error}</p>
        <button onClick={fetchProfile} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg" style={{
        background: "rgba(192,57,43,0.12)",
        color: "#e74c3c"
      }}>
          <RefreshCw size={12} /> Retry
        </button>
      </div>;
  }
  return <div className="space-y-8 max-w-2xl">
      <div>
        <p className="text-xs tracking-[0.3em] uppercase mb-1" style={{
        color: "rgba(201,168,76,0.6)"
      }}>Account</p>
        <h1 style={{
        fontFamily: "'Playfair Display', serif",
        fontSize: "1.75rem",
        color: "#f5e6c8",
        fontWeight: 500
      }}>
          My <em style={{
          color: "#c9a84c",
          fontStyle: "italic"
        }}>Profile</em>
        </h1>
      </div>

      {/* Avatar card */}
      <div className="flex items-center gap-6 p-6 rounded-xl" style={{
      background: "rgba(26,16,32,0.7)",
      border: "1px solid rgba(201,168,76,0.1)"
    }}>
        <div className="relative">
          <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{
          background: "linear-gradient(135deg,rgba(201,168,76,0.2),rgba(123,63,160,0.2))",
          border: "2px solid rgba(201,168,76,0.3)"
        }}>
            <User size={32} style={{
            color: "#c9a84c"
          }} />
          </div>
          <button className="absolute bottom-0 right-0 w-7 h-7 flex items-center justify-center rounded-full" style={{
          background: "#c9a84c",
          color: "#0d0a0f"
        }}>
            <Camera size={12} />
          </button>
        </div>
        <div>
          <p style={{
          fontFamily: "'Playfair Display', serif",
          fontSize: "1.2rem",
          color: "#f5e6c8",
          fontWeight: 500
        }}>
            {profile.name || "Admin"}
          </p>
          <p className="text-sm mt-0.5" style={{
          color: "rgba(245,230,200,0.4)"
        }}>{profile.email}</p>
          {profile.role && <span className="inline-flex items-center gap-1 mt-2 px-3 py-1 rounded-full text-xs" style={{
          background: "rgba(201,168,76,0.1)",
          color: "#c9a84c",
          border: "1px solid rgba(201,168,76,0.2)"
        }}>
              <Shield size={10} />{profile.role}
            </span>}
        </div>
      </div>

      {/* Personal info */}
      <div className="rounded-xl overflow-hidden" style={{
      border: "1px solid rgba(201,168,76,0.1)"
    }}>
        <div className="px-6 py-4" style={{
        background: "rgba(26,16,32,0.8)",
        borderBottom: "1px solid rgba(201,168,76,0.08)"
      }}>
          <h2 className="text-sm font-medium" style={{
          color: "#f5e6c8"
        }}>Personal Information</h2>
        </div>
        <div className="p-6 space-y-5" style={{
        background: "rgba(13,10,15,0.5)"
      }}>
          <Field label="Full Name" value={profile.name} onChange={v => setP("name", v)} placeholder="Admin User" icon={<User size={14} />} />
          <Field label="Email Address" value={profile.email} onChange={v => setP("email", v)} placeholder="admin@lumiere.com" type="email" icon={<Mail size={14} />} />
          <Field label="Phone Number" value={profile.phone} onChange={v => setP("phone", v)} placeholder="+91 98765 43210" icon={<Phone size={14} />} />
          <Field label="Role" value={profile.role} readOnly placeholder="Super Admin" icon={<Shield size={14} />} />

          {profileMsg.text && <div className="flex items-center gap-2 px-4 py-3 rounded-lg" style={{
          background: profileMsg.ok ? "rgba(76,175,80,0.1)" : "rgba(192,57,43,0.1)",
          border: `1px solid ${profileMsg.ok ? "rgba(76,175,80,0.25)" : "rgba(192,57,43,0.25)"}`
        }}>
              {profileMsg.ok && <CheckCircle size={13} style={{
            color: "#4caf50",
            flexShrink: 0
          }} />}
              <span className="text-xs" style={{
            color: profileMsg.ok ? "#4caf50" : "#e74c3c"
          }}>{profileMsg.text}</span>
            </div>}

          <button onClick={handleSaveProfile} disabled={savingProfile} className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium" style={{
          background: "linear-gradient(135deg,#b8932f,#e8c97d)",
          color: "#0d0a0f",
          fontFamily: "'Jost', sans-serif",
          fontWeight: 600,
          boxShadow: "0 3px 14px rgba(201,168,76,0.3)",
          opacity: savingProfile ? 0.7 : 1
        }}>
            {savingProfile ? <><div className="w-3.5 h-3.5 rounded-full border-2 animate-spin" style={{
              borderColor: "rgba(0,0,0,0.3)",
              borderTopColor: "transparent"
            }} /><span>Saving...</span></> : <><Save size={15} /><span>Save Changes</span></>}
          </button>
        </div>
      </div>

      {/* Change password */}
      <div className="rounded-xl overflow-hidden" style={{
      border: "1px solid rgba(201,168,76,0.1)"
    }}>
        <div className="px-6 py-4" style={{
        background: "rgba(26,16,32,0.8)",
        borderBottom: "1px solid rgba(201,168,76,0.08)"
      }}>
          <h2 className="text-sm font-medium" style={{
          color: "#f5e6c8"
        }}>Change Password</h2>
        </div>
        <div className="p-6 space-y-5" style={{
        background: "rgba(13,10,15,0.5)"
      }}>
          <Field label="Current Password" value={passwords.current} onChange={v => setPwd("current", v)} type="password" placeholder="••••••••" />
          <Field label="New Password" value={passwords.newPass} onChange={v => setPwd("newPass", v)} type="password" placeholder="••••••••" />
          <Field label="Confirm Password" value={passwords.confirm} onChange={v => setPwd("confirm", v)} type="password" placeholder="••••••••" />

          {passwordMsg.text && <div className="flex items-center gap-2 px-4 py-3 rounded-lg" style={{
          background: passwordMsg.ok ? "rgba(76,175,80,0.1)" : "rgba(192,57,43,0.1)",
          border: `1px solid ${passwordMsg.ok ? "rgba(76,175,80,0.25)" : "rgba(192,57,43,0.25)"}`
        }}>
              {passwordMsg.ok && <CheckCircle size={13} style={{
            color: "#4caf50",
            flexShrink: 0
          }} />}
              <span className="text-xs" style={{
            color: passwordMsg.ok ? "#4caf50" : "#e74c3c"
          }}>{passwordMsg.text}</span>
            </div>}

          <button onClick={handleChangePassword} disabled={savingPassword} className="flex items-center gap-2 px-6 py-2.5 rounded-lg text-sm font-medium" style={{
          background: "rgba(201,168,76,0.08)",
          color: "#c9a84c",
          border: "1px solid rgba(201,168,76,0.2)",
          fontFamily: "'Jost', sans-serif",
          fontWeight: 600,
          opacity: savingPassword ? 0.7 : 1
        }}>
            {savingPassword ? <><div className="w-3.5 h-3.5 rounded-full border-2 animate-spin" style={{
              borderColor: "rgba(201,168,76,0.3)",
              borderTopColor: "#c9a84c"
            }} /><span>Updating...</span></> : <span>Update Password</span>}
          </button>
        </div>
      </div>
    </div>;
}
