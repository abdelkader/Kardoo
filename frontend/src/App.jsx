import { useState, useEffect } from "react";
import { Modal, Empty, ConfigProvider, theme } from "antd";
import { generateAllVCards } from "./utils/vcard";
import { LoadConfig, SaveVCardFile } from "../wailsjs/go/main/App";
import {
  OnFileDrop,
  WindowIsMaximised,
  EventsOn,
} from "../wailsjs/runtime/runtime";
import { useContacts } from "./hooks/useContacts";
import IconBar from "./components/IconBar";
import ContactTree from "./components/ContactTree";
import ContactDetail from "./components/ContactDetail";
import GroupDetail from "./components/GroupDetail";
import AboutDialog from "./components/AboutDialog";
import SettingsDialog from "./components/SettingsDialog";
import QrCodeDialog from "./components/QrCodeDialog";
import ExportDialog from "./components/ExportDialog";
import TitleBar from "./components/TitleBar";
import ImportDialog from "./components/ImportDialog";
import MediaDialog from "./components/MediaDialog";
import DuplicatesDialog from "./components/DuplicatesDialog";
import "antd/dist/reset.css";
import { useTranslation } from "react-i18next";
import { App as AntApp } from "antd";
import { getPalette } from "./theme";

export default function App() {
  const [hideRadius, setHideRadius] = useState(false);
  const [search, setSearch] = useState("");
  const [isDirty, setIsDirty] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [appConfig, setAppConfig] = useState({
    backupOnSave: false,
    backupDir: "",
    themeMode: "light",
    colorPalette: "rose",
  });
  const [exportOpen, setExportOpen] = useState(false);
  const [exportContacts, setExportContacts] = useState([]);
  const [checkedIds, setCheckedIds] = useState([]);
  const [importOpen, setImportOpen] = useState(false);
  const [mediaOpen, setMediaOpen] = useState(false);
  const [duplicatesOpen, setDuplicatesOpen] = useState(false);
  const { i18n, t } = useTranslation();
  const {
    contacts,
    selected,
    displayedContact,
    currentFilePath,
    error,
    openFile,
    saveContact,
    selectContact,
    newContact,
    deleteContacts,
    importContacts,
    openFileFromPath,
    addContact,
  } = useContacts(appConfig);
  const { message } = AntApp.useApp();
  const themeMode = appConfig.themeMode === "dark" ? "dark" : "light";
  const colorPalette = getPalette(appConfig.colorPalette);

  useEffect(() => {
    LoadConfig()
      .then((cfg) => {
        setAppConfig({
          ...cfg,
          themeMode: cfg.themeMode || "light",
          colorPalette: getPalette(cfg.colorPalette).id,
        });
        if (cfg.language) i18n.changeLanguage(cfg.language);
      })
      .catch(console.error);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.themeMode = themeMode;
    document.documentElement.style.setProperty(
      "--theme-primary",
      colorPalette.primary,
    );
  }, [themeMode, colorPalette]);

  useEffect(() => {
    OnFileDrop((x, y, paths) => {
      const vcfFiles = paths.filter((f) => f.toLowerCase().endsWith(".vcf"));
      if (vcfFiles.length === 0) return;
      withDirtyCheck(() => openFileFromPath(vcfFiles[0]));
    }, false);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const mod = e.ctrlKey || e.metaKey

      if (mod  && e.key === "s") {
        e.preventDefault();
        // Sauvegarder — on émet un événement custom que ContactDetail écoutera
        window.dispatchEvent(new CustomEvent("kardoo:save"));
      }
      if (mod  && e.key === "o") {
        e.preventDefault();
        withDirtyCheck(openFile);
      }
      if (mod  && e.key === "n") {
        e.preventDefault();
        handleNewContact();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDirty, displayedContact]);

  useEffect(() => {
    WindowIsMaximised().then((m) => setHideRadius(m));
    EventsOn("window_changed", ({ maximised, fullscreen }) => {
      setHideRadius(maximised || fullscreen);
    });
  }, []);

  const wrapperStyle = hideRadius
    ? { display: "flex", flexDirection: "column", height: "100vh" }
    : {
        display: "flex",
        flexDirection: "column",
        height: "100vh",
        border: "1px solid var(--app-border)",
        borderRadius: "10px",
        overflow: "hidden",
        boxSizing: "border-box",
      };

  const withDirtyCheck = (action) => {
    if (isDirty) setPendingAction(() => action);
    else action();
  };

  const handleExport = () => {
    if (contacts.length === 0) {
      message.warning(t("export.no_contacts"));
      return;
    }
    const toExport =
      checkedIds.length > 0
        ? contacts.filter((c) => checkedIds.includes(c.id))
        : contacts.filter((c) => c.kind !== "group");
    setExportContacts(toExport);
    setExportOpen(true);
  };

  const handleDuplicateContact = (contact) => {
    const duplicated = {
      ...contact,
      id: Date.now(),
      fn: contact.fn + " (copy)",
      uid: "",
      rev: "",
    };
    addContact(duplicated);
  };

  const handleDeleteContacts = (ids, onSuccess) => {
    Modal.confirm({
      title:
        ids.length === 1
          ? t("delete_contact.title")
          : t("delete_contact.title_plural", { count: ids.length }),
      content:
        ids.length === 1
          ? t("delete_contact.content")
          : t("delete_contact.content_plural", { count: ids.length }),
      okText: t("delete_contact.ok"),
      cancelText: t("delete_contact.cancel"),
      okButtonProps: { danger: true },
      onOk: async () => {
        await deleteContacts(ids);
        onSuccess?.();
        setIsDirty(false);
      },
    });
  };

  const handleNewContact = () =>
    withDirtyCheck(async () => {
      const result = await newContact(contacts, currentFilePath);
      if (result) {
        // Sauvegarde immédiate du fichier avec le nouveau contact vide
        try {
          await SaveVCardFile(
            t("app.create"),
            result.path,
            generateAllVCards(result.contacts, appConfig.exportFields || []),
            appConfig.backupOnSave,
            appConfig.backupDir,
          );
        } catch (e) {
          console.error("Erreur création fichier:", e);
        }
      }
    });

  const filtered = contacts.filter((c) =>
    c.fn.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <ConfigProvider
      theme={{
        algorithm:
          themeMode === "dark" ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: {
          colorPrimary: colorPalette.primary,
          colorBgBase: themeMode === "dark" ? "#141414" : "#ffffff",
          colorBgContainer: themeMode === "dark" ? "#1f1f1f" : "#ffffff",
          colorText: themeMode === "dark" ? "#f0f0f0" : "#1f1f1f",
          colorBorder: themeMode === "dark" ? "#434343" : "#d9d9d9",
        },
      }}
    >
    <div
      className="kardoo-app"
      style={{ ...wrapperStyle, "--theme-primary": colorPalette.primary }}
    >
      <TitleBar currentFilePath={currentFilePath} isDirty={isDirty} />
      <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
        <IconBar
          onOpen={() => withDirtyCheck(openFile)}
          onSettings={() => setSettingsOpen(true)}
          onAbout={() => setAboutOpen(true)}
          onNewContact={handleNewContact}
          onQrCode={() => setQrOpen(true)}
          onImport={() => setImportOpen(true)}
          onExport={handleExport}
          onMedia={() => setMediaOpen(true)}
          onDuplicates={() => {
            if (contacts.length === 0) {
              message.warning(t("export.no_contacts"));
              return;
            }
            setDuplicatesOpen(true);
          }}
        />
        <div
          className="contact-sidebar"
          style={{
            width: 240,
            borderRight: "1px solid var(--app-border)",
            overflow: "auto",
            background: "var(--app-surface)",
          }}
        >
          <ContactTree
            contacts={contacts}
            selected={selected}
            search={search}
            onSearch={setSearch}
            onSelect={(c) => withDirtyCheck(() => selectContact(c))}
            onDelete={handleDeleteContacts}
            checkedIds={checkedIds}
            onCheckedChange={setCheckedIds}
            error={error}
            onDuplicate={handleDuplicateContact}
            onExport={(contact) => {
              setExportContacts([contact]);
              setExportOpen(true);
            }}
          />
        </div>
        <div
          className="contact-workspace"
          style={{
            flex: 1,
            padding: 24,
            overflow: "auto",
            background: "var(--app-bg)",
          }}
        >
          {displayedContact ? (
            displayedContact.kind === "group" ? (
              <GroupDetail
                group={displayedContact}
                allContacts={contacts}
                onSave={saveContact}
                onDirtyChange={setIsDirty}
              />
            ) : (
              <ContactDetail
                contact={displayedContact}
                onSave={saveContact}
                onDirtyChange={setIsDirty}
                onExport={handleExport}
                exportLabel={
                  checkedIds.length > 0
                    ? t("export.export_selected", { count: checkedIds.length })
                    : t("export.export_all", {
                        count: contacts.filter((c) => c.kind !== "group")
                          .length,
                      })
                }
              />
            )
          ) : (
            <Empty
              description={t("app.no_contact_selected")}
              style={{ marginTop: 100 }}
            />
          )}
        </div>
      </div>

      {/* Modals */}
      <Modal
        open={!!pendingAction}
        title={t("dirty.title")}
        okText={t("dirty.abandon")}
        cancelText={t("dirty.cancel")}
        okButtonProps={{ danger: true }}
        onOk={() => {
          pendingAction?.();
          setPendingAction(null);
        }}
        onCancel={() => setPendingAction(null)}
      >
        {t("dirty.content")}
      </Modal>
      <AboutDialog open={aboutOpen} onClose={() => setAboutOpen(false)} />
      <SettingsDialog
        open={settingsOpen}
        onAppearanceChange={(appearance) =>
          setAppConfig((prev) => ({ ...prev, ...appearance }))
        }
        onClose={() => {
          setSettingsOpen(false);
          LoadConfig().then(setAppConfig).catch(console.error);
        }}
      />
      <QrCodeDialog
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        contact={displayedContact}
      />
      <ExportDialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        contacts={exportContacts}
        exportFields={appConfig.exportFields || []}
      />
      <ImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImport={importContacts}
      />
      <MediaDialog
        open={mediaOpen}
        onClose={() => setMediaOpen(false)}
        contacts={contacts}
        onSave={saveContact}
      />
      <DuplicatesDialog
        open={duplicatesOpen}
        onClose={() => setDuplicatesOpen(false)}
        contacts={contacts}
        onSave={saveContact}
        onDeleteContacts={(ids) => deleteContacts(ids)}
      />
    </div>
    </ConfigProvider>
  );
}
