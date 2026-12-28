import React, { useEffect, useState } from "react";
import type { Bridge, Config, PasswordRow, Service } from "../shared/model";
import { t } from "../shared/i18n";
export function Passwords({
  settings,
  change,
  services,
}: {
  settings: Config["settings"];
  change: (s: Config["settings"]) => void;
  services: Service[];
}) {
  const [rows, setRows] = useState<PasswordRow[] | null>([]);
  const run = (action: Parameters<Bridge["passwords"]>[0], id?: string) =>
    window.multidock
      .passwords(action, id)
      .then(setRows)
      .catch(() => setRows(null));
  useEffect(() => {
    void run("list");
  }, []);
  return (
    <>
      {(["offerPasswords", "fillPasswords"] as const).map((k) => (
        <label key={k} className="setting-row">
          {t(
            k === "offerPasswords"
              ? "Offer to save passwords"
              : "Fill saved logins automatically",
          )}
          <input
            type="checkbox"
            checked={settings[k]}
            onChange={(e) => change({ ...settings, [k]: e.target.checked })}
          />
        </label>
      ))}
      <p className="note">
        {t(
          "Encrypted on this PC under your Windows account. Sign in yourself after filling.",
        )}{" "}
        {t("Reload the login page to see the prompt again.")}
      </p>
      {!rows ? (
        <p className="warning">
          {t("Storage unavailable. Existing data was left untouched.")}
        </p>
      ) : (
        <>
          <label className="setting-row">
            {t("Add login")}
            <select
              style={{ maxWidth: "52%", width: "auto" }}
              value=""
              onChange={(e) => {
                if (e.target.value) void run("add", e.target.value);
              }}
            >
              <option value="">{t("Choose a service")}</option>
              {services
                .filter((s) => {
                  try {
                    const u = new URL(s.url);
                    return (
                      u.protocol === "https:" &&
                      !rows.some(
                        (r) =>
                          r.service === s.id &&
                          r.origin === u.origin &&
                          r.shared === s.globalAccess,
                      )
                    );
                  } catch {
                    return false;
                  }
                })
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </select>
          </label>
          {[false, true].map((excluded) => {
            const entries = rows.filter((r) => r.excluded === excluded);
            return (
              <section key={String(excluded)}>
                <h3>{t(excluded ? "Excluded sites" : "Saved logins")}</h3>
                {!entries.length && (
                  <p className="note">{t("No entries yet.")}</p>
                )}
                {entries.map((r) => (
                  <div className="setting-row" key={r.id}>
                    <div
                      style={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}
                    >
                      {services.find((s) => s.id === r.service)?.name ??
                        t("Removed service")}
                      <br />
                      <small>
                        {r.origin} · {t(r.shared ? "Shared" : "Isolated")}
                      </small>
                    </div>
                    {!excluded && (
                      <button onClick={() => void run("edit", r.id)}>
                        {t("Edit")}
                      </button>
                    )}
                    <button
                      className={excluded ? "outline" : "danger"}
                      onClick={() => void run("forget", r.id)}
                    >
                      {t(excluded ? "Allow again" : "Delete")}
                    </button>
                  </div>
                ))}
              </section>
            );
          })}
          <button
            className="danger"
            disabled={!rows.some((r) => !r.excluded)}
            onClick={() => void run("clear")}
          >
            {t("Delete all passwords")}
          </button>
        </>
      )}
    </>
  );
}
