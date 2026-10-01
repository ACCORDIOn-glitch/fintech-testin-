import { google, type sheets_v4 } from "googleapis";
import { JWT } from "google-auth-library";
import { AppError } from "../middleware/errorHandler.js";
import { SHEET_COLUMNS, leadToRow, type Lead } from "../models/lead.js";
import { fallbackKeyFromRow } from "./deduplicationService.js";

export interface SheetsConfig {
  spreadsheetId: string;
  sheetName: string;
  credentialsPath?: string;
  serviceAccountJson?: string;
  serviceAccountEmail?: string;
  serviceAccountPrivateKey?: string;
}

export interface ExistingLeads {
  placeIds: Set<string>;
  fallbackKeys: Set<string>;
  rowCount: number;
}

function buildAuth(config: SheetsConfig): JWT {
  const scopes = ["https://www.googleapis.com/auth/spreadsheets"];
  try {
    if (config.serviceAccountJson) {
      const creds = JSON.parse(config.serviceAccountJson) as {
        client_email: string;
        private_key: string;
      };
      return new JWT({ email: creds.client_email, key: creds.private_key, scopes });
    }
    if (config.serviceAccountEmail && config.serviceAccountPrivateKey) {
      const key = config.serviceAccountPrivateKey.replace(/\\n/g, "\n");
      return new JWT({ email: config.serviceAccountEmail, key, scopes });
    }
    // Falls back to GOOGLE_APPLICATION_CREDENTIALS file automatically.
    return new JWT({ keyFile: config.credentialsPath, scopes });
  } catch (err) {
    throw new AppError(
      "GOOGLE_SHEETS_AUTH_ERROR",
      "Unable to authenticate with Google Sheets. Check service-account credentials.",
      500,
      err,
    );
  }
}

export class GoogleSheetsService {
  private sheets: sheets_v4.Sheets;
  private spreadsheetId: string;
  private sheetName: string;

  constructor(config: SheetsConfig) {
    this.spreadsheetId = config.spreadsheetId;
    this.sheetName = config.sheetName;
    const auth = buildAuth(config);
    this.sheets = google.sheets({ version: "v4", auth });
  }

  private range(address = ""): string {
    return address ? `${this.sheetName}!${address}` : this.sheetName;
  }

  /** Verify the spreadsheet is reachable and the service account has access. */
  async verifyAccess(): Promise<{ title: string }> {
    try {
      const res = await this.sheets.spreadsheets.get({ spreadsheetId: this.spreadsheetId });
      return { title: res.data.properties?.title ?? "" };
    } catch (err) {
      throw new AppError(
        "GOOGLE_SHEETS_AUTH_ERROR",
        "Unable to access the spreadsheet. Share it with the service-account email (Editor) and check GOOGLE_SHEET_ID.",
        502,
        err,
      );
    }
  }

  /** Create the header row if the sheet is empty or headers mismatch. */
  async ensureHeader(): Promise<void> {
    try {
      const res = await this.sheets.spreadsheets.values.get({
        spreadsheetId: this.spreadsheetId,
        range: this.range("A1:P1"),
      });
      const firstRow = res.data.values?.[0] ?? [];
      const matches =
        firstRow.length === SHEET_COLUMNS.length &&
        SHEET_COLUMNS.every((col, i) => firstRow[i] === col);
      if (!matches) {
        await this.sheets.spreadsheets.values.update({
          spreadsheetId: this.spreadsheetId,
          range: this.range("A1:P1"),
          valueInputOption: "RAW",
          requestBody: { values: [[...SHEET_COLUMNS]] },
        });
      }
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError(
        "GOOGLE_SHEETS_ERROR",
        "Failed to verify/create the header row.",
        502,
        err,
      );
    }
  }

  /** Read existing Place IDs + fallback keys for dedupe. */
  async readExisting(): Promise<ExistingLeads> {
    try {
      const res = await this.sheets.spreadsheets.values.get({
        spreadsheetId: this.spreadsheetId,
        range: this.range("A2:P"),
      });
      const rows = res.data.values ?? [];
      const placeIds = new Set<string>();
      const fallbackKeys = new Set<string>();
      for (const row of rows) {
        // Column order per SHEET_COLUMNS: 0=Name, 2=City, 6=Phone, 13=Place ID
        const placeId = (row[13] ?? "").toString().trim();
        if (placeId) placeIds.add(placeId);
        const name = (row[0] ?? "").toString();
        const city = (row[2] ?? "").toString();
        const phone = (row[6] ?? "").toString();
        if (name && city) fallbackKeys.add(fallbackKeyFromRow(name, phone, city));
      }
      return { placeIds, fallbackKeys, rowCount: rows.length };
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError("GOOGLE_SHEETS_ERROR", "Failed to read existing leads.", 502, err);
    }
  }

  /** Append leads in a single batch request (one API call, not one per lead). */
  async appendLeads(leads: Lead[]): Promise<number> {
    if (leads.length === 0) return 0;
    try {
      const values = leads.map((l) => leadToRow(l));
      await this.sheets.spreadsheets.values.append({
        spreadsheetId: this.spreadsheetId,
        range: this.range("A:P"),
        valueInputOption: "RAW",
        insertDataOption: "INSERT_ROWS",
        requestBody: { values },
      });
      return leads.length;
    } catch (err) {
      if (err instanceof AppError) throw err;
      throw new AppError("GOOGLE_SHEETS_ERROR", "Failed to append leads to the sheet.", 502, err);
    }
  }
}
