import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import type { Service } from "../shared/model";
import { sessionProfile } from "../shared/profiles";

export function loginSite(service: Service, url: string) {
  try {
    const start = new URL(service.url),
      page = new URL(url);
    if (
      start.protocol !== "https:" ||
      page.protocol !== "https:" ||
      page.origin !== start.origin ||
      page.username ||
      page.password ||
      start.username ||
      start.password
    )
      return;
    return {
      id: service.id,
      profile: sessionProfile(service),
      origin: page.origin,
    };
  } catch {
    return;
  }
}
export type Site = NonNullable<ReturnType<typeof loginSite>>;
export const credentials = z.object({
  user: z.string().min(1).max(512),
  password: z.string().min(1).max(4096),
});
const schema = z.array(
  z.object({
    id: z.string(),
    profile: z.string(),
    origin: z.string(),
    login: credentials.nullable(),
  }),
);
type Codec = {
  isEncryptionAvailable: () => boolean;
  encryptString: (s: string) => Buffer;
  decryptString: (b: Buffer) => string;
};
export function key(s: Site) {
  return JSON.stringify([s.id, s.profile, s.origin]);
}
export class Vault {
  private file: string;
  constructor(
    dir: string,
    private codec: Codec,
  ) {
    this.file = path.join(dir, "passwords.v1.bin");
  }
  private read() {
    if (!this.codec.isEncryptionAvailable())
      throw Error("Encryption unavailable");
    if (!fs.existsSync(this.file)) return [];
    return schema.parse(
      JSON.parse(this.codec.decryptString(fs.readFileSync(this.file))),
    );
  }
  list() {
    return this.read().map(({ login, ...site }) => ({
      ...site,
      excluded: login === null,
    }));
  }
  get(site: Site) {
    return this.read().find((r) => key(r) === key(site))?.login;
  }
  set(site: Site, login: z.infer<typeof credentials> | null | undefined) {
    const rows = this.read().filter((r) => key(r) !== key(site));
    if (login !== undefined) rows.push({ ...site, login });
    this.write(rows);
  }
  clear() {
    this.write(this.read().filter((r) => r.login === null));
  }
  private write(rows: z.infer<typeof schema>) {
    const data = this.codec.encryptString(JSON.stringify(schema.parse(rows)));
    const tmp = this.file + ".tmp";
    try {
      fs.writeFileSync(tmp, data, { flush: true });
      fs.renameSync(tmp, this.file);
    } finally {
      fs.rmSync(tmp, { force: true });
    }
  }
}
