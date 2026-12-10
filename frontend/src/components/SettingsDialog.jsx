import { useTranslation } from "react-i18next";
import { useState, useEffect } from "react";
import {
  Modal,
  Switch,
  Button,
  Input,
  Typography,
  Card,
  Select,
  Checkbox,
  Radio,
} from "antd";
import { FolderOpenOutlined } from "@ant-design/icons";
import {
  SaveConfig,
  LoadConfig,
  ChooseDirectory,
} from "../../wailsjs/go/main/App";
import { COLOR_PALETTES, getPalette } from "../theme";

const { Text } = Typography;

const cardStyle = { marginBottom: 10, borderColor: "var(--app-border)" };
const headStyle = {
  backgroundColor: "var(--app-muted)",
  borderBottom: "1px solid var(--app-border)",
};

const ALL_FIELDS = [
  { value: "fn", label: "Full Name" },
  { value: "n", label: "Name (first, last...)" },
  { value: "photo", label: "Photo" },
  { value: "logo", label: "Logo" },
  { value: "org", label: "Organization" },
  { value: "title", label: "Title" },
  { value: "role", label: "Role" },
  { value: "nickname", label: "Nickname" },
  { value: "tel", label: "Phone" },
  { value: "email", label: "Email" },
  { value: "adr", label: "Address" },
  { value: "url", label: "Website" },
  { value: "bday", label: "Birthday" },
  { value: "anniversary", label: "Anniversary" },
  { value: "gender", label: "Gender" },
  { value: "note", label: "Note" },
  { value: "categories", label: "Categories" },
  { value: "geo", label: "Geo" },
  { value: "tz", label: "Timezone" },
  { value: "lang", label: "Languages" },
  { value: "impp", label: "Messaging" },
  { value: "related", label: "Related" },
  { value: "sound", label: "Sound" },
  { value: "uid", label: "UID" },
  { value: "rev", label: "Revision" },
];

