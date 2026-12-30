"use client";

import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { Save, RefreshCw, Loader2, Mail, Phone, MessageCircle, MapPin, Building2, FileText } from "lucide-react";
import { SETTINGS_DEFAULTS } from "@/lib/settings-defaults";

type Settings = {
  contact_email: string;
  contact_phone: string;
  contact_phone_2: string;
  contact_phone_3: string;
  contact_whatsapp: string;
  contact_address: string;
  company_name: string;
  company_tagline: string;
  company_website: string;
  navbar_stripe: string;
};

const defaultSettings: Settings = {
  contact_email: "",
  contact_phone: "",
  contact_phone_2: "",
  contact_phone_3: "",
  contact_whatsapp: "",
  contact_address: "",
  company_name: "",
  company_tagline: "",
  company_website: "",
  navbar_stripe: "",
};

const fields: { key: keyof Settings; label: string; icon: any; placeholder: string; hint?: string; section?: string }[] = [
  { key: "company_name",    label: "Company Name",    icon: Building2, placeholder: "Sohail Chemical & Scientific Stores", section: "General" },
  { key: "company_tagline", label: "Company Tagline", icon: FileText,  placeholder: "Your Trusted Partner in Science and Innovation.", section: "General" },
  { key: "company_website", label: "Website",         icon: FileText,  placeholder: "www.sohailscientificstore.com", section: "General" },

  { key: "contact_email",    label: "Email Address",    icon: Mail,          placeholder: "sohailscientificstore@gmail.com", section: "Contact" },
  { key: "contact_phone",    label: "Phone 1",          icon: Phone,         placeholder: "051-5552337", section: "Contact" },
  { key: "contact_phone_2",  label: "Phone 2",          icon: Phone,         placeholder: "0300-5178458", section: "Contact" },
  { key: "contact_phone_3",  label: "Phone 3",          icon: Phone,         placeholder: "051-5530315", section: "Contact" },
  { key: "contact_whatsapp", label: "WhatsApp Number",  icon: MessageCircle, placeholder: "923005178458", hint: "Digits only, with country code and no leading +.", section: "Contact" },
  { key: "contact_address",  label: "Address",          icon: MapPin,        placeholder: "H-307/4 Alam Khan Rd, Aryaa Mohalla, Naya Mohalla, Rawalpindi", section: "Contact" },

  { key: "navbar_stripe", label: "Announcement Bar Text", icon: FileText, placeholder: "", hint: "Separate items with |", section: "Navbar" },
];


export default function AdminSettings() {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/settings?fresh=1", { cache: "no-store" });
      const data = await res.json();
      setSettings({ ...SETTINGS_DEFAULTS, ...data });
    } catch {
      toast({ title: "Failed to load settings", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const onSave = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (!res.ok) throw new Error((await res.json()).error);
      toast({ title: "Settings saved", description: "Changes are now live on the site." });
    } catch (e: any) {
      toast({ title: "Error", description: e.message, variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-end justify-between">
        <div>
          <div className="chip mb-2">Configuration</div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Site Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Contact details shown in the footer and contact page.</p>
        </div>
        <Button variant="outline" size="icon" onClick={load} disabled={loading}>
          <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {loading ? (
        <div className="glass-card p-12 flex items-center justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-primary" />
        </div>
      ) : (
        <div className="glass-card p-6 space-y-8">
          {["General", "Contact", "Navbar"].map((section) => (
            <div key={section}>
              <h3 className="mb-4 border-b border-border pb-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">
                {section}
              </h3>
              <div className="space-y-5">
                {fields.filter((f) => f.section === section).map((f) => (
                  <div key={f.key}>
                    <Label className="flex items-center gap-2 mb-1.5">
                      <f.icon className="w-3.5 h-3.5 text-muted-foreground" />
                      {f.label}
                    </Label>
                    <Input
                      value={settings[f.key]}
                      onChange={(e) => setSettings({ ...settings, [f.key]: e.target.value })}
                      placeholder={
                        f.key === "navbar_stripe"
                          ? SETTINGS_DEFAULTS.navbar_stripe
                          : f.placeholder
                      }
                      className="text-sm"
                    />
                    {f.hint && <p className="text-xs text-muted-foreground mt-1">{f.hint}</p>}
                  </div>
                ))}
              </div>
            </div>
          ))}

          <div className="pt-2 border-t border-border">
            <Button variant="hero" onClick={onSave} disabled={saving} className="w-full sm:w-auto">
              {saving ? (
                <span className="flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Saving...</span>
              ) : (
                <span className="flex items-center gap-2"><Save className="w-4 h-4" /> Save Settings</span>
              )}
            </Button>
          </div>
        </div>
      )}

      {/* Preview */}
      {!loading && (
        <div className="glass-card p-6">
          <h3 className="mb-4 text-[11px] font-semibold uppercase tracking-[0.14em] text-secondary">Preview — footer display</h3>
          <div className="space-y-2 text-sm">
            {settings.company_name && (
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-primary shrink-0" />
                <span className="font-semibold">{settings.company_name}</span>
              </div>
            )}
            {settings.company_tagline && (
              <div className="flex items-start gap-2 text-muted-foreground">
                <FileText className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>{settings.company_tagline}</span>
              </div>
            )}
            {settings.contact_email && (
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary shrink-0" />
                <a href={`mailto:${settings.contact_email}`} className="text-primary hover:underline">{settings.contact_email}</a>
              </div>
            )}
            {settings.contact_phone && (
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-primary shrink-0" />
                <span>{settings.contact_phone}</span>
              </div>
            )}
            {settings.contact_whatsapp && (
              <div className="flex items-center gap-2">
                <MessageCircle className="w-4 h-4 text-primary shrink-0" />
                <a href={`https://wa.me/${settings.contact_whatsapp}`} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  wa.me/{settings.contact_whatsapp}
                </a>
              </div>
            )}
            {settings.contact_address && (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-primary shrink-0" />
                <span>{settings.contact_address}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
