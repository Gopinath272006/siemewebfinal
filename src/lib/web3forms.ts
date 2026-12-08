export const WEB3FORMS_ENDPOINT = "https://api.web3forms.com/submit";
export const WEB3FORMS_ACCESS_KEY =
  (typeof import.meta !== "undefined" &&
    import.meta.env?.VITE_WEB3FORMS_ACCESS_KEY) ||
  "57b0fa2d-e4c4-4c8d-aa0f-494d2603a70a";

export interface Web3FormsResponse {
  success: boolean;
  message?: string;
}

export interface SubmitWeb3FormsOptions {
  subject: string;
  fields: Record<string, string | number | boolean | null | undefined>;
  fromName?: string;
  replyTo?: string;
  attachment?: File | null;
}

function buildWeb3FormData(
  options: SubmitWeb3FormsOptions,
  includeAttachment: boolean
): FormData {
  const formData = new FormData();
  formData.append("access_key", WEB3FORMS_ACCESS_KEY);
  formData.append("subject", options.subject);
  formData.append("from_name", options.fromName || "SIEME Website");

  if (options.replyTo) {
    formData.append("replyto", options.replyTo);
  }

  for (const [key, rawValue] of Object.entries(options.fields)) {
    if (rawValue === undefined || rawValue === null) continue;
    const strValue =
      typeof rawValue === "boolean" ? (rawValue ? "Yes" : "No") : String(rawValue);
    if (strValue.trim() === "") continue;
    formData.append(key, strValue);
  }

  if (includeAttachment && options.attachment) {
    formData.append("attachment", options.attachment, options.attachment.name);
  }

  return formData;
}

/**
 * Submits structured inquiry, waitlist, or career payloads to Web3Forms using
 * multipart/form-data so standard browser CORS requests succeed cleanly.
 */
export async function submitToWeb3Forms(
  options: SubmitWeb3FormsOptions
): Promise<Web3FormsResponse> {
  const postForm = async (
    includeAttachment: boolean,
    overrideFields?: SubmitWeb3FormsOptions["fields"]
  ) => {
    const response = await fetch(WEB3FORMS_ENDPOINT, {
      method: "POST",
      headers: {
        Accept: "application/json",
      },
      body: buildWeb3FormData(
        overrideFields ? { ...options, fields: overrideFields } : options,
        includeAttachment
      ),
    });
    const data = (await response.json().catch(() => ({}))) as Partial<Web3FormsResponse>;
    return { response, data };
  };

  let { response, data } = await postForm(Boolean(options.attachment));

  // Retry without binary file upload if the configured Web3Forms plan rejects attachments.
  if (
    options.attachment &&
    (!response.ok || !data.success) &&
    typeof data.message === "string" &&
    /pro|file|attachment|upload/i.test(data.message)
  ) {
    ({ response, data } = await postForm(false, {
      ...options.fields,
      attachment_note: `${options.attachment.name} (${Math.max(1, Math.round(options.attachment.size / 1024))} KB) — follow up via email for file transfer`,
    }));
  }

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || "Unable to submit right now. Please try again shortly."
    );
  }

  return {
    success: true,
    message: data.message || "Form Submitted Successfully",
  };
}