export default function SettingsDialog({ open, onClose, onAppearanceChange }) {
  const { t, i18n } = useTranslation();

  const [config, setConfig] = useState({
    backupOnSave: false,
    backupDir: "",
    language: "",
    themeMode: "light",
    colorPalette: "rose",
  });

  const isAllSelected =
    !config.exportFields || config.exportFields.length === 0;
  useEffect(() => {
    if (open) {
      LoadConfig()
        .then((savedConfig) =>
          setConfig({
            ...savedConfig,
            themeMode: savedConfig.themeMode || "light",
            colorPalette: getPalette(savedConfig.colorPalette).id,
          }),
        )
        .catch(console.error);
    }
  }, [open]);

  const update = (field, value) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
    if (field === "themeMode" || field === "colorPalette") {
      onAppearanceChange({ [field]: value });
    }
  };

  const handleChooseDir = async () => {
    try {
      const dir = await ChooseDirectory(t("settings.backup_select_folder"));
      if (dir) update("backupDir", dir);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSave = async () => {
    try {
      await SaveConfig(config);
      if (config.language) i18n.changeLanguage(config.language);
      onClose();
    } catch (e) {
      console.error("SaveConfig failed:", e);
    }
  };

  return (
    <Modal
      open={open}
      title={t("settings.title")}
      onCancel={onClose}
      width={480}
      styles={{ body: { maxHeight: "70vh", overflowY: "auto" } }}
      footer={[
        <Button key="cancel" onClick={onClose}>
          {t("settings.close")}
        </Button>,
        <Button key="save" type="primary" onClick={handleSave}>
          {t("settings.save")}
        </Button>,
      ]}
    >
      <Card
        size="small"
        title={
          <Text strong style={{ fontSize: 12 }}>
            {t("settings.appearance")}
          </Text>
        }
        style={cardStyle}
        headStyle={headStyle}
      >
        <Text style={{ display: "block", fontSize: 12, marginBottom: 6 }}>
          {t("settings.mode")}
        </Text>
        <Radio.Group
          size="small"
          value={config.themeMode || "light"}
          onChange={(e) => update("themeMode", e.target.value)}
          optionType="button"
          buttonStyle="solid"
          options={[
            { value: "light", label: t("settings.light") },
            { value: "dark", label: t("settings.dark") },
          ]}
        />
        <Text style={{ display: "block", fontSize: 12, margin: "12px 0 6px" }}>
          {t("settings.color_palette")}
        </Text>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 6,
          }}
        >
          {COLOR_PALETTES.map((palette) => (
            <button
              key={palette.id}
              type="button"
              className="kardoo-palette-option"
              aria-pressed={(config.colorPalette || "rose") === palette.id}
              onClick={() => update("colorPalette", palette.id)}
              style={{
                minWidth: 0,
                padding: "6px 7px",
                borderRadius: 6,
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span style={{ display: "block", fontSize: 11, marginBottom: 5 }}>
                {t(`settings.palettes.${palette.id}`)}
              </span>
              <span style={{ display: "flex", gap: 3 }}>
                {palette.colors.map((color) => (
                  <span
                    key={color}
                    aria-hidden="true"
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: "50%",
                      background: color,
                    }}
                  />
                ))}
              </span>
            </button>
          ))}
        </div>
        <Text
          type="secondary"
          style={{ display: "block", fontSize: 11, marginTop: 6 }}
        >
          {t("settings.selected_palette", {
            palette: t(
              `settings.palettes.${getPalette(config.colorPalette).id}`,
            ),
          })}
        </Text>
      </Card>

      <Card
        size="small"
        title={
          <Text strong style={{ fontSize: 12 }}>
            {t("settings.export_fields")}
          </Text>
        }
        style={cardStyle}
        headStyle={headStyle}
      >
        <div style={{ marginBottom: 8 }}>
          <Checkbox
            checked={isAllSelected}
            onChange={(e) =>
              update(
                "exportFields",
                e.target.checked ? [] : ALL_FIELDS.map((f) => f.value),
              )
            }
          >
            <Text style={{ fontSize: 12 }}>
              {t("settings.export_all_fields")}
            </Text>
          </Checkbox>
        </div>
        {!isAllSelected && (
          <Checkbox.Group
            value={config.exportFields}
            onChange={(values) => update("exportFields", values)}
            style={{ display: "flex", flexWrap: "wrap", gap: "4px 16px" }}
          >
            {ALL_FIELDS.map((f) => (
              <Checkbox
                key={f.value}
                value={f.value}
                style={{ fontSize: 12, marginLeft: 0 }}
              >
                {f.label}
              </Checkbox>
            ))}
          </Checkbox.Group>
        )}
      </Card>
      <Card
        size="small"
        title={
          <Text strong style={{ fontSize: 12 }}>
            {t("settings.language")}
          </Text>
        }
        style={cardStyle}
        headStyle={headStyle}
      >
        <Select
  size="small"
  value={config.language || i18n.language}
  onChange={(lng) => update("language", lng)}
  options={[
    { value: "fr", label: "🇫🇷 Français" },
    { value: "en", label: "🇬🇧 English" },
  ]}
  style={{ width: 160 }}
/>
      </Card>

      <Card
        size="small"
        title={
          <Text strong style={{ fontSize: 12 }}>
            {t("settings.backup")}
          </Text>
        }
        style={cardStyle}
        headStyle={headStyle}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            marginBottom: 10,
          }}
        >
          <Switch
            size="small"
            checked={config.backupOnSave}
            onChange={(v) => update("backupOnSave", v)}
          />
          <Text style={{ fontSize: 12 }}>{t("settings.backup_on_save")}</Text>
        </div>
        {config.backupOnSave && (
          <div>
            <Text style={{ fontSize: 12, display: "block", marginBottom: 4 }}>
              {t("settings.backup_dir")}
            </Text>
            <div style={{ display: "flex", gap: 6 }}>
              <Input
                size="small"
                value={config.backupDir}
                placeholder={t("settings.backup_placeholder")}
                onChange={(e) => update("backupDir", e.target.value)}
                style={{ flex: 1 }}
              />
              <Button
                size="small"
                icon={<FolderOpenOutlined />}
                onClick={handleChooseDir}
              />
            </div>
            <Text
              type="secondary"
              style={{ fontSize: 11, marginTop: 4, display: "block" }}
            >
              {t("settings.backup_hint")}
            </Text>
          </div>
        )}
      </Card>
    </Modal>
  );
}
