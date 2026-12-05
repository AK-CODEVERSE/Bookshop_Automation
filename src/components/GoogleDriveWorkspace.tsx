import React, { useState, useEffect, useCallback } from 'react';
import { User as FirebaseUser } from 'firebase/auth';
import { useStore } from '../context/StoreContext';
import {
  DriveFile,
  initGoogleAuth,
  googleSignIn,
  googleSignOut,
  getAccessToken,
  getCurrentGoogleUser,
  listDriveFiles,
  createDriveFolder,
  uploadTextFileToDrive,
  renameDriveFile,
  overwriteDriveFileContent,
  deleteDriveFile,
  downloadDriveFileText
} from '../services/googleDrive';
import {
  Cloud,
  Search,
  RefreshCw,
  FolderPlus,
  FileText,
  FileSpreadsheet,
  Folder,
  ExternalLink,
  Trash2,
  Pencil,
  UploadCloud,
  Eye,
  LogOut,
  AlertTriangle,
  X,
  CheckCircle2
} from 'lucide-react';

type PendingMutation =
  | { type: 'delete'; file: DriveFile }
  | { type: 'rename'; file: DriveFile; nextName: string }
  | { type: 'overwrite'; file: DriveFile; payloadLabel: string; content: string; mimeType: string };

export const GoogleSignInButton: React.FC<{
  onClick: () => void;
  disabled?: boolean;
  label?: string;
}> = ({ onClick, disabled, label = 'Sign in with Google' }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className="gsi-material-button inline-flex items-center justify-center gap-3 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 active:bg-slate-100 text-slate-800 border border-slate-300 shadow-sm text-xs font-semibold transition-all cursor-pointer disabled:opacity-60"
  >
    <div className="gsi-material-button-state" />
    <div className="gsi-material-button-content-wrapper flex items-center gap-2.5">
      <div className="gsi-material-button-icon w-4 h-4 shrink-0">
        <svg
          version="1.1"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 48 48"
          xmlnsXlink="http://www.w3.org/1999/xlink"
          className="w-full h-full block"
        >
          <path
            fill="#EA4335"
            d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
          />
          <path
            fill="#4285F4"
            d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
          />
          <path
            fill="#FBBC05"
            d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
          />
          <path
            fill="#34A853"
            d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
          />
          <path fill="none" d="M0 0h48v48H0z" />
        </svg>
      </div>
      <span className="gsi-material-button-contents">{label}</span>
    </div>
  </button>
);

