/* eslint-disable @typescript-eslint/no-explicit-any */
import type { ReceiptPayload } from '../../shared/domain';

const MAX_RETRIES = 2;
const PRINT_TIMEOUT_MS = 5000;
const RETRY_DELAY_MS = 150;

// Printer configuration
interface PrinterConfig {
  type: string;
  interface: 'usb' | 'network' | 'bluetooth';
  host?: string;
  port?: number;
  width?: number;
}

let currentConfig: PrinterConfig = {
  type: 'epson',
  interface: 'usb',
  width: 80
};

type PrintJob = {
  payload: ReceiptPayload;
  resolve: () => void;
  reject: (error: unknown) => void;
};

const normalizePrintError = (error: unknown): string =>
  error instanceof Error ? error.message : 'Unexpected printer error';

class PrinterService {
  private readonly queue: PrintJob[] = [];
  private isProcessing = false;
  private printerInstance: any = null;
  private thermalPrinterModule: any = null;

  /**
   * Configure the printer settings
   */
  public configure(config: Partial<PrinterConfig>): void {
    currentConfig = { ...currentConfig, ...config };
    this.printerInstance = null;
  }

  /**
   * Get current printer configuration
   */
  public getConfig(): PrinterConfig {
    return { ...currentConfig };
  }

  /**
   * Test printer connection
   */
  public async testConnection(): Promise<boolean> {
    try {
      const printer = await this.getPrinter();
      printer.alignCenter();
      printer.println('TEST PRINT');
      printer.cut();
      await printer.execute();
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get or create printer instance
   */
  private async getPrinter(): Promise<any> {
    if (this.printerInstance) {
      return this.printerInstance;
    }

    if (!this.thermalPrinterModule) {
      this.thermalPrinterModule = await import('node-thermal-printer');
    }

    const PrinterClass = this.thermalPrinterModule.printer;
    const options = {
      type: currentConfig.type,
      interface: this.getInterfaceString(),
      width: currentConfig.width || 48
    };

    this.printerInstance = new PrinterClass(options);
    return this.printerInstance;
  }

  /**
   * Convert interface type to connection string
   */
  private getInterfaceString(): string {
    switch (currentConfig.interface) {
      case 'usb':
        return '/dev/usb/lp0';
      case 'network':
        return `tcp://${currentConfig.host || '192.168.1.100'}:${currentConfig.port || 9100}`;
      case 'bluetooth':
        return 'bt://';
      default:
        return '/dev/usb/lp0';
    }
  }

  /**
   * Format money amount from cents to display string
   */
  private formatMoney(cents: number): string {
    return `$${(cents / 100).toFixed(2)}`;
  }

  public async enqueueReceipt(payload: ReceiptPayload): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      this.queue.push({ payload, resolve, reject });
      void this.flush();
    });
  }

  private async flush(): Promise<void> {
    if (this.isProcessing) {
      return;
    }

    this.isProcessing = true;

    while (this.queue.length > 0) {
      const job = this.queue.shift();
      if (!job) {
        continue;
      }

      try {
        await this.print(job.payload);
        job.resolve();
      } catch (error) {
        job.reject(error);
      }
    }

    this.isProcessing = false;
  }

  private async print(payload: ReceiptPayload): Promise<void> {
    let attempt = 0;

    while (attempt <= MAX_RETRIES) {
      try {
        await this.withTimeout(this.sendToPrinter(payload), PRINT_TIMEOUT_MS);
        return;
      } catch (error) {
        if (attempt === MAX_RETRIES) {
          throw new Error(
            `Print failed after ${MAX_RETRIES + 1} attempts: ${normalizePrintError(error)}`
          );
        }
        attempt += 1;
        await this.sleep(RETRY_DELAY_MS);
      }
    }
  }

  private async withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(() => {
        reject(new Error(`Printer timeout after ${timeoutMs}ms.`));
      }, timeoutMs);

      promise
        .then((value) => {
          clearTimeout(timer);
          resolve(value);
        })
        .catch((error) => {
          clearTimeout(timer);
          reject(error);
        });
    });
  }

  private async sleep(ms: number): Promise<void> {
    await new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Send receipt data to thermal printer
   */
  private async sendToPrinter(payload: ReceiptPayload): Promise<void> {
    const printer = await this.getPrinter();

    // Header - Store Info
    printer.alignCenter();
    printer.setTextDoubleHeight();
    printer.println('RIVO POS');
    printer.setTextNormal();
    printer.drawLine();

    // Invoice Info
    printer.alignLeft();
    printer.println(`Invoice: ${payload.invoiceNo}`);
    printer.println(`Date: ${new Date(payload.createdAt).toLocaleString()}`);
    printer.drawLine();

    // Items Header
    printer.tableCustom([
      { text: 'Item', width: 0.4, align: 'LEFT' },
      { text: 'Qty', width: 0.2, align: 'CENTER' },
      { text: 'Price', width: 0.2, align: 'RIGHT' },
      { text: 'Total', width: 0.2, align: 'RIGHT' }
    ]);

    printer.drawLine();

    // Items
    for (const item of payload.lines) {
      printer.tableCustom([
        { text: item.name.substring(0, 20), width: 0.4, align: 'LEFT' },
        { text: String(item.qty), width: 0.2, align: 'CENTER' },
        { text: this.formatMoney(item.unitPriceCents), width: 0.2, align: 'RIGHT' },
        { text: this.formatMoney(item.lineTotalCents), width: 0.2, align: 'RIGHT' }
      ]);
    }

    printer.drawLine();

    // Totals
    printer.alignRight();
    printer.println(`Subtotal: ${this.formatMoney(payload.subtotalCents)}`);

    if (payload.discountCents > 0) {
      printer.println(`Discount: -${this.formatMoney(payload.discountCents)}`);
    }

    const taxRate = payload.subtotalCents > 0
      ? Math.round((payload.taxCents / payload.subtotalCents) * 100)
      : 0;
    printer.println(`Tax (${taxRate}%): ${this.formatMoney(payload.taxCents)}`);

    printer.setTextDoubleHeight();
    printer.println(`TOTAL: ${this.formatMoney(payload.totalCents)}`);
    printer.setTextNormal();

    printer.println(`Paid: ${this.formatMoney(payload.paidCents)}`);

    const changeCents = payload.paidCents - payload.totalCents;
    if (changeCents > 0) {
      printer.println(`Change: ${this.formatMoney(changeCents)}`);
    }

    printer.drawLine();

    // Footer
    printer.alignCenter();
    printer.println('Thank you for your business!');
    printer.println('');
    printer.println('');

    // Cut paper
    printer.cut();

    // Execute print
    await printer.execute();
  }
}

export const printerService = new PrinterService();
