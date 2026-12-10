import { t } from "i18next";
import IconBarBtn from "./IconBarBtn";
import { Dropdown } from "antd";
import {
  FolderOpenOutlined,
  SettingOutlined,
  InfoCircleOutlined,
  UserAddOutlined,
  QrcodeOutlined,
  ToolOutlined,
  SisternodeOutlined,
} from "@ant-design/icons";

export default function IconBar({
  onOpen,
  onSettings,
  onAbout,
  onNewContact,
  onQrCode,
  onImport,
  onExport,
  onMedia,
  onDuplicates,
}) {
  const toolsMenu = {
    items: [
      {
        key: "import",
        label: t("tools.import"),
        onClick: onImport,
      },
      {
        key: "export",
        label: t("tools.export"),
        onClick: onExport,
      },
      { type: "divider" },
      {
        key: "media",
        label: t("tools.media"),
        onClick: onMedia,
      },
      {
        key: "duplicates",
        icon: <SisternodeOutlined />,
        label: t("duplicates.title"),
        onClick: onDuplicates,
      },
    ],
  };

  return (
    <div
      style={{
        width: 52,
        background: "var(--app-rail-bg)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        padding: "8px 0",
        gap: 4,
        borderRight: "1px solid var(--app-border)",
      }}
    >
      <IconBarBtn
        icon={<UserAddOutlined />}
        tooltip={t("contact.new_contact")}
        onClick={onNewContact}
      />
      <IconBarBtn
        icon={<FolderOpenOutlined />}
        tooltip={t("app.open")}
        onClick={onOpen}
      />
      <IconBarBtn
        icon={<QrcodeOutlined />}
        tooltip={t("app.qrcode")}
        onClick={onQrCode}
      />

      {/* Tools dropdown — placement à droite de l'IconBar */}
      <Dropdown menu={toolsMenu} trigger={["click"]} placement="rightTop">
        <span>
          <IconBarBtn
            icon={<ToolOutlined />}
            tooltip={t("tools.title")}
            disableTooltip
          />
        </span>
      </Dropdown>

      <div style={{ flex: 1 }} />
      <IconBarBtn
        icon={<SettingOutlined />}
        tooltip={t("settings.title")}
        onClick={onSettings}
      />
      <IconBarBtn
        icon={<InfoCircleOutlined />}
        tooltip={t("about.title")}
        onClick={onAbout}
      />
    </div>
  );
}