export const GoogleDriveWorkspace: React.FC = () => {
  const { books, orders, showToast } = useStore();

  const [needsAuth, setNeedsAuth] = useState<boolean>(() => !getAccessToken());
  const [googleUser, setGoogleUser] = useState<FirebaseUser | null>(() => getCurrentGoogleUser());
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const [files, setFiles] = useState<DriveFile[]>([]);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [foldersOnly, setFoldersOnly] = useState(false);

  const [newFolderName, setNewFolderName] = useState('');
  const [renameTargetId, setRenameTargetId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [previewContent, setPreviewContent] = useState<{ file: DriveFile; text: string } | null>(null);
  const [pendingMutation, setPendingMutation] = useState<PendingMutation | null>(null);
  const [driveError, setDriveError] = useState<string | null>(null);

  const loadFiles = useCallback(async (q = searchQuery, onlyFolders = foldersOnly) => {
    if (!getAccessToken()) {
      setNeedsAuth(true);
      return;
    }
    setIsLoadingFiles(true);
    setDriveError(null);
    try {
      const list = await listDriveFiles(q, onlyFolders);
      setFiles(list);
      setNeedsAuth(false);
    } catch (err: any) {
      if (err?.message === 'AUTH_REQUIRED') {
        setNeedsAuth(true);
      } else {
        setDriveError(err?.message || 'Unable to load Google Drive files.');
      }
    } finally {
      setIsLoadingFiles(false);
    }
  }, [searchQuery, foldersOnly]);

  useEffect(() => {
    const unsub = initGoogleAuth(
      (user) => {
        setGoogleUser(user);
        setNeedsAuth(false);
        void loadFiles();
      },
      () => {
        setGoogleUser(null);
        setNeedsAuth(true);
        setFiles([]);
      }
    );
    if (getAccessToken()) {
      setGoogleUser(getCurrentGoogleUser());
      setNeedsAuth(false);
      void loadFiles();
    }
    return () => unsub();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setDriveError(null);
    try {
      const { user } = await googleSignIn();
      setGoogleUser(user);
      setNeedsAuth(false);
      showToast(`Connected Google Drive as ${user.displayName || user.email}`);
      await loadFiles();
    } catch (err: any) {
      const msg = err?.message || 'Google Sign-In cancelled or failed.';
      setDriveError(msg);
      showToast(msg);
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    await googleSignOut();
    setGoogleUser(null);
    setNeedsAuth(true);
    setFiles([]);
    setPreviewContent(null);
    showToast('Disconnected Google Drive session');
  };

  const buildCatalogJson = () =>
    JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        store: 'Alexandria Books & Commerce',
        totalTitles: books.length,
        totalUnits: books.reduce((s, b) => s + b.stock, 0),
        books
      },
      null,
      2
    );

  const buildCatalogCsv = () => {
    const escape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const header = ['ID', 'Title', 'Author', 'Genre', 'ISBN', 'RetailPrice', 'SupplierCost', 'Stock', 'ShelfLocation'].join(',');
    const rows = books.map((b) =>
      [b.id, b.title, b.author, b.genre, b.isbn, b.price, b.supplierCost, b.stock, b.shelfLocation].map(escape).join(',')
    );
    return [header, ...rows].join('\n');
  };

  const buildOrdersReportJson = () =>
    JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        store: 'Alexandria Books & Commerce',
        totalOrders: orders.length,
        totalRevenue: Number(orders.filter((o) => o.status !== 'Cancelled').reduce((s, o) => s + o.total, 0).toFixed(2)),
        orders
      },
      null,
      2
    );

  const handleExportNewFile = async (kind: 'catalog_json' | 'catalog_csv' | 'orders_json') => {
    setIsBusy(true);
    setDriveError(null);
    const stamp = new Date().toISOString().slice(0, 10);
    try {
      let name = '';
      let content = '';
      let mimeType = 'application/json';
      if (kind === 'catalog_json') {
        name = `alexandria-catalog-${stamp}.json`;
        content = buildCatalogJson();
      } else if (kind === 'catalog_csv') {
        name = `alexandria-catalog-${stamp}.csv`;
        content = buildCatalogCsv();
        mimeType = 'text/csv';
      } else {
        name = `alexandria-orders-ledger-${stamp}.json`;
        content = buildOrdersReportJson();
      }
      const created = await uploadTextFileToDrive({ name, content, mimeType });
      showToast(`Saved "${created.name}" to Google Drive`);
      await loadFiles();
    } catch (err: any) {
      if (err?.message === 'AUTH_REQUIRED') setNeedsAuth(true);
      else setDriveError(err?.message || 'Upload to Google Drive failed.');
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newFolderName.trim();
    if (!clean) return;
    setIsBusy(true);
    setDriveError(null);
    try {
      const folder = await createDriveFolder(clean);
      setNewFolderName('');
      showToast(`Created Drive folder "${folder.name}"`);
      await loadFiles();
    } catch (err: any) {
      if (err?.message === 'AUTH_REQUIRED') setNeedsAuth(true);
      else setDriveError(err?.message || 'Failed to create folder.');
    } finally {
      setIsBusy(false);
    }
  };

  const handlePreviewFile = async (file: DriveFile) => {
    if (file.mimeType === 'application/vnd.google-apps.folder') return;
    setIsBusy(true);
    setDriveError(null);
    try {
      const text = await downloadDriveFileText(file.id);
      setPreviewContent({ file, text: text.slice(0, 6000) });
    } catch (err: any) {
      setDriveError(err?.message || 'Preview only supports downloadable text/JSON/CSV files.');
    } finally {
      setIsBusy(false);
    }
  };

  // Executes ONLY after explicit user confirmation in PendingMutation dialog
  const executeConfirmedMutation = async () => {
    if (!pendingMutation) return;
    setIsBusy(true);
    setDriveError(null);
    try {
      if (pendingMutation.type === 'delete') {
        await deleteDriveFile(pendingMutation.file.id);
        showToast(`Deleted "${pendingMutation.file.name}" from Google Drive`);
        if (previewContent?.file.id === pendingMutation.file.id) {
          setPreviewContent(null);
        }
      } else if (pendingMutation.type === 'rename') {
        const updated = await renameDriveFile(pendingMutation.file.id, pendingMutation.nextName);
        setRenameTargetId(null);
        setRenameDraft('');
        showToast(`Renamed file to "${updated.name}"`);
      } else if (pendingMutation.type === 'overwrite') {
        const updated = await overwriteDriveFileContent(
          pendingMutation.file.id,
          pendingMutation.content,
          pendingMutation.mimeType
        );
        showToast(`Overwrote "${updated.name}" with latest ${pendingMutation.payloadLabel}`);
      }
      setPendingMutation(null);
      await loadFiles();
    } catch (err: any) {
      if (err?.message === 'AUTH_REQUIRED') setNeedsAuth(true);
      else setDriveError(err?.message || 'Operation failed.');
    } finally {
      setIsBusy(false);
    }
  };

  if (needsAuth) {
    return (
      <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-400/15 border border-amber-400/30 text-amber-600 dark:text-amber-400 flex items-center justify-center">
          <Cloud className="w-7 h-7" />
        </div>
        <div className="max-w-md mx-auto space-y-2">
          <h3 className="text-lg font-serif font-bold text-slate-900 dark:text-white">
            Connect Google Drive to Alexandria
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Sign in with your Google account to browse Drive files, export book catalog backups, archive official sales ledgers, and manage store folders directly in Drive.
          </p>
        </div>
        {driveError && (
          <div className="max-w-md mx-auto p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-400">
            {driveError}
          </div>
        )}
        <div className="flex justify-center">
          <GoogleSignInButton
            onClick={handleGoogleLogin}
            disabled={isLoggingIn}
            label={isLoggingIn ? 'Connecting Google Drive...' : 'Sign in with Google'}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Connected Account Header */}
      <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-3">
          {googleUser?.photoURL ? (
            <img
              src={googleUser.photoURL}
              alt={googleUser.displayName || 'Google User'}
              referrerPolicy="no-referrer"
              className="w-10 h-10 rounded-xl object-cover border border-emerald-400/50"
            />
          ) : (
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          )}
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <span>{googleUser?.displayName || 'Google Drive Connected'}</span>
              <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20">
                Active Session
              </span>
            </div>
            <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
              {googleUser?.email || 'Authenticated via Google OAuth'}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void loadFiles()}
            disabled={isLoadingFiles || isBusy}
            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingFiles ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={() => void handleSignOut()}
            className="px-3 py-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Disconnect</span>
          </button>
        </div>
      </div>

      {driveError && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-400 flex items-center justify-between gap-2">
          <span>{driveError}</span>
          <button type="button" onClick={() => setDriveError(null)} className="p-1 hover:opacity-70 cursor-pointer">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Bookstore Cloud Export Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <button
          type="button"
          disabled={isBusy}
          onClick={() => void handleExportNewFile('catalog_json')}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-400 text-left transition-all flex items-start gap-3 cursor-pointer shadow-sm"
        >
          <div className="w-9 h-9 rounded-lg bg-amber-400/15 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
            <UploadCloud className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white">Backup Catalog (JSON)</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Save {books.length} titles &amp; shelf stock to Drive
            </div>
          </div>
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={() => void handleExportNewFile('catalog_csv')}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 text-left transition-all flex items-start gap-3 cursor-pointer shadow-sm"
        >
          <div className="w-9 h-9 rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <FileSpreadsheet className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white">Export Catalog Sheet (CSV)</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Spreadsheet-ready ISBN, price &amp; inventory CSV
            </div>
          </div>
        </button>

        <button
          type="button"
          disabled={isBusy}
          onClick={() => void handleExportNewFile('orders_json')}
          className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-cyan-400 text-left transition-all flex items-start gap-3 cursor-pointer shadow-sm"
        >
          <div className="w-9 h-9 rounded-lg bg-cyan-500/15 text-cyan-700 dark:text-cyan-400 flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-white">Archive Orders Ledger</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">
              Save {orders.length} sales &amp; invoice records to Drive
            </div>
          </div>
        </button>
      </div>

      {/* Search & Create Folder Bar */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1 flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  void loadFiles(searchQuery, foldersOnly);
                }
              }}
              placeholder="Search your Google Drive files..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white outline-none focus:border-amber-400"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !foldersOnly;
              setFoldersOnly(next);
              void loadFiles(searchQuery, next);
            }}
            className={`px-3 py-2 rounded-xl border text-xs font-semibold cursor-pointer ${
              foldersOnly
                ? 'bg-amber-400 text-slate-950 border-amber-400'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300'
            }`}
          >
            Folders Only
          </button>
          <button
            type="button"
            onClick={() => void loadFiles(searchQuery, foldersOnly)}
            className="px-3.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold hover:bg-slate-800 dark:hover:bg-slate-700 cursor-pointer"
          >
            Search
          </button>
        </div>

        <form onSubmit={handleCreateFolder} className="flex gap-2">
          <input
            type="text"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            placeholder="New Drive folder name..."
            className="px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-white outline-none focus:border-amber-400"
          />
          <button
            type="submit"
            disabled={isBusy || !newFolderName.trim()}
            className="px-3 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>New Folder</span>
          </button>
        </form>
      </div>

      {/* Drive Files Table */}
      <div className="rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-950 text-slate-500 dark:text-slate-400 uppercase font-mono text-[10px] border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-3.5">File Name</th>
                <th className="p-3.5">Type</th>
                <th className="p-3.5">Modified</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoadingFiles ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    Loading Google Drive files...
                  </td>
                </tr>
              ) : files.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-500">
                    No matching files found in Google Drive. Use the export buttons above to save your first backup.
                  </td>
                </tr>
              ) : (
                files.map((file) => {
                  const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
                  const isAlexandriaBackup =
                    file.name.startsWith('alexandria-catalog-') && file.name.endsWith('.json');
                  return (
                    <tr key={file.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="p-3.5">
                        {renameTargetId === file.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={renameDraft}
                              onChange={(e) => setRenameDraft(e.target.value)}
                              className="px-2.5 py-1 rounded-lg bg-slate-50 dark:bg-slate-950 border border-amber-400 text-xs text-slate-900 dark:text-white outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                if (!renameDraft.trim()) return;
                                setPendingMutation({
                                  type: 'rename',
                                  file,
                                  nextName: renameDraft.trim()
                                });
                              }}
                              className="px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 font-bold text-[11px] cursor-pointer"
                            >
                              Review Rename
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setRenameTargetId(null);
                                setRenameDraft('');
                              }}
                              className="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-[11px] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2.5 font-medium text-slate-900 dark:text-white">
                            {isFolder ? (
                              <Folder className="w-4 h-4 text-amber-500 shrink-0" />
                            ) : (
                              <FileText className="w-4 h-4 text-cyan-600 dark:text-cyan-400 shrink-0" />
                            )}
                            <span className="truncate max-w-[260px]" title={file.name}>
                              {file.name}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="p-3.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {isFolder ? 'Folder' : file.mimeType.split('/').pop()}
                      </td>
                      <td className="p-3.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {file.modifiedTime ? new Date(file.modifiedTime).toLocaleString() : '—'}
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {isAlexandriaBackup && (
                            <button
                              type="button"
                              onClick={() =>
                                setPendingMutation({
                                  type: 'overwrite',
                                  file,
                                  payloadLabel: 'Bookstore Catalog Snapshot',
                                  content: buildCatalogJson(),
                                  mimeType: 'application/json'
                                })
                              }
                              title="Sync/Overwrite with latest catalog"
                              className="px-2 py-1 rounded-lg bg-amber-400/15 text-amber-700 dark:text-amber-400 hover:bg-amber-400/25 text-[11px] font-semibold cursor-pointer"
                            >
                              Sync
                            </button>
                          )}
                          {!isFolder && (
                            <button
                              type="button"
                              onClick={() => void handlePreviewFile(file)}
                              title="Preview file content"
                              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {file.webViewLink && (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="Open in Google Drive"
                              className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setRenameTargetId(file.id);
                              setRenameDraft(file.name);
                            }}
                            title="Rename file"
                            className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-amber-600 dark:hover:text-amber-400 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingMutation({ type: 'delete', file })}
                            title="Delete file from Google Drive"
                            className="p-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Inline File Preview */}
      {previewContent && (
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
              Preview: {previewContent.file.name}
            </span>
            <button
              type="button"
              onClick={() => setPreviewContent(null)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <pre className="text-[11px] font-mono text-slate-700 dark:text-slate-300 max-h-52 overflow-auto p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 whitespace-pre-wrap">
            {previewContent.text}
          </pre>
        </div>
      )}

      {/* Mandatory Explicit Confirmation Modal for Mutating/Destructive Drive Operations */}
      {pendingMutation && (
        <div className="fixed inset-0 z-[70] bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-start gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  pendingMutation.type === 'delete'
                    ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                    : 'bg-amber-400/20 text-amber-700 dark:text-amber-400'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-serif font-bold text-slate-900 dark:text-white">
                  {pendingMutation.type === 'delete'
                    ? 'Delete File from Google Drive?'
                    : pendingMutation.type === 'rename'
                    ? 'Confirm File Rename'
                    : 'Overwrite Existing Drive File?'}
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {pendingMutation.type === 'delete' && (
                    <>
                      Are you sure you want to permanently delete{' '}
                      <strong className="text-slate-900 dark:text-white">"{pendingMutation.file.name}"</strong> from your Google Drive? This action cannot be undone.
                    </>
                  )}
                  {pendingMutation.type === 'rename' && (
                    <>
                      Rename <strong className="text-slate-900 dark:text-white">"{pendingMutation.file.name}"</strong> to{' '}
                      <strong className="text-amber-700 dark:text-amber-400">"{pendingMutation.nextName}"</strong> in Google Drive?
                    </>
                  )}
                  {pendingMutation.type === 'overwrite' && (
                    <>
                      Overwrite the contents of{' '}
                      <strong className="text-slate-900 dark:text-white">"{pendingMutation.file.name}"</strong> in Google Drive with your current{' '}
                      {pendingMutation.payloadLabel}?
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                disabled={isBusy}
                onClick={() => setPendingMutation(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => void executeConfirmedMutation()}
                className={`px-4 py-2 rounded-xl text-xs font-bold shadow-sm cursor-pointer disabled:opacity-50 ${
                  pendingMutation.type === 'delete'
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
                }`}
              >
                {isBusy
                  ? 'Processing...'
                  : pendingMutation.type === 'delete'
                  ? 'Confirm Delete'
                  : pendingMutation.type === 'rename'
                  ? 'Confirm Rename'
                  : 'Confirm Overwrite'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
