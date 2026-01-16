import { z } from 'zod';
import axios, { AxiosInstance, InternalAxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';

// Coda API Types
export const CodaDocSchema = z.object({
  id: z.string(),
  type: z.literal('doc'),
  href: z.string(),
  browserLink: z.string(),
  name: z.string(),
  owner: z.string(),
  ownerName: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  folder: z.string().optional(),
  workspace: z.string(),
  sourceDoc: z.string().optional()
});

export const CodaTableSchema = z.object({
  id: z.string(),
  type: z.literal('table'),
  href: z.string(),
  browserLink: z.string(),
  name: z.string(),
  displayColumn: z.object({
    id: z.string(),
    name: z.string()
  }),
  rowCount: z.number(),
  columns: z.array(z.object({
    id: z.string(),
    name: z.string(),
    type: z.string(),
    display: z.boolean()
  }))
});

export const CodaRowSchema = z.object({
  id: z.string(),
  type: z.literal('row'),
  href: z.string(),
  name: z.string(),
  index: z.number(),
  browserLink: z.string(),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  values: z.record(z.any())
});

export const CodaSheetConfigSchema = z.object({
  docId: z.string(),
  tableId: z.string(),
  name: z.string(),
  purpose: z.enum(['BUDGET', 'TRANSACTIONS', 'GOALS', 'ARCHIVE', 'CYCLES']),
  tags: z.array(z.string()),
  autoSync: z.boolean(),
  lastSync: z.string().datetime().optional(),
  columns: z.record(z.string()) // Column mapping: TinTin field -> Coda column ID
});

export type CodaDoc = z.infer<typeof CodaDocSchema>;
export type CodaTable = z.infer<typeof CodaTableSchema>;
export type CodaRow = z.infer<typeof CodaRowSchema>;
export type CodaSheetConfig = z.infer<typeof CodaSheetConfigSchema>;

export interface CodaConfig {
  apiKey: string;
  baseUrl?: string;
  timeout?: number;
}

export class CodaClient {
  private client: AxiosInstance;
  private config: CodaConfig;

  constructor(config: CodaConfig) {
    this.config = config;
    this.client = axios.create({
      baseURL: config.baseUrl || 'https://coda.io/apis/v1',
      timeout: config.timeout || 30000,
      headers: {
        'Authorization': `Bearer ${config.apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': 'TinTin-Coda-Integration/1.2.0'
      }
    });

    // Request interceptor for logging
    this.client.interceptors.request.use((config: InternalAxiosRequestConfig) => {
      console.log(`[Coda] ${config.method?.toUpperCase()} ${config.url}`);
      return config;
    });

    // Response interceptor for error handling
    this.client.interceptors.response.use(
      (response: AxiosResponse) => response,
      (error: AxiosError) => {
        console.error(`[Coda] API Error:`, error.response?.data || error.message);
        throw error;
      }
    );
  }

  /**
   * Get all documents in workspace
   */
  async getDocs(): Promise<CodaDoc[]> {
    const response = await this.client.get('/docs');
    return z.array(CodaDocSchema).parse(response.data.items);
  }

  /**
   * Get document by ID
   */
  async getDoc(docId: string): Promise<CodaDoc> {
    const response = await this.client.get(`/docs/${docId}`);
    return CodaDocSchema.parse(response.data);
  }

  /**
   * Get tables in document
   */
  async getTables(docId: string): Promise<CodaTable[]> {
    const response = await this.client.get(`/docs/${docId}/tables`);
    return z.array(CodaTableSchema).parse(response.data.items);
  }

  /**
   * Get table by ID
   */
  async getTable(docId: string, tableId: string): Promise<CodaTable> {
    const response = await this.client.get(`/docs/${docId}/tables/${tableId}`);
    return CodaTableSchema.parse(response.data);
  }

  /**
   * Get rows from table
   */
  async getRows(docId: string, tableId: string, limit?: number): Promise<CodaRow[]> {
    const params = new URLSearchParams();
    if (limit) params.append('limit', limit.toString());
    
    const response = await this.client.get(`/docs/${docId}/tables/${tableId}/rows?${params}`);
    return z.array(CodaRowSchema).parse(response.data.items);
  }

  /**
   * Create new row in table
   */
  async createRow(docId: string, tableId: string, data: Record<string, any>): Promise<CodaRow> {
    const response = await this.client.post(`/docs/${docId}/tables/${tableId}/rows`, {
      rows: [{ cells: Object.entries(data).map(([column, value]) => ({ column, value })) }]
    });
    return CodaRowSchema.parse(response.data.addedRows[0]);
  }

  /**
   * Update row in table
   */
  async updateRow(docId: string, tableId: string, rowId: string, data: Record<string, any>): Promise<void> {
    await this.client.put(`/docs/${docId}/tables/${tableId}/rows/${rowId}`, {
      row: {
        cells: Object.entries(data).map(([column, value]) => ({ column, value }))
      }
    });
  }

  /**
   * Delete row from table
   */
  async deleteRow(docId: string, tableId: string, rowId: string): Promise<void> {
    await this.client.delete(`/docs/${docId}/tables/${tableId}/rows/${rowId}`);
  }

  /**
   * Search rows by criteria
   */
  async searchRows(docId: string, tableId: string, query: Record<string, any>): Promise<CodaRow[]> {
    const params = new URLSearchParams();
    params.append('query', JSON.stringify(query));
    
    const response = await this.client.get(`/docs/${docId}/tables/${tableId}/rows?${params}`);
    return z.array(CodaRowSchema).parse(response.data.items);
  }

  /**
   * Sync TinTin data to Coda sheet
   */
  async syncToSheet(config: CodaSheetConfig, data: any[]): Promise<void> {
    const { docId, tableId, columns } = config;
    
    // Clear existing data if this is a full sync
    const existingRows = await this.getRows(docId, tableId);
    
    // Create rows for new data
    for (const item of data) {
      const mappedData: Record<string, any> = {};
      
      // Map TinTin fields to Coda columns
      Object.entries(columns).forEach(([tinTinField, codaColumn]) => {
        if (item[tinTinField] !== undefined) {
          mappedData[codaColumn] = item[tinTinField];
        }
      });
      
      // Add metadata
      mappedData.sync_date = new Date().toISOString();
      mappedData.tags = config.tags.join(', ');
      
      await this.createRow(docId, tableId, mappedData);
    }
  }

  /**
   * Archive old data to archive sheet
   */
  async archiveData(archiveConfig: CodaSheetConfig, cutoffDate: Date): Promise<void> {
    const { docId, tableId } = archiveConfig;
    
    // Find rows older than cutoff date
    const oldRows = await this.searchRows(docId, tableId, {
      date: { $lt: cutoffDate.toISOString() }
    });
    
    // Move to archive (create in archive sheet, then delete from main)
    for (const row of oldRows) {
      // Add archive metadata
      const archiveData = {
        ...row.values,
        archived_at: new Date().toISOString(),
        original_id: row.id
      };
      
      await this.createRow(archiveConfig.docId, 'archive_table', archiveData);
      await this.deleteRow(docId, tableId, row.id);
    }
  }

  /**
   * Get data with tags filter
   */
  async getTaggedData(docId: string, tableId: string, tags: string[]): Promise<CodaRow[]> {
    const rows = await this.getRows(docId, tableId);
    
    return rows.filter(row => {
      const rowTags = row.values.tags ? row.values.tags.split(', ') : [];
      return tags.some(tag => rowTags.includes(tag));
    });
  }

  /**
   * Update cycles tracking
   */
  async updateCycle(docId: string, tableId: string, cycleName: string, data: Record<string, any>): Promise<void> {
    // Find existing cycle row
    const cycleRows = await this.searchRows(docId, tableId, { cycle_name: cycleName });
    
    if (cycleRows.length > 0) {
      // Update existing cycle
      await this.updateRow(docId, tableId, cycleRows[0].id, {
        ...data,
        updated_at: new Date().toISOString()
      });
    } else {
      // Create new cycle
      await this.createRow(docId, tableId, {
        cycle_name: cycleName,
        ...data,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      });
    }
  }

  /**
   * Test connection to Coda API
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.getDocs();
      return true;
    } catch {
      return false;
    }
  }
}

// Singleton instance
let codaClient: CodaClient | null = null;

export function getCodaClient(): CodaClient {
  if (!codaClient) {
    const config: CodaConfig = {
      apiKey: process.env.CODA_API_KEY || '',
    };

    if (!config.apiKey) {
      throw new Error('CODA_API_KEY environment variable is required');
    }

    codaClient = new CodaClient(config);
  }

  return codaClient;
}

export default CodaClient;
