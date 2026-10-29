import type {
  IApiEnvelope,
  IDisplayCheckoutCart,
  IDisplayCheckoutResult,
  IDisplayPairResult,
  IDisplayPairing,
  IDisplayScreen,
  IDisplaySnapshot,
  IDisplayStandbyResult,
  IDisplayState,
  IDisplayStatus,
  IFeedbackReport,
  IFeedbackSettings,
  IFeedbackSubmission,
} from "@/interface";
import { DISPLAY_ENDPOINTS } from "@/lib";
import Axios from "@/utils/axios";

export async function pairDisplayRequest(code: string, claim?: string): Promise<IDisplayPairResult> {
  const res = await Axios.post<IApiEnvelope<IDisplayPairResult>>(DISPLAY_ENDPOINTS.pair, { code, ...(claim ? { claim } : {}) });
  return res.data.data;
}

export async function standbyDisplayRequest(screenId: string, secret: string): Promise<IDisplayStandbyResult> {
  const res = await Axios.post<IApiEnvelope<IDisplayStandbyResult>>(DISPLAY_ENDPOINTS.standby, { screen_id: screenId, secret });
  return res.data.data;
}

export async function getDisplayStateRequest(token: string): Promise<IDisplaySnapshot> {
  const res = await Axios.get<IApiEnvelope<IDisplaySnapshot>>(DISPLAY_ENDPOINTS.state, { headers: { "X-Display-Token": token } });
  return res.data.data;
}

export async function startDisplayPairingRequest(deviceId: string, branchId: string | null, shiftId: string | null): Promise<IDisplayPairing> {
  const res = await Axios.post<IApiEnvelope<IDisplayPairing>>(DISPLAY_ENDPOINTS.start, {
    device_id: deviceId,
    ...(branchId ? { branch_id: branchId } : {}),
    ...(shiftId ? { shift_id: shiftId } : {}),
  });
  return res.data.data;
}

export async function getDisplayStatusRequest(session: string): Promise<IDisplayStatus> {
  const res = await Axios.get<IApiEnvelope<IDisplayStatus>>(DISPLAY_ENDPOINTS.status(session));
  return res.data.data;
}

export async function pushDisplayStateRequest(session: string, state: IDisplayState, checkout: IDisplayCheckoutCart | null): Promise<void> {
  await Axios.put(DISPLAY_ENDPOINTS.push(session), { ...state, ...(checkout ? { checkout } : {}) });
}

export async function startDisplayCheckoutRequest(token: string, revision: string): Promise<IDisplayCheckoutResult> {
  const res = await Axios.post<IApiEnvelope<IDisplayCheckoutResult>>(DISPLAY_ENDPOINTS.checkout, { revision }, { headers: { "X-Display-Token": token } });
  return res.data.data;
}

export async function endDisplayRequest(session: string): Promise<void> {
  await Axios.delete(DISPLAY_ENDPOINTS.end(session));
}

export async function decideDisplayRequest(session: string, allow: boolean): Promise<void> {
  await Axios.post(DISPLAY_ENDPOINTS.decision(session), { allow });
}

export async function listDisplayScreensRequest(branchId: string | null): Promise<IDisplayScreen[]> {
  const res = await Axios.get<IApiEnvelope<IDisplayScreen[]>>(DISPLAY_ENDPOINTS.screens, { params: branchId ? { branch_id: branchId } : {} });
  return res.data.data;
}

export async function rememberDisplayRequest(session: string, name: string): Promise<IDisplayScreen> {
  const res = await Axios.post<IApiEnvelope<IDisplayScreen>>(DISPLAY_ENDPOINTS.remember(session), { name });
  return res.data.data;
}

export async function connectDisplayScreenRequest(session: string, screenId: string): Promise<void> {
  await Axios.post(DISPLAY_ENDPOINTS.connect(session), { screen_id: screenId });
}

export async function forgetDisplayScreenRequest(screenId: string): Promise<void> {
  await Axios.delete(DISPLAY_ENDPOINTS.forget(screenId));
}

export async function submitFeedbackRequest(token: string, body: IFeedbackSubmission): Promise<void> {
  await Axios.post(DISPLAY_ENDPOINTS.feedback, body, { headers: { "X-Display-Token": token } });
}

export async function getFeedbackReportRequest(params: { from?: string; to?: string; branch_id?: string }): Promise<IFeedbackReport> {
  const res = await Axios.get<IApiEnvelope<IFeedbackReport>>(DISPLAY_ENDPOINTS.feedbackReport, { params });
  return res.data.data;
}

export async function getFeedbackSettingsRequest(): Promise<IFeedbackSettings> {
  const res = await Axios.get<IApiEnvelope<IFeedbackSettings>>(DISPLAY_ENDPOINTS.feedbackSettings);
  return res.data.data;
}

export async function updateFeedbackSettingsRequest(body: IFeedbackSettings): Promise<IFeedbackSettings> {
  const res = await Axios.put<IApiEnvelope<IFeedbackSettings>>(DISPLAY_ENDPOINTS.feedbackSettings, body);
  return res.data.data;
}

export async function attachDisplayHereRequest(session: string): Promise<{ token: string; channel: string }> {
  const res = await Axios.post<IApiEnvelope<{ token: string; channel: string }>>(DISPLAY_ENDPOINTS.attach(session));
  return res.data.data;
}
