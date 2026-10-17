/**
 * Till pairing (MOD-SYN `syn_devices`). No backend route exists yet: `POST /v1/sync/devices/claim`
 * and `GET /v1/businesses/lookup` are planned, and these shapes are guesses from the §21.4 spec.
 */

/** `POST /v1/sync/devices/claim`: an owner or manager registers this browser as a till. */
export interface IDeviceClaimRequest {
  business_id?: string;
  branch_id: string;
  name: string;
  mode?: "dual" | "cloud";
  platform?: "web";
  user_agent?: string | null;
}

/** A registered till (`syn_devices`). */
export interface IDevice {
  id: string;
  business_id: string;
  branch_id: string;
  name: string;
  status: "active" | "revoked";
  paired_at: string;
}

/** `POST /v1/sync/devices/claim` (201). */
export interface IDeviceClaimResult {
  device: IDevice;
  /** Returned once; the till keeps it for PIN sign-in. */
  device_token: string;
  /** The business's cashier PIN length (4–6); null when a PIN may be any length in that range. */
  pin_length: number | null;
}

/** `GET /v1/businesses/lookup?code=`: what an unpaired till needs before it can show the keypad. */
export interface IBusinessLookup {
  id: string;
  name: string;
  business_code: string;
  pin_length: number | null;
  branches: { id: string; name: string; is_main: boolean }[];
}

/** What this browser remembers about its pairing (`STORAGE_KEYS.POS_DEVICE`). */
export interface IPairedDevice {
  device_id: string;
  device_token: string;
  name: string;
  business_id: string;
  business_name: string;
  business_code: string | null;
  branch_id: string;
  branch_name: string;
  pin_length: number | null;
  paired_at: string;
}
