import React, { useState } from 'react';
import {
  AlertTriangle,
  Download,
  KeyRound,
  RotateCcw,
  ShieldAlert,
  Upload,
} from 'lucide-react';
import { useCms } from '../CmsContext';
import { getLocalAdminAccount, updateLocalAdminAccount } from '../storage/localAuth';
import type { CmsBackupPayload } from '../storage/repository';
import type { CmsGeneralSettings } from '../types';
import { ConfirmDialog } from './shared/ConfirmDialog';

export function GeneralSettingsManager() {
  const {
    draftBundle,
    updateDraft,
    exportBackupJson,
    importBackupJson,
    resetCmsToDefaults,
  } = useCms();
  const settings = draftBundle.generalSettings;

  const currentAccount = getLocalAdminAccount();
  const [adminUser, setAdminUser] = useState(currentAccount.username);
  const [adminEmail, setAdminEmail] = useState(currentAccount.email);
  const [adminPass, setAdminPass] = useState(currentAccount.password);
  const [credNotice, setCredNotice] = useState<string | null>(null);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [confirmResetAll, setConfirmResetAll] = useState(false);

  const updateSettings = (
    updater: (prev: CmsGeneralSettings) => CmsGeneralSettings,
    detail: string
  ) => {
    updateDraft(
      (prev) => ({ ...prev, generalSettings: updater(prev.generalSettings) }),
      { action: 'Updated General Settings', module: 'General Settings', detail }
    );
  };

  const handleSaveCreds = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUser.trim() || !adminEmail.trim() || adminPass.length < 6) {
      setCredNotice('Username, email, and a password (6+ characters) are required.');
      return;
    }
    updateLocalAdminAccount({
      username: adminUser.trim(),
      email: adminEmail.trim(),
      password: adminPass,
    });
    setCredNotice('Local browser admin credentials updated for this browser.');
    setTimeout(() => setCredNotice(null), 4000);
  };

  const handleExport = async () => {
    const payload = await exportBackupJson();
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `salikram-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setBackupNotice('Full CMS backup (including uploaded media) exported.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as CmsBackupPayload;
      await importBackupJson(parsed);
      setBackupNotice('CMS backup restored successfully.');
    } catch (err) {
      setBackupNotice(
        err instanceof Error ? err.message : 'Invalid backup JSON file.'
      );
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* General Site Settings */}
      <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
        <h2 className="text-sm font-bold text-[#071A3A] dark:text-white">
          Website Identity, Domain & Regional Settings
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Website Name</label>
            <input
              type="text"
              value={settings.siteName}
              onChange={(e) =>
                updateSettings((s) => ({ ...s, siteName: e.target.value }), 'Updated site name')
              }
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Public Website URL</label>
            <input
              type="url"
              value={settings.siteUrl}
              onChange={(e) =>
                updateSettings((s) => ({ ...s, siteUrl: e.target.value }), 'Updated site URL')
              }
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              Future Admin Subdomain
            </label>
            <input
              type="url"
              value={settings.adminSubdomainUrl}
              onChange={(e) =>
                updateSettings(
                  (s) => ({ ...s, adminSubdomainUrl: e.target.value }),
                  'Updated admin subdomain URL'
                )
              }
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Contact Email</label>
            <input
              type="email"
              value={settings.contactEmail}
              onChange={(e) =>
                updateSettings((s) => ({ ...s, contactEmail: e.target.value }), 'Updated contact email')
              }
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Location</label>
            <input
              type="text"
              value={settings.location}
              onChange={(e) =>
                updateSettings((s) => ({ ...s, location: e.target.value }), 'Updated location')
              }
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Default Author</label>
            <input
              type="text"
              value={settings.defaultAuthor}
              onChange={(e) =>
                updateSettings((s) => ({ ...s, defaultAuthor: e.target.value }), 'Updated default author')
              }
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Language</label>
            <input
              type="text"
              value={settings.defaultLanguage}
              onChange={(e) =>
                updateSettings((s) => ({ ...s, defaultLanguage: e.target.value }), 'Updated language')
              }
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Timezone</label>
            <input
              type="text"
              value={settings.timezone}
              onChange={(e) =>
                updateSettings((s) => ({ ...s, timezone: e.target.value }), 'Updated timezone')
              }
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Copyright Year</label>
            <input
              type="text"
              value={settings.copyrightYear}
              onChange={(e) =>
                updateSettings((s) => ({ ...s, copyrightYear: e.target.value }), 'Updated copyright year')
              }
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
        </div>
      </div>

      {/* Maintenance Mode */}
      <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#071A3A] dark:text-white">
              Public Visibility & Maintenance Mode
            </h2>
            <p className="text-xs text-[#516382] dark:text-[#96AED6]">
              Temporarily display a maintenance screen on public routes while keeping `/admin` accessible.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input
              type="checkbox"
              checked={settings.maintenanceMode}
              onChange={(e) =>
                updateSettings(
                  (s) => ({
                    ...s,
                    maintenanceMode: e.target.checked,
                    publicVisibility: e.target.checked ? 'maintenance' : 'public',
                  }),
                  e.target.checked ? 'Enabled maintenance mode' : 'Disabled maintenance mode'
                )
              }
            />
            <span>Enable Maintenance Mode</span>
          </label>
        </div>
        <textarea
          rows={2}
          value={settings.maintenanceMessage}
          onChange={(e) =>
            updateSettings(
              (s) => ({ ...s, maintenanceMessage: e.target.value }),
              'Updated maintenance message'
            )
          }
          className="w-full p-2.5 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
        />
      </div>

      {/* Local Admin Credentials + Limitation Notice */}
      <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
        <div className="flex items-start gap-2.5">
          <KeyRound className="w-5 h-5 text-[#0878F9] shrink-0 mt-0.5" />
          <div>
            <h2 className="text-sm font-bold text-[#071A3A] dark:text-white">
              Local Admin Access Credentials
            </h2>
            <p className="text-xs text-[#516382] dark:text-[#96AED6]">
              Update the username, email, and password stored locally in this browser.
            </p>
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-[#FFF8E6] dark:bg-[#2A2008] border border-[#FFE08A] dark:border-[#6B4E0C] text-xs text-[#5C4100] dark:text-[#FFD873] flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <p>
            <strong>Browser-Only Security Notice:</strong> Because this preview runs purely in the browser without a backend server, authentication credentials and CMS data are stored locally in this browser (`localStorage` & `IndexedDB`). Client-side login protects accidental access during editing, not production server-grade security.
          </p>
        </div>

        <form onSubmit={handleSaveCreds} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold mb-1">Username</label>
            <input
              type="text"
              value={adminUser}
              onChange={(e) => setAdminUser(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Admin Email</label>
            <input
              type="email"
              value={adminEmail}
              onChange={(e) => setAdminEmail(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">New Password</label>
            <input
              type="password"
              value={adminPass}
              onChange={(e) => setAdminPass(e.target.value)}
              className="w-full h-9 px-3 rounded-lg bg-[#F7FAFF] dark:bg-[#0D2145] border border-[#DCE8FB] dark:border-[#1E3A6E] text-xs"
            />
          </div>
          <div className="sm:col-span-3 flex items-center justify-between gap-2">
            {credNotice ? (
              <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                {credNotice}
              </span>
            ) : (
              <span />
            )}
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer"
            >
              Update Local Credentials
            </button>
          </div>
        </form>
      </div>

      {/* Backup, Export, Import & Full Reset */}
      <div className="bg-white dark:bg-[#0A1A36] rounded-2xl border border-[#DCE8FB] dark:border-[#1B3562] p-5 space-y-4">
        <h2 className="text-sm font-bold text-[#071A3A] dark:text-white">
          Backup, Transfer & Reset
        </h2>
        <p className="text-xs text-[#516382] dark:text-[#96AED6]">
          Because IndexedDB data belongs only to this browser, export a full JSON backup before switching devices or clearing browser storage.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0878F9] hover:bg-[#0665D4] text-white text-xs font-bold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Full CMS Backup (.json)</span>
          </button>

          <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#DCE8FB] dark:border-[#24447A] hover:border-[#0878F9] text-xs font-semibold cursor-pointer">
            <Upload className="w-3.5 h-3.5 text-[#0878F9]" />
            <span>Import Backup (.json)</span>
            <input type="file" accept=".json,application/json" onChange={handleImport} className="sr-only" />
          </label>

          <button
            type="button"
            onClick={() => setConfirmResetAll(true)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs font-semibold cursor-pointer ml-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset CMS to Original Website</span>
          </button>
        </div>

        {backupNotice && (
          <p className="text-xs font-semibold text-[#0878F9] dark:text-[#63AAFF] flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{backupNotice}</span>
          </p>
        )}
      </div>

      <ConfirmDialog
        open={confirmResetAll}
        title="Reset Entire CMS?"
        message="This will erase all local CMS edits, custom pages, and uploaded browser media, restoring the original default Salikram Timalsina website."
        confirmLabel="Yes, Reset Everything"
        onCancel={() => setConfirmResetAll(false)}
        onConfirm={async () => {
          await resetCmsToDefaults();
          setConfirmResetAll(false);
          setBackupNotice('All CMS data restored to original defaults.');
        }}
      />
    </div>
  );
}
