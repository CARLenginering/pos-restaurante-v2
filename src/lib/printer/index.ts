export * from './types'
export * from './escpos'
export * from './tickets'
export * from './transports'

import { createTransport } from './transports'
import { buildKitchenTicket, buildCustomerBill } from './tickets'
import type {
  KitchenTicket,
  CustomerBill,
  PrinterConfig,
  PrintResult,
} from './types'
import type { Config } from '@/types'

/**
 * Imprime una comanda de cocina.
 */
export const printKitchenTicket = async (
  ticket: KitchenTicket,
  printer: PrinterConfig,
): Promise<PrintResult> => {
  const bytes = buildKitchenTicket(ticket, printer.paperWidth)
  const transport = createTransport(printer.transport, printer.address)
  return transport.send(bytes)
}

/**
 * Imprime una cuenta de cliente.
 */
export const printCustomerBill = async (
  bill: CustomerBill,
  config: Config, // <-- NUEVO PARÁMETRO
  printer: PrinterConfig,
): Promise<PrintResult> => {
  const bytes = buildCustomerBill(bill, config, printer.paperWidth)
  const transport = createTransport(printer.transport, printer.address)
  return transport.send(bytes)
}